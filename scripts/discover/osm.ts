import type { Candidate } from './types.ts'

/** The Lesná cadastral area in OpenStreetMap (relation 433116 → area 3600433116). */
const LESNA_AREA_ID = 3600433116

/** Public Overpass servers; if one doesn't respond, the next one is tried. */
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
]

const QUERY = `[out:json][timeout:90];
area(${LESNA_AREA_ID})->.lesna;
nwr["amenity"~"^(restaurant|fast_food|pub|bar|cafe|canteen|food_court)$"]["name"](area.lesna);
out tags center;`

interface OsmElement {
  type: 'node' | 'way' | 'relation'
  id: number
  tags: Record<string, string>
}

export function toCandidates(elements: OsmElement[]): Candidate[] {
  return elements.map(({ type, id, tags }) => {
    const number =
      tags['addr:housenumber'] ??
      tags['addr:conscriptionnumber'] ??
      tags['addr:streetnumber']
    const street = tags['addr:street'] ?? tags['addr:place']
    return {
      name: tags.name,
      address: street ? [street, number].filter(Boolean).join(' ') : undefined,
      website: tags.website ?? tags['contact:website'] ?? tags.url,
      sources: ['osm'],
      links: [`https://www.openstreetmap.org/${type}/${id}`],
    }
  })
}

export async function osmCandidates(): Promise<Candidate[]> {
  const errors: string[] = []
  for (const endpoint of ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'menu-discovery/1.0',
        },
        body: `data=${encodeURIComponent(QUERY)}`,
        signal: AbortSignal.timeout(100_000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as { elements: OsmElement[] }
      return toCandidates(json.elements)
    } catch (error) {
      errors.push(`${new URL(endpoint).host}: ${String(error)}`)
    }
  }
  throw new Error(`žádný Overpass server neodpověděl (${errors.join('; ')})`)
}
