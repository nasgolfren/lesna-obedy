import { decodeHTML } from 'entities'
import type { Candidate, FetchText } from './types.ts'

const BASE = 'https://www.lepsimenu.cz'
export const LEPSIMENU_DISTRICT_URL = `${BASE}/ctvrt/lesna`

/** Z HTML stránky čtvrti vytáhne podniky (název + slug detailu). */
export function parseDistrict(html: string): Candidate[] {
  const candidates: Candidate[] = []
  // Názvy podniků jsou odkazy s třídou „font-display“ na /r/<slug>.
  for (const match of html.matchAll(/<a\b([^>]*)>([^<]+)/g)) {
    const [, attrs, text] = match
    const slug = /href="\/r\/([^"]+)"/.exec(attrs)?.[1]
    if (!slug || !attrs.includes('font-display')) continue
    if (candidates.some((c) => c.lepsimenuSlug === slug)) continue
    candidates.push({
      name: decodeHTML(text).trim(),
      sources: ['lepsimenu'],
      links: [`${BASE}/r/${slug}`],
      lepsimenuSlug: slug,
    })
  }
  return candidates
}

/** Z detailu podniku vytáhne odkaz „Web restaurace“. */
export function parseWebsite(html: string): string | undefined {
  for (const match of html.matchAll(/<a\b([^>]*)>/g)) {
    const attrs = match[1]
    if (!attrs.includes('data-umami-event-kind="web"')) continue
    const href = /href="([^"]+)"/.exec(attrs)?.[1]
    if (href) return decodeHTML(href)
  }
  return undefined
}

export async function lepsimenuCandidates(
  fetchText: FetchText,
): Promise<Candidate[]> {
  return parseDistrict(await fetchText(LEPSIMENU_DISTRICT_URL))
}

export async function lepsimenuWebsite(
  candidate: Candidate,
  fetchText: FetchText,
): Promise<string | undefined> {
  if (!candidate.lepsimenuSlug) return undefined
  return parseWebsite(await fetchText(`${BASE}/r/${candidate.lepsimenuSlug}`))
}
