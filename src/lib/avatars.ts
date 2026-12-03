/**
 * Profilové avatary: 100 pánských (m01–m100) a 100 dámských (f01–f100)
 * ve stylu Notionists (autor Zoish, licence CC0 1.0) přes knihovnu DiceBear.
 *
 * Avatar je jen ID („m07“) – obrázek se z něj vygeneruje vždy stejně,
 * takže do databáze se ukládá jen pár znaků, ne obrázek.
 *
 * Tenhle modul je těžký (kresby Notionists ~400 kB), proto se načítá
 * dodatečně přes `import()` – viz useAvatarUri. Seznam ID je zvlášť
 * v lehkém avatarIds.ts.
 */
import { createAvatar } from '@dicebear/core'
import * as notionists from '@dicebear/notionists'

type Hair = NonNullable<
  Parameters<typeof createAvatar<typeof notionists.schema>>[1]
>

/** Ručně roztříděné účesy Notionists (viz náhled všech 64 variant). */
const MALE_HAIR = [
  'variant60',
  'variant56',
  'variant55',
  'variant54',
  'variant53',
  'variant52',
  'variant51',
  'variant50',
  'variant49',
  'variant44',
  'variant42',
  'variant38',
  'variant35',
  'variant34',
  'variant33',
  'variant32',
  'variant31',
  'variant30',
  'variant29',
  'variant27',
  'variant26',
  'variant25',
  'variant24',
  'variant22',
  'variant21',
  'variant19',
  'variant18',
  'variant17',
  'variant16',
  'variant15',
  'variant14',
  'variant13',
  'variant12',
  'variant09',
  'variant07',
  'variant06',
  'variant05',
  'variant03',
  'variant01',
  'hat',
] as const
const FEMALE_HAIR = [
  'variant63',
  'variant62',
  'variant61',
  'variant59',
  'variant58',
  'variant57',
  'variant48',
  'variant47',
  'variant46',
  'variant45',
  'variant43',
  'variant41',
  'variant40',
  'variant39',
  'variant37',
  'variant36',
  'variant28',
  'variant23',
  'variant20',
  'variant11',
  'variant10',
  'variant08',
  'variant04',
  'variant02',
] as const

const cache = new Map<string, string>()

/** Obrázek avataru jako data URI pro <img src>. Generuje se jen jednou. */
export function avatarUri(id: string): string {
  const cached = cache.get(id)
  if (cached) return cached

  const female = id.startsWith('f')
  const index = Number(id.slice(1)) - 1
  const hair = female
    ? FEMALE_HAIR[index % FEMALE_HAIR.length]
    : MALE_HAIR[index % MALE_HAIR.length]

  const uri = createAvatar(notionists, {
    // ostatní rysy (oči, rty, brýle, oblečení…) určí seed – vždy stejně
    seed: `lesna-${id}`,
    hair: [hair],
    beardProbability: female ? 0 : 35,
    gestureProbability: 0, // ruce v malém kolečku jen překážejí
    // přiblížit a posunout, ať je obličej uprostřed kolečka (vyzkoušeno na náhledu)
    scale: 125,
    translateY: 14,
  } as Hair).toDataUri()

  cache.set(id, uri)
  return uri
}
