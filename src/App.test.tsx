import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { MenusFile } from './data/types'
import { todayIso } from './lib/dates'
import type { LunchPlan, Profile } from './lib/lunchPlans'

// Falešný Firebase: zařízení má uid „me“, plány jsou v `firebase.plans`,
// profil v `firebase.profile`.
const firebase = vi.hoisted(() => ({
  plans: [] as LunchPlan[],
  profile: null as Profile | null,
  savePlan: vi.fn(async () => {}),
  removePlan: vi.fn(async () => {}),
  saveProfile: vi.fn(async () => {}),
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
  watchProfile: (_uid: string, onProfile: (p: Profile | null) => void) => {
    onProfile(firebase.profile)
    return () => {}
  },
  savePlan: firebase.savePlan,
  removePlan: firebase.removePlan,
  saveProfile: firebase.saveProfile,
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
  firebase.profile = null
  firebase.savePlan.mockClear()
  firebase.saveProfile.mockClear()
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
    {
      uid: 'u2',
      name: 'Dana Nováková',
      restaurantId: 'dukat',
      time: '11:45',
      avatar: 'f03',
    },
  ]
  renderApp()

  const card = await dukatCard()
  // postavička s jmenovkou „Dana 11:45“, celé jméno v tooltipu
  const goers = within(card).getByRole('list', { name: 'Kdo sem dnes jde' })
  expect(within(goers).getByTitle('Dana Nováková · 11:45')).toBeTruthy()
  expect(within(goers).getByText('Dana')).toBeTruthy()
  expect(within(goers).getByText('11:45')).toBeTruthy()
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
    avatar: null,
  })
  // první zadané jméno se uloží i do profilu
  expect(firebase.saveProfile).toHaveBeenCalledWith('me', {
    name: 'Petr',
    avatar: null,
  })
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('se jménem v profilu se „Jdu sem“ ptá jen na čas', async () => {
  firebase.profile = { name: 'Dana', avatar: 'f07' }
  renderApp()
  const card = await dukatCard()

  await userEvent.click(within(card).getByRole('button', { name: /Jdu sem/ }))
  const dialog = screen.getByRole('dialog', { name: 'Jdu na oběd' })
  expect(within(dialog).queryByLabelText('Tvoje jméno')).toBeNull()
  expect(within(dialog).getByText('Dana')).toBeTruthy()

  await userEvent.selectOptions(
    within(dialog).getByLabelText('V kolik'),
    '11:30',
  )
  await userEvent.click(
    within(dialog).getByRole('button', { name: 'Potvrdit' }),
  )

  expect(firebase.savePlan).toHaveBeenCalledWith(today, 'me', {
    name: 'Dana',
    restaurantId: 'dukat',
    time: '11:30',
    avatar: 'f07',
  })
  // profil se nemění – jméno je stejné
  expect(firebase.saveProfile).not.toHaveBeenCalled()
})

test('profil: jméno + dámský avatar → Uložit', async () => {
  firebase.profile = { name: 'Dana', avatar: null }
  renderApp()

  await userEvent.click(
    await screen.findByRole('button', { name: 'Můj profil: Dana' }),
  )
  const dialog = screen.getByRole('dialog', { name: 'Můj profil' })
  const nameInput = within(dialog).getByLabelText('Tvoje jméno')
  await userEvent.clear(nameInput)
  await userEvent.type(nameInput, 'Dana N.')
  await userEvent.click(within(dialog).getByRole('radio', { name: 'Dámské' }))
  await userEvent.click(within(dialog).getByRole('radio', { name: 'f07' }))
  await userEvent.click(within(dialog).getByRole('button', { name: 'Uložit' }))

  expect(firebase.saveProfile).toHaveBeenCalledWith('me', {
    name: 'Dana N.',
    avatar: 'f07',
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  // hlavička ukáže nový profil hned, bez čekání na databázi
  expect(
    screen.getByRole('button', { name: 'Můj profil: Dana N.' }),
  ).toBeTruthy()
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
