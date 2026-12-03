/**
 * Stáhne polední menu všech podniků z src/data/restaurants.ts
 * a uloží je do public/menus.json, odkud je čte aplikace.
 *
 * Spuštění: npm run menus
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
import { parseMenuDays } from './sources/lepsimenu.ts'
import { parseVyhlidka } from './sources/vyhlidka.ts'
import { loadCache, saveCache, translateMissing } from './translate.ts'

// Lokálně načte DEEPL_API_KEY ze souboru .env (když existuje).
try {
  process.loadEnvFile()
} catch {
  // .env není – na GitHubu přichází klíč ze secrets
}

const OUT_FILE = new URL('../public/menus.json', import.meta.url)

/**
 * Pro každý typ zdroje: odkud stáhnout HTML a jak ho rozparsovat.
 * Textové weby se čtou po řádcích (htmlToLines), Globus z dat vložených v HTML.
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
}

function sourceFor(source: MenuSource) {
  // TypeScript neumí zúžit generickou mapu podle `type`, proto přetypování.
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

// ---- Překlad názvů jídel do angličtiny (DeepL + cache) ----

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
    // menu se uloží i bez překladů – web kvůli tomu nespadne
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
