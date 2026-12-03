/**
 * Lehká část avatarů (bez kreseb): ID a jejich kontrola.
 * Pánské m01–m100, dámské f01–f100; obrázky generuje avatars.ts.
 */
export type AvatarGroup = 'm' | 'f'
export const AVATARS_PER_GROUP = 100

/** „m“ → ['m01', …, 'm99', 'm100'] */
export const avatarIds = (group: AvatarGroup) =>
  Array.from(
    { length: AVATARS_PER_GROUP },
    (_, i) => `${group}${String(i + 1).padStart(2, '0')}`,
  )

/** Stejná kontrola jako ve firestore.rules. */
export const isAvatarId = (id: unknown): id is string =>
  typeof id === 'string' && /^[mf](0[1-9]|[1-9][0-9]|100)$/.test(id)
