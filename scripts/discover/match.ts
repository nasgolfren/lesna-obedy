/** Words that carry no meaning in restaurant names ("Restaurace", "Brno"…). */
const STOP_WORDS = new Set([
  'restaurace',
  'restaurant',
  'pizzeria',
  'pizzerie',
  'bistro',
  'pub',
  'cafe',
  'kavarna',
  'jidelna',
  'hospoda',
  'hostinec',
  'brno',
  'lesna',
  'aneb',
  'and',
  'the',
  'u',
  'na',
  'a',
  's',
])

/** „Charlie's 4est – Brno“ → ['charlies', '4est'] */
export function nameTokens(name: string): string[] {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !STOP_WORDS.has(word))
}

/**
 * Is it the same restaurant? All meaningful words of the shorter name
 * must appear in the longer one ("Na Vyhlídce" ≈ "Restaurace na Vyhlídce aneb U Černé báby").
 */
export function sameName(a: string, b: string): boolean {
  const tokensA = nameTokens(a)
  const tokensB = nameTokens(b)
  if (tokensA.length === 0 || tokensB.length === 0) return false
  const [shorter, longer] =
    tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA]
  return shorter.every((word) => longer.includes(word))
}
