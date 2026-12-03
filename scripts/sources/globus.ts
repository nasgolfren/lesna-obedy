/**
 * Parser týdenního menu restaurace Globus (globus.cz/<pobočka>/sluzby/restaurace/nabidka).
 *
 * Web je v Nuxtu a menu má vložené přímo ve stránce jako JSON
 * v <script id="__NUXT_DATA__">. Ten je „zploštělý“ (formát devalue):
 * jedno velké pole, kde objekty a pole místo hodnot obsahují indexy
 * do téhož pole. `revive` z toho poskládá zpátky normální objekty.
 *
 * Hledaný kus dat:
 *   { component: 'RestaurantWeekMenu', dataFrom: '2026-11-30 00:00',
 *     listOfMeals: [{ id: 1..7, dayOfWeek, meals: [{ name, price, foodType }] }] }
 */
import type { MenuDay, MenuItem, MenuSection } from '../../src/data/types.ts'
import { addDays } from '../html.ts'

/** foodType z Globusu → název sekce (stejné názvy jako u ostatních podniků). */
const SECTIONS: Record<number, string> = {
  1: 'Polévka',
  2: 'Hlavní jídlo',
  3: 'Sladké',
}

/** Obaly, které Nuxt kolem hodnot přidává: ['Reactive', index] apod. */
const WRAPPERS = new Set(['Reactive', 'ShallowReactive', 'Ref', 'ShallowRef'])

function readNuxtData(html: string): unknown[] {
  const match = html.match(
    /<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
  )
  if (!match) throw new Error('ve stránce chybí __NUXT_DATA__')
  return JSON.parse(match[1]) as unknown[]
}

/** Složí hodnotu na indexu `i` – objekty a pole obsahují indexy dalších hodnot. */
function revive(data: unknown[], i: number, depth = 0): unknown {
  if (i < 0 || depth > 20) return undefined // záporné indexy = undefined/null/…
  const value = data[i]
  if (Array.isArray(value)) {
    if (value.length === 2 && WRAPPERS.has(value[0] as string)) {
      return revive(data, value[1] as number, depth + 1)
    }
    return value.map((ref) => revive(data, ref as number, depth + 1))
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, ref]) => [
        key,
        revive(data, ref as number, depth + 1),
      ]),
    )
  }
  return value
}

interface GlobusMeal {
  name: string
  price: number | null
  foodType: number
}
interface GlobusDay {
  id: number
  meals: GlobusMeal[]
}
interface GlobusWeekMenu {
  dataFrom: string
  variants?: string
  listOfMeals: GlobusDay[]
}

/** „…cena pro členy Můj Globus: ,“ → bez visící interpunkce na konci. */
const tidyName = (name: string) =>
  name
    .replace(/\s+/g, ' ')
    .replace(/[\s,:;]+$/, '')
    .trim()

export function parseGlobus(html: string): MenuDay[] {
  const data = readNuxtData(html)

  // Najdi komponentu s týdenním menu (bez skládání celé stránky).
  const menus = data
    .map((value, i) => ({ value, i }))
    .filter(
      ({ value }) =>
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        'component' in value &&
        data[(value as Record<string, number>).component] ===
          'RestaurantWeekMenu',
    )
    .map(({ i }) => revive(data, i) as GlobusWeekMenu)
  const menu = menus.find((m) => m.variants === 'classic-meal') ?? menus.at(0)
  if (!menu) return []

  const monday = menu.dataFrom.slice(0, 10) // „2026-11-30 00:00“ → „2026-11-30“

  return menu.listOfMeals
    .map((day): MenuDay => {
      const sections: MenuSection[] = []
      for (const [foodType, title] of Object.entries(SECTIONS)) {
        const items: MenuItem[] = day.meals
          .filter((meal) => meal.foodType === Number(foodType) && meal.name)
          .map((meal) => ({
            name: tidyName(meal.name),
            price: typeof meal.price === 'number' ? meal.price : null,
            priceText: typeof meal.price === 'number' ? `${meal.price} Kč` : '',
          }))
        if (items.length > 0) sections.push({ title, items })
      }
      return { date: addDays(monday, day.id - 1), sections }
    })
    .filter((day) => day.sections.length > 0)
}
