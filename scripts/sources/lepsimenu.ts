import type { MenuDay, MenuSection } from '../../src/data/types.ts'
import { toIsoDate } from '../html.ts'

const DAY_RE =
  /^(?:Pondělí|Úterý|Středa|Čtvrtek|Pátek|Sobota|Neděle) (\d{1,2})\. (\d{1,2})\.(?: Dnes)?$/
const PRICE_RE = /^(\d[\d\s]*) Kč$/
const NO_MENU = 'Pro tento den není menu k dispozici'
const END_MARKER = 'Všech '

const isPrice = (line: string) =>
  PRICE_RE.test(line) || line === 'v ceně' || line === '—'

/**
 * Extracts the menu by day from the lines of a lepsimenu.cz restaurant page.
 * Structure: day heading → (section heading) → dish name → price → …
 */
export function parseMenuDays(lines: string[], now = new Date()): MenuDay[] {
  const days: MenuDay[] = []
  let day: MenuDay | null = null
  let section: MenuSection | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const dayMatch = DAY_RE.exec(line)

    if (dayMatch) {
      day = {
        date: toIsoDate(Number(dayMatch[1]), Number(dayMatch[2]), now),
        sections: [],
      }
      days.push(day)
      section = null
      continue
    }
    if (!day || line === NO_MENU || isPrice(line)) continue
    if (line.startsWith(END_MARKER)) break

    const next = lines[i + 1] ?? ''
    if (isPrice(next)) {
      if (!section) {
        section = { title: '', items: [] }
        day.sections.push(section)
      }
      const priceMatch = PRICE_RE.exec(next)
      section.items.push({
        name: line,
        price: priceMatch ? Number(priceMatch[1].replace(/\s/g, '')) : null,
        priceText: next,
      })
      i++ // the price is already processed
    } else {
      section = { title: line, items: [] }
      day.sections.push(section)
    }
  }

  // Sections without dishes (e.g. notes) aren't worth showing.
  for (const d of days) d.sections = d.sections.filter((s) => s.items.length)
  return days
}
