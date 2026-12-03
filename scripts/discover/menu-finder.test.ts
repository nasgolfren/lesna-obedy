import { expect, test } from 'vitest'
import { analyzePage, extractLinks, scoreLink } from './menu-finder.ts'

test('extractLinks vrací jen odkazy na stejném webu jako absolutní URL', () => {
  const html = `
    <a href="/poledni-menu">Polední <b>menu</b></a>
    <a href="https://www.example.cz/kontakt#mapa">Kontakt</a>
    <a href="https://facebook.com/podnik">FB</a>
    <a href="mailto:info@example.cz">Mail</a>`

  expect(extractLinks(html, 'https://example.cz/')).toEqual([
    { url: 'https://example.cz/poledni-menu', text: 'Polední menu' },
    { url: 'https://www.example.cz/kontakt', text: 'Kontakt' },
  ])
})

test('scoreLink preferuje polední/denní menu před obecným menu', () => {
  const lunch = scoreLink({ url: 'https://x.cz/denni-menu', text: '' })
  const menu = scoreLink({ url: 'https://x.cz/menu', text: 'Menu' })
  const other = scoreLink({ url: 'https://x.cz/galerie', text: 'Galerie' })
  expect(lunch).toBeGreaterThan(menu)
  expect(menu).toBeGreaterThan(other)
})

test('analyzePage pozná stránku s poledním menu v HTML', () => {
  const html = `<h1>Polední menu</h1>
    <h2>Pondělí</h2><p>Guláš 149 Kč</p><p>Řízek 169 Kč</p>
    <h2>Úterý</h2><p>Svíčková 159 Kč</p>`
  const result = analyzePage(html)

  expect(result.format).toBe('HTML text')
  expect(result.score).toBeGreaterThanOrEqual(6)
})

test('analyzePage pozná vložený widget', () => {
  const html =
    '<script src="https://images.restomat.cz/widgets/v1/restomat-menu.js"></script>'
  expect(analyzePage(html).format).toBe('widget (restomat)')
})

test('analyzePage nebere samotný ceník jako polední menu', () => {
  const html = `<h1>Dorty</h1><p>Malinový 89 Kč</p><p>Čokoládový 95 Kč</p>
    <p>Větrník 45 Kč</p><p>Otevřeno pondělí–sobota</p><p>Objednávky</p>`
  expect(analyzePage(html).looksLikeMenu).toBe(false)
})

test('analyzePage pozná zaparkovanou doménu', () => {
  const html =
    '<html><body><iframe src="https://parking.vedos.cz/"></iframe></body></html>'
  expect(analyzePage(html).format).toBe('prázdný nebo zaparkovaný web')
})
