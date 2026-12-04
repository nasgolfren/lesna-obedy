import { BrassRule, Emblem } from './components/HeaderDecor.tsx'
import { LanguageToggle } from './components/LanguageToggle.tsx'
import { ProfileButton } from './components/ProfileButton.tsx'
import { RestaurantCard } from './components/RestaurantCard.tsx'
import { ViewToggle, type View } from './components/ViewToggle.tsx'
import { restaurants } from './data/restaurants.ts'
import { useLocalStorage } from './hooks/useLocalStorage.ts'
import { useLunchPlans } from './hooks/useLunchPlans.ts'
import { useMenus } from './hooks/useMenus.ts'
import { useNow } from './hooks/useNow.ts'
import { minutesSince } from './i18n/translations.ts'
import { useI18n } from './i18n/useI18n.ts'
import { todayIso } from './lib/dates.ts'

function App() {
  const menus = useMenus()
  const [view, setView] = useLocalStorage<View>('view', 'today')
  const now = useNow()
  const today = todayIso(now)
  const { t } = useI18n()
  // one live "who's going where" subscription for the whole page
  const lunch = useLunchPlans(today)

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10">
        <div className="wood rivets">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-4">
              <Emblem className="hidden h-16 w-16 shrink-0 sm:block" />
              <div>
                <h1 className="font-chalk text-chalk text-5xl leading-none font-bold drop-shadow">
                  {t.title}
                </h1>
                <p className="text-brass mt-1 text-sm tracking-widest uppercase">
                  {t.lunchMenu} · {t.formatDay(today)}
                </p>
                {menus.status === 'ready' && (
                  <p className="text-chalk-dim mt-1 text-xs">
                    <span aria-hidden>🕒 </span>
                    {t.updated} {t.formatFetchedAt(menus.data.fetchedAt)}{' '}
                    <span className="text-chalk">
                      ({t.formatAgo(minutesSince(menus.data.fetchedAt, now))})
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ViewToggle value={view} onChange={setView} />
              <LanguageToggle />
              <ProfileButton lunch={lunch} />
            </div>
          </div>
        </div>
        <BrassRule />
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {menus.status === 'loading' && (
          <p className="font-chalk text-chalk text-center text-3xl">
            {t.loading}
          </p>
        )}

        {menus.status === 'error' && (
          <p className="text-chalk text-center">
            {t.loadError} ({menus.error}). {t.devHint}{' '}
            <code>npm run menus</code>?
          </p>
        )}

        {menus.status === 'ready' && (
          // pt + larger row gap = room for the figures above the card frames
          <div className="grid gap-x-8 gap-y-20 pt-12 lg:grid-cols-2">
            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                menu={menus.data.restaurants.find(
                  (m) => m.id === restaurant.id,
                )}
                view={view}
                today={today}
                lunch={lunch}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
