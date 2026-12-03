import { expect, test } from 'vitest'
import { toIsoDate } from '../html.ts'
import { parseMenuDays } from './lepsimenu.ts'

test('rozparsuje dny, sekce a ceny', () => {
  const lines = [
    'Hlavička webu',
    'Středa 2. 12. Dnes',
    'Polévka',
    'Kulajda',
    'v ceně',
    'Hlavní jídlo',
    'Svíčková',
    '154 Kč',
    'Sobota 5. 12.',
    'Pro tento den není menu k dispozici',
    'Všech 295 dnešních menu na jedné stránce →',
  ]
  const days = parseMenuDays(lines, new Date('2026-12-02'))

  expect(days).toEqual([
    {
      date: '2026-12-02',
      sections: [
        {
          title: 'Polévka',
          items: [{ name: 'Kulajda', price: null, priceText: 'v ceně' }],
        },
        {
          title: 'Hlavní jídlo',
          items: [{ name: 'Svíčková', price: 154, priceText: '154 Kč' }],
        },
      ],
    },
    { date: '2026-12-05', sections: [] },
  ])
})

test('ošetří přelom roku', () => {
  expect(toIsoDate(2, 1, new Date('2026-12-30'))).toBe('2027-01-02')
  expect(toIsoDate(30, 12, new Date('2027-01-02'))).toBe('2026-12-30')
})
