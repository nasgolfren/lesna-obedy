import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { MenusFile } from './data/types'
import { todayIso } from './lib/dates'

const today = todayIso()
const data: MenusFile = {
  fetchedAt: '2026-12-02T10:00:00Z',
  restaurants: [
    {
      id: 'dukat',
      days: [
        {
          date: today,
          sections: [
            {
              title: 'Hlavní jídlo',
              items: [{ name: 'Svíčková', price: 154, priceText: '154 Kč' }],
            },
          ],
        },
        {
          date: '2000-01-03',
          sections: [
            {
              title: 'Hlavní jídlo',
              items: [{ name: 'Guláš', price: 134, priceText: '134 Kč' }],
            },
          ],
        },
      ],
    },
  ],
}

afterEach(() => {
  cleanup() // bez Vitest globals Testing Library DOM mezi testy sama neuklízí
  vi.unstubAllGlobals()
  localStorage.clear()
})

test('ukáže dnešní menu a po přepnutí celý týden', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(data))),
  )
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )

  expect(await screen.findByText('Svíčková')).toBeTruthy()
  expect(screen.queryByText('Guláš')).toBeNull()

  await userEvent.click(screen.getByRole('radio', { name: 'Celý týden' }))
  expect(screen.getByText('Guláš')).toBeTruthy()
})

test('přepne rozhraní do angličtiny a volbu si zapamatuje', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(data))),
  )
  const { unmount } = render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )
  await screen.findByText('Svíčková')

  await userEvent.click(screen.getByRole('radio', { name: 'English' }))
  expect(screen.getByRole('radio', { name: 'Whole week' })).toBeTruthy()
  expect(screen.getByText('Main course')).toBeTruthy()
  expect(document.documentElement.lang).toBe('en')

  // po „obnovení stránky“ zůstane angličtina
  unmount()
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )
  expect(await screen.findByRole('radio', { name: 'Today' })).toBeTruthy()
})
