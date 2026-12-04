import { expect, test } from 'vitest'
import { parseICanteen } from './icanteen.ts'

/** A reduced copy of the iCanteen login page (obedy.smkbrno.cz). */
const option = (label: string, text: string, allergens = true) => `
  <div style="padding: 2 0 2 20">
    <span class="smallBoldTitle" style="color: #1b75bb;">${label}</span> --
    <span style="color:green;">Hlavní</span> --
        ${text}
    ${allergens ? '<span class="textGrey">(<span title="Lepek">1</span>, <span title="Mléko">7</span>)</span>' : ''}
  </div>`

const day = (date: string, options: string) => `
  <div class="jidelnicekDen">
    <div id="day-${date}" align="left"><strong>Jídelníček na …</strong></div>
    <div align="left">${options}</div>
  </div>`

const html = `<html><body><div class="jidelnicek jidelnicekWeb">
${day(
  '2026-12-04',
  option('1', 'Pórková s vejcem; Smažený vepřový řízek, brambory, okurek') +
    option('2', 'Pórková s vejcem; Těstovinový salát, sýr') +
    option('3', '', false) +
    option('Výběr', 'Pórková s vejcem; Losos na grilu, hranolky'),
)}
${day(
  '2026-12-07',
  option('1', 'Boršč, Kuře na paprice, houskový knedlík') +
    option('2', 'Boršč, Zeleninové rizoto &amp; okurek'),
)}
${day('2026-12-08', option('3', '', false))}
</div></body></html>`

const item = (name: string) => ({ name, price: null, priceText: '' })

test('oddělí polévku od jídel a vynechá prázdné dny i položky', () => {
  expect(parseICanteen(html)).toEqual([
    {
      date: '2026-12-04',
      sections: [
        { title: 'Polévka', items: [item('Pórková s vejcem')] },
        {
          title: 'Hlavní jídlo',
          items: [
            item('Smažený vepřový řízek, brambory, okurek'),
            item('Těstovinový salát, sýr'),
            item('Losos na grilu, hranolky'),
          ],
        },
      ],
    },
    {
      date: '2026-12-07',
      sections: [
        { title: 'Polévka', items: [item('Boršč')] },
        {
          title: 'Hlavní jídlo',
          items: [
            item('Kuře na paprice, houskový knedlík'),
            item('Zeleninové rizoto & okurek'),
          ],
        },
      ],
    },
  ])
})

test('bez společné polévky nechá jídla vcelku', () => {
  const page = day(
    '2026-12-09',
    option('1', 'Guláš, knedlík') + option('2', 'Rizoto, sýr'),
  )
  expect(parseICanteen(page)).toEqual([
    {
      date: '2026-12-09',
      sections: [
        {
          title: 'Hlavní jídlo',
          items: [item('Guláš, knedlík'), item('Rizoto, sýr')],
        },
      ],
    },
  ])
})

test('stránka bez jídelníčku vrátí prázdný seznam', () => {
  expect(parseICanteen('<html></html>')).toEqual([])
})
