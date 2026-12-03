import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'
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
  vi.unstubAllGlobals()
  localStorage.clear()
})

test('ukáže dnešní menu a po přepnutí celý týden', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(data))),
  )
  render(<App />)

  expect(await screen.findByText('Svíčková')).toBeTruthy()
  expect(screen.queryByText('Guláš')).toBeNull()

  await userEvent.click(screen.getByRole('radio', { name: 'Celý týden' }))
  expect(screen.getByText('Guláš')).toBeTruthy()
})
