import { expect, test } from 'vitest'
import { avatarIds, isAvatarId } from './avatarIds.ts'
import { avatarUri } from './avatars.ts'

test('200 pánských a 200 dámských avatarů s platnými ID', () => {
  const ids = [...avatarIds('m'), ...avatarIds('f')]
  expect(ids).toHaveLength(400)
  expect(new Set(ids).size).toBe(400)
  expect(ids.every(isAvatarId)).toBe(true)
  expect(avatarIds('f').slice(-2)).toEqual(['f199', 'f200'])
})

test('ID validace – stejná jako ve firestore.rules', () => {
  expect(isAvatarId('m01')).toBe(true)
  expect(isAvatarId('f50')).toBe(true)
  expect(isAvatarId('f100')).toBe(true)
  expect(isAvatarId('m200')).toBe(true)
  expect(isAvatarId('m00')).toBe(false)
  expect(isAvatarId('m1')).toBe(false)
  expect(isAvatarId('f201')).toBe(false)
  expect(isAvatarId('x01')).toBe(false)
  expect(isAvatarId(null)).toBe(false)
})

test('avatar se generuje vždy stejně (deterministicky)', () => {
  const uri = avatarUri('m07')
  expect(uri).toMatch(/^data:image\/svg\+xml/)
  expect(avatarUri('m07')).toBe(uri)
  expect(avatarUri('f07')).not.toBe(uri)
})

test('všech 400 avatarů vypadá různě', () => {
  const uris = [...avatarIds('m'), ...avatarIds('f')].map(avatarUri)
  expect(new Set(uris).size).toBe(400)
})
