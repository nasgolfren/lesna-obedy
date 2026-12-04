import { expect, test } from 'vitest'
import { parseGlobus } from './globus.ts'

/**
 * A reduced copy of the globus.cz structure (devalue format: values are indexes).
 * Monday: soup + main course with trailing punctuation; Tuesday: dessert.
 */
const nuxtData = [
  ['Reactive', 1], //                                          0
  { menu: 2 }, //                                              1
  {
    component: 3,
    dataFrom: 4,
    variants: 5,
    listOfMeals: 6,
  }, //                                                        2
  'RestaurantWeekMenu', //                                     3
  '2026-11-30 00:00', //                                       4
  'classic-meal', //                                           5
  [7, 14], //                                                  6
  { id: 8, meals: 9 }, //                                      7  Monday
  1, //                                                        8
  [10, 11], //                                                 9
  { name: 12, price: 13, foodType: 8 }, //                    10  soup
  { name: 17, price: 18, foodType: 19 }, //                   11  main
  'Čočková', //                                               12
  39, //                                                      13
  { id: 19, meals: 15 }, //                                   14  Tuesday
  [16], //                                                    15
  { name: 20, price: 21, foodType: 22 }, //                   16  dessert
  'Výhodné menu: kotlet, rýže – cena pro členy Můj Globus: ,', // 17
  129, //                                                     18
  2, //                                                       19
  'Mrkvový dort', //                                          20
  59, //                                                      21
  3, //                                                       22
]
const html = `<html><body><script type="application/json" id="__NUXT_DATA__">${JSON.stringify(nuxtData)}</script></body></html>`

test('převede týdenní menu Globusu na dny a sekce', () => {
  expect(parseGlobus(html)).toEqual([
    {
      date: '2026-11-30',
      sections: [
        {
          title: 'Polévka',
          items: [{ name: 'Čočková', price: 39, priceText: '39 Kč' }],
        },
        {
          title: 'Hlavní jídlo',
          items: [
            {
              name: 'Výhodné menu: kotlet, rýže – cena pro členy Můj Globus',
              price: 129,
              priceText: '129 Kč',
            },
          ],
        },
      ],
    },
    {
      date: '2026-12-01',
      sections: [
        {
          title: 'Sladké',
          items: [{ name: 'Mrkvový dort', price: 59, priceText: '59 Kč' }],
        },
      ],
    },
  ])
})

test('stránka bez menu vrátí prázdný seznam, bez dat vyhodí chybu', () => {
  expect(parseGlobus('<script id="__NUXT_DATA__">["x"]</script>')).toEqual([])
  expect(() => parseGlobus('<html></html>')).toThrow('__NUXT_DATA__')
})
