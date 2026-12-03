import { expect, test } from 'vitest'
import { parseVyhlidka, tidy } from './vyhlidka.ts'

const lines = [
  'Polední menu | Restaurace na Vyhlídce',
  '30.11. - 4.12.',
  '– polední menu –',
  'PONDĚLÍ',
  'gulášová',
  ', A 150g HOLANDSKÝ ŘÍZEK SE SÝREM, BRAMBOROVÁ kaše',
  'B 150g VEPŘOVÉ RAMÍNKO, houskový knedlík',
  'SLONÍ UCHO, domácí bramborový salát…..smažený řízek',
  '189Kč',
  'SMAŽENÝ SÝR V BULCE, zelný salátek 99Kč',
  'ÚTERÝ',
  'Květáková krémová',
  'D 150g ITAL BURGER / HOVĚZÍ MASO…',
  'BYLINKOVÁ MAYO, COLESLAW salát',
  'polévka k menu je zdarma',
  'A…149 Kč B…..169 Kč C…189 Kč D …219 Kč',
]

test('rozparsuje týden, polévku, jídla A–D a stálou nabídku', () => {
  const days = parseVyhlidka(lines, new Date('2026-12-02'))

  expect(days.map((d) => d.date)).toEqual(['2026-11-30', '2026-12-01'])

  const [soup, main, standing] = days[0].sections
  expect(soup.items).toEqual([
    { name: 'Gulášová', price: null, priceText: 'v ceně' },
  ])
  expect(main.items).toEqual([
    {
      name: 'Holandský řízek se sýrem, bramborová kaše',
      price: 149,
      priceText: '149 Kč',
    },
    {
      name: 'Vepřové ramínko, houskový knedlík',
      price: 169,
      priceText: '169 Kč',
    },
  ])
  expect(standing.items.map((i) => [i.name, i.price])).toEqual([
    ['Sloní ucho, domácí bramborový salát, smažený řízek', 189],
    ['Smažený sýr v bulce, zelný salátek', 99],
  ])
})

test('spojí pokračování popisu jídla z dalšího řádku', () => {
  const [, tuesday] = parseVyhlidka(lines, new Date('2026-12-02'))
  const main = tuesday.sections.find((s) => s.title === 'Hlavní jídlo')!

  expect(main.items).toEqual([
    {
      name: 'Ital burger / hovězí maso, bylinková mayo, coleslaw salát',
      price: 219,
      priceText: '219 Kč',
    },
  ])
})

test('tidy zkrotí velká písmena a výpustky', () => {
  expect(tidy('ŘÍZEK…..se SÝREM')).toBe('Řízek, se sýrem')
})
