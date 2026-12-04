/**
 * Translates dish names to English via the DeepL API (Free and Pro).
 *
 * Translations are cached (.cache/translations-en.json), so each dish
 * is translated only once – even though menus are downloaded repeatedly.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'

export type TranslationCache = Record<string, string>

const CACHE_FILE = new URL('../.cache/translations-en.json', import.meta.url)
/** DeepL accepts at most 50 texts per request. */
const BATCH_SIZE = 50
/** A hint for DeepL to translate as menu dishes (not billed). */
const CONTEXT =
  'Dish names from the daily lunch menu of a Czech restaurant or pub.'

/** Free keys end with ":fx" and have their own API URL. */
export const deeplEndpoint = (apiKey: string) =>
  apiKey.endsWith(':fx')
    ? 'https://api-free.deepl.com/v2/translate'
    : 'https://api.deepl.com/v2/translate'

export async function loadCache(): Promise<TranslationCache> {
  try {
    return JSON.parse(await readFile(CACHE_FILE, 'utf8')) as TranslationCache
  } catch {
    return {} // no cache yet
  }
}

export async function saveCache(cache: TranslationCache): Promise<void> {
  await mkdir(new URL('.', CACHE_FILE), { recursive: true })
  // sorted keys = readable file and stable content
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
 * Translates texts that aren't in the cache yet and adds them to it.
 * Returns the number of newly translated texts. Throws on error –
 * whatever was translated until then stays in the cache.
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
