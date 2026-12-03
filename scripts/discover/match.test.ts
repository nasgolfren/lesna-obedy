import { expect, test } from 'vitest'
import { nameTokens, sameName } from './match.ts'

test('nameTokens odstraní diakritiku, apostrofy a obecná slova', () => {
  expect(nameTokens("Restaurace Charlie's 4est – Brno")).toEqual([
    'charlies',
    '4est',
  ])
})

test('sameName pozná stejný podnik pod různými názvy', () => {
  expect(sameName('Charlies 4est', "Charlie's 4est")).toBe(true)
  expect(sameName('Hasičárna 638 Brno', 'Hasičárna 638')).toBe(true)
  expect(
    sameName(
      'Restaurace na Vyhlídce',
      'Restaurace na Vyhlídce aneb U Černé báby',
    ),
  ).toBe(true)
})

test('sameName nezaměňuje různé podniky', () => {
  expect(sameName('Pool Grill', 'Pizzeria La Gamba')).toBe(false)
  expect(sameName('Restaurace', 'Restaurace Dukát')).toBe(false)
})
