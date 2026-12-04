import { useState, type MouseEvent } from 'react'
import { restaurants } from '../data/restaurants.ts'
import type { Restaurant, RestaurantMenu } from '../data/types.ts'
import type { LunchPlans } from '../hooks/useLunchPlans.ts'
import { useI18n } from '../i18n/useI18n.ts'
import { DayMenu } from './DayMenu.tsx'
import { JoinDialog } from './JoinDialog.tsx'
import { LunchGoers } from './LunchGoers.tsx'
import type { View } from './ViewToggle.tsx'

interface Props {
  restaurant: Restaurant
  menu: RestaurantMenu | undefined
  view: View
  today: string
  lunch: LunchPlans
}

/**
 * Walking directions to the restaurant. Without `origin`, Google Maps uses
 * the user's current location (on mobile it opens the app directly).
 */
function walkingRouteUrl(address: string, lang: string): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${address}, Brno`,
    travelmode: 'walking',
    hl: lang,
  })
  return `https://www.google.com/maps/dir/?${params}`
}

/** Chalkboard in a wooden frame with one restaurant's menu. */
export function RestaurantCard({
  restaurant,
  menu,
  view,
  today,
  lunch,
}: Props) {
  const weekDays = (menu?.days ?? []).filter((d) => d.sections.length > 0)
  const { lang, t } = useI18n()
  const [dialogOpen, setDialogOpen] = useState(false)

  const { myPlan } = lunch
  const goingHere = myPlan?.restaurantId === restaurant.id
  const goers = lunch.plans.filter((p) => p.restaurantId === restaurant.id)
  const movingFrom =
    myPlan && !goingHere
      ? restaurants.find((r) => r.id === myPlan.restaurantId)?.name
      : undefined

  const canJoin = lunch.status === 'ready'

  /** Clicking anywhere on the card = "Jdu sem" (except links, buttons, the figures and text selection). */
  function handleCardClick(e: MouseEvent<HTMLElement>) {
    if (!canJoin) return
    // links, buttons and the figures above the card have their own behaviour
    if ((e.target as HTMLElement).closest('a, button, .goers')) return
    if (window.getSelection()?.toString()) return
    setDialogOpen(true)
  }

  return (
    <article
      onClick={handleCardClick}
      // relative: anchor for the figures above the frame; isolate: their z-index
      // stays inside the card (they don't cover the sticky page header)
      className={`chalkboard border-wood text-chalk relative isolate min-w-0 rounded-xl border-[10px] p-5 sm:p-6 ${
        canJoin ? 'cursor-pointer' : ''
      }`}
    >
      <LunchGoers plans={goers} myUid={myPlan?.uid} />

      <header className="border-chalk/20 mb-4 border-b pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="chalk-title font-chalk text-4xl leading-none font-bold">
            {restaurant.name}
          </h3>
          {canJoin && (
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              aria-pressed={goingHere}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
                goingHere
                  ? 'bg-brass border-brass text-wood-dark hover:brightness-110'
                  : 'border-brass/60 text-brass hover:bg-brass hover:text-wood-dark'
              }`}
            >
              {goingHere ? `✓ ${t.goHere}` : `🍽 ${t.goHere}`}
            </button>
          )}
        </div>
        <p className="text-chalk-dim mt-2 flex flex-wrap justify-between gap-x-3 text-sm">
          <a
            className="chip group/link"
            href={walkingRouteUrl(restaurant.address, lang)}
            target="_blank"
            rel="noreferrer"
            title={t.directionsTitle}
          >
            <span
              aria-hidden
              className="inline-block transition-transform duration-200 motion-safe:group-hover/link:-translate-y-0.5"
            >
              📍
            </span>
            {restaurant.address}
          </a>
          <a
            className="chip group/link"
            href={restaurant.menuUrl}
            target="_blank"
            rel="noreferrer"
          >
            {t.web}
            <span
              aria-hidden
              className="inline-block transition-transform duration-200 motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-hover/link:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
        </p>
      </header>

      {dialogOpen && (
        <JoinDialog
          restaurantName={restaurant.name}
          profile={lunch.profile}
          initialTime={goingHere ? myPlan.time : undefined}
          alreadyGoing={goingHere}
          movingFrom={movingFrom}
          onConfirm={(time, name) => lunch.join(restaurant.id, time, name)}
          onLeave={lunch.leave}
          onClose={() => setDialogOpen(false)}
        />
      )}

      {menu?.error ? (
        <p className="text-chalk-dim">{t.restaurantError}</p>
      ) : view === 'today' ? (
        <DayMenu day={menu?.days.find((d) => d.date === today)} />
      ) : weekDays.length === 0 ? (
        <DayMenu day={undefined} />
      ) : (
        <div className="space-y-6">
          {weekDays.map((day) => (
            <div key={day.date}>
              {/* day divider like on a printed menu: ── STŘEDA 2. 12. ── */}
              <h4
                className={`mb-3 flex items-center gap-3 font-serif text-sm font-bold tracking-[0.18em] uppercase ${
                  day.date === today ? 'text-brass' : 'text-chalk'
                }`}
              >
                <span aria-hidden className="h-px flex-1 bg-current/40" />
                {t.formatDay(day.date)}
                {day.date === today && (
                  <span className="bg-brass text-wood-dark rounded-full px-2 py-0.5 text-[0.65rem] tracking-widest">
                    {t.todayBadge}
                  </span>
                )}
                <span aria-hidden className="h-px flex-1 bg-current/40" />
              </h4>
              <DayMenu day={day} />
            </div>
          ))}
        </div>
      )}
    </article>
  )
}
