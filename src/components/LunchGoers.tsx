import { useI18n } from '../i18n/useI18n.ts'
import { groupByTime } from '../lib/lunch.ts'
import type { LunchPlan } from '../lib/lunchPlans.ts'
import { Avatar } from './Avatar.tsx'

interface Props {
  plans: LunchPlan[]
  myUid: string | undefined
}

/** More portraits don't fit – the rest becomes a "+N" tag. */
const MAX_SHOWN = 8
/** From how many people the portraits start to overlap. */
const CROWDED_FROM = 5

const firstName = (name: string) => name.trim().split(/\s+/)[0]

/**
 * People going to the restaurant: round portraits in brass frames "stand"
 * behind the board above the top of the frame, a name tag with the time is nailed to the frame.
 * Rendered inside <article> (position: relative) and sticks out above it.
 */
export function LunchGoers({ plans, myUid }: Props) {
  const { t } = useI18n()
  if (plans.length === 0) return null

  // by time, alphabetically for the same time
  const people = groupByTime(plans).flatMap(([, group]) => group)
  const shown = people.slice(0, MAX_SHOWN)
  const hidden = people.length - shown.length
  const crowded = people.length >= CROWDED_FROM

  return (
    <ul
      aria-label={t.goersLabel}
      // bottom edge 3 px below the inner edge of the frame → the name tag sits on the frame
      className="absolute bottom-[calc(100%-3px)] left-3 flex items-end sm:left-5"
    >
      {shown.map((person, i) => {
        const mine = person.uid === myUid
        return (
          <li
            key={person.uid}
            title={`${person.name} · ${person.time}`}
            // earlier time in front; hovering brings the portrait to the front
            style={{ zIndex: shown.length - i }}
            className={`goer relative flex flex-col items-center transition-transform duration-200 hover:z-20! motion-safe:hover:-translate-y-1 ${
              i === 0 ? '' : crowded ? '-ml-3' : 'ml-1.5'
            }`}
          >
            <Avatar
              id={person.avatar}
              className="h-12 w-12"
              ring={mine ? 'chalk' : 'brass'}
            />
            <span
              className={`text-wood-dark -mt-2 flex items-baseline gap-1 rounded-sm px-1.5 font-sans text-[10px] leading-4 whitespace-nowrap shadow-[0_1px_3px_rgb(0_0_0/0.7)] ${
                mine ? 'bg-chalk' : 'bg-brass'
              }`}
            >
              <span className="max-w-[4.5rem] truncate font-bold">
                {firstName(person.name)}
              </span>
              <span className="tabular-nums opacity-75">{person.time}</span>
            </span>
          </li>
        )
      })}
      {hidden > 0 && (
        <li className="goer bg-wood-dark text-brass border-brass/60 mb-0.5 -ml-2 rounded-full border px-1.5 font-sans text-[10px] leading-4 font-bold">
          +{hidden}
        </li>
      )}
    </ul>
  )
}
