/**
 * Parser for canteens running iCanteen (e.g. obedy.smkbrno.cz/faces/login.jsp).
 *
 * The public login page lists the menu for the coming days without logging in:
 *
 *   <div id="day-2026-12-07"> … </div>
 *   <span class="smallBoldTitle">1</span> --
 *   <span style="color:green;">Hlavní</span> --
 *       Boršč, Smažený kuřecí řízek, bramborový salát      ← soup + dish in one text
 *   <span class="textGrey">(1, 3, 7)</span>                ← allergens
 *
 * There are no prices. The soup is glued in front of every dish of the day
 * (separated by ";" or ","), so it's split off as the prefix shared by all dishes.
 */
import { decodeHTML } from 'entities'
import type { MenuDay, MenuItem, MenuSection } from '../../src/data/types.ts'

const DAY_RE = /<div[^>]*id="day-(\d{4}-\d{2}-\d{2})"/g
const ITEM_RE =
  /<span[^>]*color:\s*green[^>]*>([^<]*)<\/span>\s*--([\s\S]*?)(?=<span class="textGrey"|<\/div>)/g

const clean = (html: string) =>
  decodeHTML(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

const item = (name: string): MenuItem => ({ name, price: null, priceText: '' })

/** "Boršč, Řízek" + "Boršč, Rizoto" → soup "Boršč", dishes "Řízek", "Rizoto". */
function splitSoup(dishes: string[]): { soup: string | null; mains: string[] } {
  const soup = dishes[0]?.split(/[;,]/)[0].trim()
  const shared =
    soup &&
    dishes.length > 1 &&
    dishes.every(
      (d) => d.startsWith(soup) && /^\s*[;,]/.test(d.slice(soup.length)),
    )
  if (!shared) return { soup: null, mains: dishes }
  return {
    soup,
    mains: dishes.map((d) => d.slice(soup.length).replace(/^\s*[;,]\s*/, '')),
  }
}

export function parseICanteen(html: string): MenuDay[] {
  const starts = [...html.matchAll(DAY_RE)]

  return starts
    .map((match, i): MenuDay => {
      const chunk = html.slice(match.index, starts[i + 1]?.index)
      const soups: string[] = []
      const dishes: string[] = []
      for (const [, kind, text] of chunk.matchAll(ITEM_RE)) {
        const name = clean(text)
        if (!name) continue // empty slot (e.g. option 3 not cooked today)
        ;(/polévk/i.test(kind) ? soups : dishes).push(name)
      }

      const { soup, mains } = splitSoup(dishes)
      if (soup) soups.unshift(soup)

      const sections: MenuSection[] = []
      const uniqueSoups = [...new Set(soups)]
      if (uniqueSoups.length) {
        sections.push({ title: 'Polévka', items: uniqueSoups.map(item) })
      }
      if (mains.length) {
        sections.push({ title: 'Hlavní jídlo', items: mains.map(item) })
      }
      return { date: match[1], sections }
    })
    .filter((day) => day.sections.length > 0)
}
