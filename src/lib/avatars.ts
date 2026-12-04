/**
 * Profile avatars: 200 male (m01–m200) and 200 female (f01–f200) characters
 * in the Open Peeps style (by Pablo Stanley, CC0 1.0) rendered by DiceBear.
 *
 * An avatar is just an ID ("m07"); the picture is always generated the same
 * way from it, so the database stores a few characters instead of an image.
 *
 * This module is heavy (the drawings), so it is loaded lazily via `import()`
 * – see useAvatarUri. The ID list lives separately in the light avatarIds.ts.
 */
import { createAvatar } from '@dicebear/core'
import * as openPeeps from '@dicebear/open-peeps'

type Options = NonNullable<
  Parameters<typeof createAvatar<typeof openPeeps.schema>>[1]
>

/** Hairstyles sorted by their names. Both lists have a length coprime with
 * FACES, so the (head, face) pair never repeats within 200 avatars.
 * Afro-textured styles are kept but appear only once each, so the mix leans European. */
const MALE_HEADS = [
  'short1',
  'short2',
  'short3',
  'short4',
  'short5',
  'pomp',
  'flatTop',
  'flatTopLong',
  'mohawk',
  'mohawk2',
  'shaved1',
  'shaved2',
  'shaved3',
  'noHair1',
  'noHair2',
  'noHair3',
  'grayShort',
  'afro',
  'cornrows',
  'dreads1',
  'hatBeanie',
  'hatHip',
  'bear',
] as const // 23
const FEMALE_HEADS = [
  'long',
  'longBangs',
  'longCurly',
  'longAfro',
  'medium1',
  'medium2',
  'medium3',
  'mediumBangs',
  'mediumBangs2',
  'mediumBangs3',
  'mediumStraight',
  'bangs',
  'bangs2',
  'bun',
  'bun2',
  'buns',
  'grayBun',
  'grayMedium',
  'twists',
] as const // 19

/** Friendly expressions only (no monster, cyclops, rage…). */
const FACES = [
  'smile',
  'smileBig',
  'calm',
  'cute',
  'lovingGrin1',
  'cheeky',
  'explaining',
  'smileLOL',
  'driven',
  'awe',
  'smileTeethGap',
  'eatingHappy',
  'lovingGrin2',
  'serious',
  'blank',
  'solemn',
  'suspicious',
  'tired',
  'eyesClosed',
  'hectic',
  'concerned',
  'old',
] as const // 22

const FACIAL_HAIR = [
  'full',
  'moustache1',
  'goatee1',
  'full2',
  'moustache3',
  'chin',
  'full3',
  'moustache5',
  'goatee2',
  'full4',
  'moustache7',
  'moustache2',
] as const
const GLASSES = [
  'glasses',
  'glasses2',
  'glasses3',
  'glasses4',
  'glasses5',
  'sunglasses',
  'sunglasses2',
] as const
/** Skin tones weighted towards lighter ones (the two darkest appear once in 13).
 * The length is coprime with the step used in `pick`, so all items are used. */
const SKIN = [
  'ffdbb4',
  'edb98a',
  'ffdbb4',
  'd08b5b',
  'edb98a',
  'ffdbb4',
  'ae5d29',
  'edb98a',
  'ffdbb4',
  'd08b5b',
  'edb98a',
  'ffdbb4',
  '694d3d',
]
const HAIR = [
  '2c1b18',
  '4a312c',
  '724133',
  'a55728',
  'b58143',
  'd6b370',
  'e8e1e1',
  'c93305',
]
const CLOTHING = [
  'e78276',
  'ffcf77',
  'fdea6b',
  '78e185',
  '9ddadb',
  '8fa7df',
  'e279c7',
]

/** i-th item, walking the list with a step so neighbours differ. */
const pick = <T>(list: readonly T[], i: number, step: number) =>
  list[(i * step) % list.length]

const cache = new Map<string, string>()

/** Avatar picture as a data URI for <img src>. Generated only once per ID. */
export function avatarUri(id: string): string {
  const cached = cache.get(id)
  if (cached) return cached

  const female = id.startsWith('f')
  const i = Number(id.slice(1)) - 1
  const beard = !female && i % 3 === 0
  const glasses = i % 6 === 2

  // DiceBear types options loosely (JSON schema), hence the cast below
  const options = {
    seed: `lesna-${id}`,
    head: [female ? pick(FEMALE_HEADS, i, 1) : pick(MALE_HEADS, i, 1)],
    face: [pick(FACES, i, 5)],
    skinColor: [pick(SKIN, i, 2)],
    headContrastColor: [pick(HAIR, i, 3)],
    clothingColor: [pick(CLOTHING, i, 4)],
    facialHair: [pick(FACIAL_HAIR, i, 1)],
    facialHairProbability: beard ? 100 : 0,
    accessories: [pick(GLASSES, i, 1)],
    accessoriesProbability: glasses ? 100 : 0,
    maskProbability: 0,
  }
  const uri = createAvatar(openPeeps, options as Options).toDataUri()

  cache.set(id, uri)
  return uri
}
