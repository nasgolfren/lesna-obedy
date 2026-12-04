/**
 * Downloads the lunch menus of all restaurants from src/data/restaurants.ts
 * and saves them to public/menus.json, where the app reads them from.
 *
 * Usage: npm run menus
 */
import { writeFile } from 'node:fs/promises'
import { restaurants } from '../src/data/restaurants.ts'
import type {
  MenuDay,
  MenuSource,
  MenusFile,
  Restaurant,
  RestaurantMenu,
} from '../src/data/types.ts'
import { htmlToLines } from './html.ts'
import { parseGlobus } from './sources/globus.ts'
import { parseICanteen } from './sources/icanteen.ts'
import { parseMenuDays } from './sources/lepsimenu.ts'
import { parseVyhlidka } from './sources/vyhlidka.ts'
import { loadCache, saveCache, translateMissing } from './translate.ts'

// Locally loads DEEPL_API_KEY from the .env file (if it exists).
try {
  process.loadEnvFile()
} catch {
  // no .env – on GitHub the key comes from secrets
}

const OUT_FILE = new URL('../public/menus.json', import.meta.url)

/**
 * For each source type: where to download the HTML from and how to parse it.
 * Text sites are read line by line (htmlToLines), Globus from data embedded in the HTML.
 */
const SOURCES: {
  [T in MenuSource['type']]: {
    url: (source: Extract<MenuSource, { type: T }>) => string
    parse: (html: string) => MenuDay[]
  }
} = {
  lepsimenu: {
    url: (s) => `https://www.lepsimenu.cz/r/${s.slug}`,
    parse: (html) => parseMenuDays(htmlToLines(html)),
  },
  vyhlidka: {
    url: (s) => s.url,
    parse: (html) => parseVyhlidka(htmlToLines(html)),
  },
  globus: {
    url: (s) => s.url,
    parse: parseGlobus,
  },
  icanteen: {
    url: (s) => s.url,
    parse: parseICanteen,
  },
}

function sourceFor(source: MenuSource) {
  // TypeScript can't narrow a generic map by `type`, hence the cast.
  const handler = SOURCES[source.type] as {
    url: (s: MenuSource) => string
    parse: (html: string) => MenuDay[]
  }
  return { url: handler.url(source), parse: handler.parse }
}

async function fetchMenu(restaurant: Restaurant): Promise<RestaurantMenu> {
  try {
    const { url, parse } = sourceFor(restaurant.source)
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; menu-fetcher/1.0)' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const days = parse(await res.text())
    if (days.length === 0) {
      throw new Error('nenalezeny žádné dny – změnila se struktura stránky?')
    }
    return { id: restaurant.id, days }
  } catch (error) {
    return { id: restaurant.id, days: [], error: String(error) }
  }
}

const results = await Promise.all(restaurants.map(fetchMenu))

for (const r of results) {
  const items = r.days.flatMap((d) => d.sections).flatMap((s) => s.items)
  console.log(
    r.error
      ? `✗ ${r.id}: ${r.error}`
      : `✓ ${r.id}: ${r.days.length} dní, ${items.length} jídel`,
  )
}

// ---- Translating dish names to English (DeepL + cache) ----

const allItems = results
  .flatMap((r) => r.days)
  .flatMap((d) => d.sections)
  .flatMap((s) => s.items)

const cache = await loadCache()
const apiKey = process.env.DEEPL_API_KEY
if (!apiKey) {
  console.log('⚠ DEEPL_API_KEY není nastaven – nová jídla zůstanou česky.')
} else {
  try {
    const count = await translateMissing(
      allItems.map((i) => i.name),
      cache,
      apiKey,
    )
    console.log(`✓ překlad: ${count} nových jídel přeloženo (DeepL)`)
  } catch (error) {
    // the menu is saved even without translations – the site won't break because of it
    console.log(`⚠ překlad selhal: ${String(error)}`)
  }
}
for (const item of allItems) {
  if (cache[item.name]) item.nameEn = cache[item.name]
}
await saveCache(cache)
const translated = allItems.filter((i) => i.nameEn).length
console.log(`  přeloženo ${translated}/${allItems.length} jídel`)

const file: MenusFile = {
  fetchedAt: new Date().toISOString(),
  restaurants: results,
}
await writeFile(OUT_FILE, JSON.stringify(file, null, 2) + '\n')
console.log('→ uloženo do public/menus.json')

if (results.every((r) => r.error)) {
  console.error('Nepodařilo se stáhnout žádné menu.')
  process.exit(1)
}
