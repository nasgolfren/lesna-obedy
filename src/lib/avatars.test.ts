import { expect, test } from 'vitest'
import { avatarIds, isAvatarId } from './avatarIds.ts'
import { avatarUri } from './avatars.ts'

test('100 pánských a 100 dámských avatarů s platnými ID', () => {
  const ids = [...avatarIds('m'), ...avatarIds('f')]
  expect(ids).toHaveLength(200)
  expect(new Set(ids).size).toBe(200)
  expect(ids.every(isAvatarId)).toBe(true)
  expect(avatarIds('f').slice(-2)).toEqual(['f99', 'f100'])
})

test('ID validace – stejná jako ve firestore.rules', () => {
  expect(isAvatarId('m01')).toBe(true)
  expect(isAvatarId('f50')).toBe(true)
  expect(isAvatarId('f100')).toBe(true)
  expect(isAvatarId('m00')).toBe(false)
  expect(isAvatarId('m1')).toBe(false)
  expect(isAvatarId('f101')).toBe(false)
  expect(isAvatarId('x01')).toBe(false)
  expect(isAvatarId(null)).toBe(false)
})

test('avatar se generuje vždy stejně (deterministicky)', () => {
  const uri = avatarUri('m07')
  expect(uri).toMatch(/^data:image\/svg\+xml/)
  expect(avatarUri('m07')).toBe(uri)
  expect(avatarUri('f07')).not.toBe(uri)
})

test('všech 200 avatarů vypadá různě', () => {
  const uris = [...avatarIds('m'), ...avatarIds('f')].map(avatarUri)
  expect(new Set(uris).size).toBe(200)
})
