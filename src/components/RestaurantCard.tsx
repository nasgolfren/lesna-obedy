import type { Restaurant, RestaurantMenu } from '../data/types.ts'
import { formatDay } from '../lib/dates.ts'
import { DayMenu } from './DayMenu.tsx'
import type { View } from './ViewToggle.tsx'

interface Props {
  restaurant: Restaurant
  menu: RestaurantMenu | undefined
  view: View
  today: string
}

/**
 * Navigace pěšky do podniku. Bez `origin` použijí Google Mapy
 * aktuální polohu uživatele (na mobilu se otevře rovnou aplikace).
 */
function walkingRouteUrl(address: string): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${address}, Brno`,
    travelmode: 'walking',
  })
  return `https://www.google.com/maps/dir/?${params}`
}

/** Křídová tabule v dřevěném rámu s menu jednoho podniku. */
export function RestaurantCard({ restaurant, menu, view, today }: Props) {
  const weekDays = (menu?.days ?? []).filter((d) => d.sections.length > 0)

  return (
    <article className="chalkboard border-wood hover:border-wood-light text-chalk rounded-xl border-[10px] p-5 sm:p-6">
      <header className="border-chalk/20 mb-4 border-b pb-3">
        <h3 className="chalk-title font-chalk text-4xl leading-none font-bold">
          {restaurant.name}
        </h3>
        <p className="text-chalk-dim mt-2 flex flex-wrap justify-between gap-x-3 text-sm">
          <a
            className="chip group/link"
            href={walkingRouteUrl(restaurant.address)}
            target="_blank"
            rel="noreferrer"
            title="Trasa pěšky z místa, kde právě jsi"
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
            web
            <span
              aria-hidden
              className="inline-block transition-transform duration-200 motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-hover/link:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
        </p>
      </header>

      {menu?.error ? (
        <p className="text-chalk-dim">
          Menu se nepodařilo načíst – mrkni přímo na web podniku.
        </p>
      ) : view === 'today' ? (
        <DayMenu day={menu?.days.find((d) => d.date === today)} />
      ) : weekDays.length === 0 ? (
        <DayMenu day={undefined} />
      ) : (
        <div className="space-y-6">
          {weekDays.map((day) => (
            <div key={day.date}>
              {/* oddíl dne jako na jídelním lístku: ── STŘEDA 2. 12. ── */}
              <h4
                className={`mb-3 flex items-center gap-3 font-serif text-sm font-bold tracking-[0.18em] uppercase ${
                  day.date === today ? 'text-brass' : 'text-chalk'
                }`}
              >
                <span aria-hidden className="h-px flex-1 bg-current/40" />
                {formatDay(day.date)}
                {day.date === today && (
                  <span className="bg-brass text-wood-dark rounded-full px-2 py-0.5 text-[0.65rem] tracking-widest">
                    dnes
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
