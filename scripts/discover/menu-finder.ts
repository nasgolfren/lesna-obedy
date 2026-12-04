import { decodeHTML } from 'entities'
import { htmlToLines } from '../html.ts'
import type { FetchText, MenuFinding } from './types.ts'

/** Links that strongly suggest a lunch menu ("POOLední" is Pool Grill's pun). */
const STRONG_HINT = /po+ledn|denn[ií]|t[yý]denn|ob[eě]d|lunch/i
const WEAK_HINT = /menu|j[ií]deln[ií]|nab[ií]dk|food/i
const LUNCH_WORDS = /(po+ledn[ií]|denn[ií]|týdenn[ií]) menu|obědov/
const WEEKDAYS = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek']
/** Lunch menu systems – if a page embeds one, the menu is almost certainly there. */
const MENU_WIDGETS = ['restomat', 'menicka.cz', 'pubmenu', 'lepsimenu']
/** Restaurant website platforms – they usually have a menu, but content is loaded by JavaScript. */
const JS_PLATFORMS = ['eatbu', 'ala-gastro', 'webnode', 'wix.com']
const MAX_PAGES = 6

export interface Link {
  url: string
  text: string
}

export interface PageAnalysis {
  /** The higher, the more the page looks like a lunch menu (for sorting). */
  score: number
  /** Readable menu: days + prices, or a menu widget. */
  looksLikeMenu: boolean
  /** Talks about a lunch menu, but the dishes can't be read. */
  mentionsMenu: boolean
  format: string
  evidence: string
}

const host = (url: string) => new URL(url).host.replace(/^www\./, '')

/** Links from HTML, converted to absolute URLs and limited to the same site. */
export function extractLinks(html: string, baseUrl: string): Link[] {
  const links: Link[] = []
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = /href=["']([^"']+)["']/i.exec(match[1])?.[1]
    if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) continue
    try {
      const url = new URL(decodeHTML(href), baseUrl)
      url.hash = ''
      if (host(url.href) !== host(baseUrl)) continue
      const text = decodeHTML(match[2].replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim()
      links.push({ url: url.href, text })
    } catch {
      // invalid URL – skip
    }
  }
  return links
}

export function scoreLink({ url, text }: Link): number {
  const haystack = `${decodeURI(url)} ${text}`
  if (STRONG_HINT.test(haystack)) return 3
  if (WEAK_HINT.test(haystack)) return 1
  return 0
}

/** How much a page looks like a lunch menu and what format it is in. */
export function analyzePage(html: string): PageAnalysis {
  const lines = htmlToLines(html)
  const lower = html.toLowerCase()
  const widget = MENU_WIDGETS.find((w) => lower.includes(w))
  const platform = JS_PLATFORMS.find((p) => lower.includes(p))

  // A page with a widget or from a JS platform has little text of its own, but isn't empty.
  if (lines.length < 5 && !widget && !platform) {
    return {
      score: 0,
      looksLikeMenu: false,
      mentionsMenu: false,
      format: 'prázdný nebo zaparkovaný web',
      evidence: 'stránka nemá téměř žádný text',
    }
  }

  const text = lines.join('\n').toLowerCase()
  const weekdays = WEEKDAYS.filter((day) => text.includes(day)).length
  // "149 Kč", "149,- Kč" and just "149,-"
  const prices = (text.match(/\d{2,3}\s*(?:,-|,?-?\s*kč)/g) ?? []).length
  const lunchWords = LUNCH_WORDS.test(text)

  // Prices alone aren't enough – that's usually a price list (cakes or drinks).
  const looksLikeMenu =
    widget !== undefined ||
    (weekdays >= 2 && prices >= 2) ||
    (lunchWords && (weekdays >= 2 || prices >= 2))
  const mentionsMenu = lunchWords

  const score =
    weekdays * 2 +
    Math.min(prices, 10) +
    (lunchWords ? 5 : 0) +
    (widget ? 8 : 0)

  const format = widget
    ? `widget (${widget})`
    : prices >= 3
      ? 'HTML text'
      : platform
        ? `obsah načítá JavaScript (${platform})`
        : lunchWords && /<img\b/i.test(html)
          ? 'pravděpodobně obrázek'
          : '?'

  const evidence = [
    `${weekdays}/5 dní v týdnu`,
    `${prices} cen`,
    lunchWords ? 'zmínka o poledním menu' : null,
  ]
    .filter(Boolean)
    .join(', ')

  return { score, looksLikeMenu, mentionsMenu, format, evidence }
}

/** Crawls a restaurant website and tries to find the lunch menu page. */
export async function findLunchMenu(
  website: string,
  fetchText: FetchText,
): Promise<MenuFinding> {
  if (/facebook\.com|instagram\.com/i.test(website)) {
    return {
      url: website,
      found: false,
      format: 'jen sociální síť',
      evidence: 'web je jen Facebook/Instagram – menu bývá jako obrázek',
    }
  }

  const home = await fetchText(website)
  const links = extractLinks(home, website)

  const pdf = links.find((l) => /\.pdf($|\?)/i.test(l.url) && scoreLink(l) >= 3)
  const toVisit = [
    ...new Map(
      links
        .filter((l) => !/\.(pdf|jpe?g|png|webp)($|\?)/i.test(l.url))
        .map((l) => [l.url.replace(/\/$/, ''), l] as const),
    ).values(),
  ]
    .map((l) => ({ ...l, linkScore: scoreLink(l) }))
    .filter((l) => l.linkScore > 0)
    .sort((a, b) => b.linkScore - a.linkScore)
    .slice(0, MAX_PAGES - 1)

  const pages = [{ url: website, html: home, linkScore: 0 }]
  for (const link of toVisit) {
    try {
      pages.push({ ...link, html: await fetchText(link.url) })
    } catch {
      // unreachable subpage – skip
    }
  }

  // A page linked as "polední menu" wins over a general menu page.
  const ranked = pages
    .map((page) => {
      const analysis = analyzePage(page.html)
      return {
        url: page.url,
        ...analysis,
        rank: analysis.score + page.linkScore * 3,
      }
    })
    .sort((a, b) => b.rank - a.rank)

  const sure = ranked.find((p) => p.looksLikeMenu)
  if (sure) {
    return {
      url: sure.url,
      found: true,
      confidence: 'jisté',
      format: sure.format,
      evidence: sure.evidence,
    }
  }

  const maybe =
    ranked.find((p) => p.mentionsMenu) ??
    ranked.find((p) => p.url !== website && STRONG_HINT.test(p.url))
  if (maybe) {
    return {
      url: maybe.url,
      found: true,
      confidence: 'ověř ručně',
      format: maybe.format,
      evidence: maybe.evidence,
    }
  }

  if (pdf) {
    return {
      url: pdf.url,
      found: true,
      confidence: 'ověř ručně',
      format: 'PDF',
      evidence: `odkaz „${pdf.text || 'PDF'}“`,
    }
  }

  const best = ranked[0]
  return {
    url: website,
    found: false,
    format: best.format,
    evidence: `nejlepší stránka: ${best.evidence}`,
  }
}
