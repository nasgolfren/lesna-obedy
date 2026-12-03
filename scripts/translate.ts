/**
 * Překlad názvů jídel do angličtiny přes DeepL API (Free i Pro).
 *
 * Překlady se ukládají do cache (.cache/translations-en.json), takže se
 * každé jídlo překládá jen jednou – i když se menu stahuje každých 15 minut.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'

export type TranslationCache = Record<string, string>

const CACHE_FILE = new URL('../.cache/translations-en.json', import.meta.url)
/** DeepL přijme max. 50 textů v jednom požadavku. */
const BATCH_SIZE = 50
/** Nápověda pro DeepL, ať překládá jako jídla z jídelního lístku (neúčtuje se). */
const CONTEXT =
  'Dish names from the daily lunch menu of a Czech restaurant or pub.'

/** Free klíče končí na „:fx“ a mají vlastní adresu API. */
export const deeplEndpoint = (apiKey: string) =>
  apiKey.endsWith(':fx')
    ? 'https://api-free.deepl.com/v2/translate'
    : 'https://api.deepl.com/v2/translate'

export async function loadCache(): Promise<TranslationCache> {
  try {
    return JSON.parse(await readFile(CACHE_FILE, 'utf8')) as TranslationCache
  } catch {
    return {} // cache ještě neexistuje
  }
}

export async function saveCache(cache: TranslationCache): Promise<void> {
  await mkdir(new URL('.', CACHE_FILE), { recursive: true })
  // seřazené klíče = čitelný soubor a stabilní obsah
  const sorted = Object.fromEntries(
    Object.entries(cache).sort(([a], [b]) => a.localeCompare(b, 'cs')),
  )
  await writeFile(CACHE_FILE, JSON.stringify(sorted, null, 2) + '\n')
}

const DEEPL_ERRORS: Record<number, string> = {
  403: 'neplatný API klíč',
  429: 'příliš mnoho požadavků, zkus to později',
  456: 'vyčerpaný měsíční limit znaků',
}

/**
 * Přeloží texty, které ještě nejsou v cache, a doplní je do ní.
 * Vrací počet nově přeložených textů. Při chybě vyhodí výjimku –
 * to, co se do té doby přeložilo, už v cache zůstane.
 */
export async function translateMissing(
  texts: string[],
  cache: TranslationCache,
  apiKey: string,
  fetchFn: typeof fetch = fetch,
): Promise<number> {
  const missing = [...new Set(texts)].filter((t) => !(t in cache))

  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    const batch = missing.slice(i, i + BATCH_SIZE)
    const res = await fetchFn(deeplEndpoint(apiKey), {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: batch,
        source_lang: 'CS',
        target_lang: 'EN-GB',
        context: CONTEXT,
      }),
    })
    if (!res.ok) {
      const reason =
        DEEPL_ERRORS[res.status] ?? (await res.text()).slice(0, 200)
      throw new Error(`DeepL HTTP ${res.status}: ${reason}`)
    }

    const { translations } = (await res.json()) as {
      translations: { text: string }[]
    }
    batch.forEach((text, j) => {
      const translated = translations[j]?.text
      if (translated) cache[text] = translated
    })
  }

  return missing.length
}
