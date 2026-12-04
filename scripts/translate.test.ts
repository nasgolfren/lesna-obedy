import { expect, test, vi } from 'vitest'
import {
  deeplEndpoint,
  translateMissing,
  type TranslationCache,
} from './translate.ts'

/** Fake DeepL API: "translates" text to EN:<text> and records the requests. */
function fakeDeepl(status = 200) {
  return vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { text: string[] }
    if (status !== 200) return new Response('error', { status })
    return Response.json({
      translations: body.text.map((t) => ({ text: `EN:${t}` })),
    })
  })
}

test('překládá jen texty, které nejsou v cache, a doplní je do ní', async () => {
  const cache: TranslationCache = { Guláš: 'Goulash' }
  const fetchFn = fakeDeepl()

  const count = await translateMissing(
    ['Guláš', 'Svíčková', 'Svíčková'],
    cache,
    'key:fx',
    fetchFn,
  )

  expect(count).toBe(1)
  expect(cache).toEqual({ Guláš: 'Goulash', Svíčková: 'EN:Svíčková' })
  const body = JSON.parse(String(fetchFn.mock.calls[0][1]?.body))
  expect(body.text).toEqual(['Svíčková'])
  expect(body.source_lang).toBe('CS')
})

test('když je vše v cache, DeepL vůbec nevolá', async () => {
  const fetchFn = fakeDeepl()
  await translateMissing(['Guláš'], { Guláš: 'Goulash' }, 'key:fx', fetchFn)
  expect(fetchFn).not.toHaveBeenCalled()
})

test('posílá texty po dávkách max. 50', async () => {
  const fetchFn = fakeDeepl()
  const texts = Array.from({ length: 120 }, (_, i) => `Jídlo ${i}`)
  await translateMissing(texts, {}, 'key:fx', fetchFn)
  expect(fetchFn).toHaveBeenCalledTimes(3)
})

test('srozumitelná chyba při vyčerpaném limitu', async () => {
  await expect(
    translateMissing(['Guláš'], {}, 'key:fx', fakeDeepl(456)),
  ).rejects.toThrow('vyčerpaný měsíční limit')
})

test('free klíč (:fx) míří na api-free.deepl.com', () => {
  expect(deeplEndpoint('abc:fx')).toBe(
    'https://api-free.deepl.com/v2/translate',
  )
  expect(deeplEndpoint('abc')).toBe('https://api.deepl.com/v2/translate')
})
