import { BrassRule, Emblem } from './components/HeaderDecor.tsx'
import { RestaurantCard } from './components/RestaurantCard.tsx'
import { ViewToggle, type View } from './components/ViewToggle.tsx'
import { restaurants } from './data/restaurants.ts'
import { useLocalStorage } from './hooks/useLocalStorage.ts'
import { useMenus } from './hooks/useMenus.ts'
import { useNow } from './hooks/useNow.ts'
import { formatAgo, formatDay, formatFetchedAt, todayIso } from './lib/dates.ts'

function App() {
  const menus = useMenus()
  const [view, setView] = useLocalStorage<View>('view', 'today')
  const now = useNow()
  const today = todayIso(now)

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10">
        <div className="wood rivets">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-4">
              <Emblem className="hidden h-16 w-16 shrink-0 sm:block" />
              <div>
                <h1 className="font-chalk text-chalk text-5xl leading-none font-bold drop-shadow">
                  Lesná obědy
                </h1>
                <p className="text-brass mt-1 text-sm tracking-widest uppercase">
                  Polední menu · {formatDay(today)}
                </p>
                {menus.status === 'ready' && (
                  <p className="text-chalk-dim mt-1 text-xs">
                    <span aria-hidden>🕒 </span>
                    Aktualizováno {formatFetchedAt(menus.data.fetchedAt)}{' '}
                    <span className="text-chalk">
                      ({formatAgo(menus.data.fetchedAt, now)})
                    </span>
                  </p>
                )}
              </div>
            </div>
            <ViewToggle value={view} onChange={setView} />
          </div>
        </div>
        <BrassRule />
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {menus.status === 'loading' && (
          <p className="font-chalk text-chalk text-center text-3xl">
            Píšu křídou na tabuli…
          </p>
        )}

        {menus.status === 'error' && (
          <p className="text-chalk text-center">
            Menu se nepodařilo načíst ({menus.error}). Spustil jsi{' '}
            <code>npm run menus</code>?
          </p>
        )}

        {menus.status === 'ready' && (
          <div className="grid gap-8 lg:grid-cols-2">
            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                menu={menus.data.restaurants.find(
                  (m) => m.id === restaurant.id,
                )}
                view={view}
                today={today}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
