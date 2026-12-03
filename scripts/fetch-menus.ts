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
import { parseMenuDays } from './sources/lepsimenu.ts'
import { parseVyhlidka } from './sources/vyhlidka.ts'

const OUT_FILE = new URL('../public/menus.json', import.meta.url)

/** Pro každý typ zdroje: odkud stáhnout HTML a jak ho rozparsovat. */
const SOURCES: {
  [T in MenuSource['type']]: {
    url: (source: Extract<MenuSource, { type: T }>) => string
    parse: (lines: string[]) => MenuDay[]
  }
} = {
  lepsimenu: {
    url: (s) => `https://www.lepsimenu.cz/r/${s.slug}`,
    parse: parseMenuDays,
  },
  vyhlidka: {
    url: (s) => s.url,
    parse: parseVyhlidka,
  },
}

function sourceFor(source: MenuSource) {
  // TypeScript neumí zúžit generickou mapu podle `type`, proto přetypování.
  const handler = SOURCES[source.type] as {
    url: (s: MenuSource) => string
    parse: (lines: string[]) => MenuDay[]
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

    const days = parse(htmlToLines(await res.text()))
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
