import { useI18n } from '../i18n/useI18n.ts'
import { groupByTime, initials } from '../lib/lunch.ts'
import type { LunchPlan } from '../lib/lunchPlans.ts'

interface Props {
  plans: LunchPlan[]
  myUid: string | undefined
}

/** Kdo jde do podniku: „11:45 (D) Dana (P) Petr · 12:15 (M) Míša“ */
export function LunchGoers({ plans, myUid }: Props) {
  const { t } = useI18n()
  if (plans.length === 0) return null

  return (
    <ul
      aria-label={t.goersLabel}
      className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      {groupByTime(plans).map(([time, people]) => (
        <li key={time} className="flex flex-wrap items-center gap-1.5">
          <span className="text-brass font-sans text-xs font-bold tabular-nums">
            🕒 {time}
          </span>
          {people.map((person) => (
            <span
              key={person.uid}
              className={`bg-chalk/10 flex items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-0.5 text-sm ${
                person.uid === myUid ? 'ring-brass ring-1' : ''
              }`}
            >
              {/* „panáček“ s iniciálami */}
              <span
                aria-hidden
                className="bg-brass text-wood-dark grid h-6 w-6 place-items-center rounded-full font-sans text-[0.65rem] font-bold"
              >
                {initials(person.name)}
              </span>
              {person.name}
            </span>
          ))}
        </li>
      ))}
    </ul>
  )
}
