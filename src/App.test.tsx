import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { MenusFile } from './data/types'
import { todayIso } from './lib/dates'
import type { LunchPlan } from './lib/lunchPlans'

// Falešný Firebase: zařízení má uid „me“, plány jsou v `firebase.plans`.
const firebase = vi.hoisted(() => ({
  plans: [] as LunchPlan[],
  savePlan: vi.fn(async () => {}),
  removePlan: vi.fn(async () => {}),
}))
vi.mock('./lib/lunchPlans.ts', () => ({
  watchUser: (onUser: (uid: string) => void) => {
    onUser('me')
    return () => {}
  },
  watchPlans: (_date: string, onPlans: (plans: LunchPlan[]) => void) => {
    onPlans(firebase.plans)
    return () => {}
  },
  savePlan: firebase.savePlan,
  removePlan: firebase.removePlan,
}))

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
  firebase.plans = []
  firebase.savePlan.mockClear()
})

const renderApp = () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(data))),
  )
  return render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )
}

const dukatCard = async () =>
  (await screen.findByRole('heading', { name: 'Restaurace Dukát' })).closest(
    'article',
  )!

test('u restaurace ukáže, kdo tam jde a v kolik', async () => {
  firebase.plans = [
    { uid: 'u2', name: 'Dana Nováková', restaurantId: 'dukat', time: '11:45' },
  ]
  renderApp()

  const card = await dukatCard()
  expect(within(card).getByText('Dana Nováková')).toBeTruthy()
  expect(within(card).getByText('DN')).toBeTruthy()
  expect(within(card).getByText(/11:45/)).toBeTruthy()
})

test('„Jdu sem“ → jméno a čas → Potvrdit uloží plán', async () => {
  renderApp()
  const card = await dukatCard()

  await userEvent.click(within(card).getByRole('button', { name: /Jdu sem/ }))
  const dialog = screen.getByRole('dialog', { name: 'Jdu na oběd' })
  await userEvent.type(within(dialog).getByLabelText('Tvoje jméno'), 'Petr')
  await userEvent.selectOptions(
    within(dialog).getByLabelText('V kolik'),
    '12:15',
  )
  await userEvent.click(
    within(dialog).getByRole('button', { name: 'Potvrdit' }),
  )

  expect(firebase.savePlan).toHaveBeenCalledWith(today, 'me', {
    name: 'Petr',
    restaurantId: 'dukat',
    time: '12:15',
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(localStorage.getItem('lunchName')).toBe('"Petr"')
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
