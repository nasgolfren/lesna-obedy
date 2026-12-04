import type { MenuDay, MenuItem, MenuSection } from '../../src/data/types.ts'
import { addDays, toIsoDate } from '../html.ts'

/*
 * Restaurace na Vyhlídce (restaurace-brno.cz/poledni-menu) – free-form text on Wix:
 *
 *   30.11. - 4.12.                       ← week range
 *   PONDĚLÍ                              ← day
 *   gulášová                             ← first line = soup (included)
 *   A 150g HOLANDSKÝ ŘÍZEK …             ← dishes A–D, may continue on the next line
 *   SLONÍ UCHO … / 189Kč                 ← permanent offer with its own price
 *   …
 *   A…149 Kč B…169 Kč C…189 Kč D…219 Kč  ← prices of dishes A–D (in the footer)
 */

const DAYS = ['PONDĚLÍ', 'ÚTERÝ', 'STŘEDA', 'ČTVRTEK', 'PÁTEK']
const WEEK_RE = /^(\d{1,2})\.\s*(\d{1,2})\.\s*-/
const ITEM_RE = /^,?\s*([A-D])\s+\d+\s*g\s+(.+)$/
const PRICE_ONLY_RE = /^(\d+)\s*Kč$/
const INLINE_PRICE_RE = /^(.+?)\s*(\d+)\s*Kč$/
const LETTER_PRICE_RE = /([A-D])[\s….]*(\d+)\s*Kč/g
const END_MARKER = 'polévka k menu'

/** Tames SHOUTING text and ellipses: "ŘÍZEK…..se SÝREM" → "Řízek, se sýrem". */
export function tidy(text: string): string {
  const clean = text
    .replace(/\s*(?:…|\.{2,})+\s*/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/\s+/g, ' ')
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .toLocaleLowerCase('cs')
  return clean.charAt(0).toLocaleUpperCase('cs') + clean.slice(1)
}

const price = (value: number | undefined, fallback = '—') => ({
  price: value ?? null,
  priceText: value === undefined ? fallback : `${value} Kč`,
})

export function parseVyhlidka(lines: string[], now = new Date()): MenuDay[] {
  const week = lines.map((l) => WEEK_RE.exec(l)).find((m) => m !== null)
  if (!week) return []
  const monday = toIsoDate(Number(week[1]), Number(week[2]), now)

  const letterPrices = new Map<string, number>()
  const priceLine = lines.find((l) => /^A[\s….]*\d+\s*Kč/.test(l)) ?? ''
  for (const m of priceLine.matchAll(LETTER_PRICE_RE)) {
    letterPrices.set(m[1], Number(m[2]))
  }

  const days: MenuDay[] = []
  let soup: MenuSection | null = null
  let main: MenuSection | null = null
  let standing: MenuSection | null = null
  let lastMain: MenuItem | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const dayIndex = DAYS.indexOf(line)

    if (dayIndex !== -1) {
      soup = { title: 'Polévka', items: [] }
      main = { title: 'Hlavní jídlo', items: [] }
      standing = { title: 'Stálá nabídka', items: [] }
      days.push({
        date: addDays(monday, dayIndex),
        sections: [soup, main, standing],
      })
      lastMain = null
      continue
    }
    if (!soup || !main || !standing) continue
    if (line.toLocaleLowerCase('cs').startsWith(END_MARKER)) break

    const item = ITEM_RE.exec(line)
    if (item) {
      lastMain = {
        name: tidy(item[2]),
        ...price(letterPrices.get(item[1])),
      }
      main.items.push(lastMain)
    } else if (soup.items.length === 0) {
      soup.items.push({ name: tidy(line), price: null, priceText: 'v ceně' })
    } else if (PRICE_ONLY_RE.test(lines[i + 1] ?? '')) {
      const value = Number(PRICE_ONLY_RE.exec(lines[i + 1])![1])
      standing.items.push({ name: tidy(line), ...price(value) })
      lastMain = null
      i++
    } else if (INLINE_PRICE_RE.test(line)) {
      const [, name, value] = INLINE_PRICE_RE.exec(line)!
      standing.items.push({ name: tidy(name), ...price(Number(value)) })
      lastMain = null
    } else if (lastMain) {
      // continuation of the dish description from the previous line
      lastMain.name = `${lastMain.name}, ${tidy(line).toLocaleLowerCase('cs')}`
    }
  }

  for (const d of days) d.sections = d.sections.filter((s) => s.items.length)
  return days
}
