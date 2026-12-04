import { useLayoutEffect, useRef, useState } from 'react'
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
import { useScrolled } from './hooks/useScrolled.ts'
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

  // The header is `fixed` (not sticky) with a spacer below it: when it shrinks
  // on scroll, the page content doesn't move. The spacer keeps the full height.
  const headerRef = useRef<HTMLElement>(null)
  const compact = useScrolled()
  const [headerHeight, setHeaderHeight] = useState(0)
  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el || compact) return // measure only the full-size header
    const measure = () => setHeaderHeight(el.offsetHeight)
    measure()
    if (typeof ResizeObserver === 'undefined') return // old browsers, jsdom
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [compact])

  return (
    <div className="min-h-screen">
      <header
        ref={headerRef}
        data-compact={compact || undefined}
        className="site-header fixed inset-x-0 top-0 z-10"
      >
        <div className="wood rivets">
          {/* lg+: one row with the texts; md: one row, logo + title + controls;
              below md: two independent rows – logo | language, view toggle | profile.
              From md the row wrappers become `contents` and `order` lines the items up. */}
          <div className="header-bar mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center lg:gap-4 lg:py-4">
            <div className="flex items-center justify-between gap-3 md:contents">
              <div className="flex min-w-0 items-center gap-3 md:order-1 md:mr-auto lg:gap-4">
                <Emblem className="h-12 w-12 shrink-0 lg:h-16 lg:w-16" />
                {/* below md: smaller title that may wrap onto two lines on the narrowest phones */}
                <div className="min-w-0">
                  <h1 className="font-chalk text-chalk text-3xl leading-none font-bold drop-shadow md:text-4xl lg:text-5xl">
                    {t.title}
                  </h1>
                  <p className="text-brass mt-1 hidden text-sm tracking-widest uppercase lg:block">
                    {t.lunchMenu} · {t.formatDay(today)}
                  </p>
                  {menus.status === 'ready' && (
                    <p className="text-chalk-dim mt-1 hidden text-xs lg:block">
                      <span aria-hidden>🕒 </span>
                      {t.updated} {t.formatFetchedAt(menus.data.fetchedAt)}{' '}
                      <span className="text-chalk">
                        ({t.formatAgo(minutesSince(menus.data.fetchedAt, now))})
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="md:order-3">
                <LanguageToggle />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 md:contents">
              <div className="md:order-2">
                <ViewToggle value={view} onChange={setView} />
              </div>
              <div className="md:order-4">
                <ProfileButton lunch={lunch} />
              </div>
            </div>
          </div>
        </div>
        <BrassRule />
      </header>
      <div aria-hidden style={{ height: headerHeight }} />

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
