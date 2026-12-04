import type { LunchPlan } from './lunchPlans.ts'

/** Times you can "sign up" for lunch: 11:00–13:30 in quarter-hour steps. */
export const LUNCH_TIMES = Array.from({ length: 11 }, (_, i) => {
  const minutes = 11 * 60 + i * 15
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
})

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/**
 * Preselected time: the nearest quarter hour at least 10 min from now,
 * but no earlier than 11:30 and no later than the last offered time.
 */
export function defaultLunchTime(now: Date): string {
  const earliest = Math.max(
    now.getHours() * 60 + now.getMinutes() + 10,
    toMinutes('11:30'),
  )
  return (
    LUNCH_TIMES.find((t) => toMinutes(t) >= earliest) ?? LUNCH_TIMES.at(-1)!
  )
}

/** Plans grouped by time, sorted from the earliest (and names alphabetically). */
export function groupByTime(plans: LunchPlan[]): [string, LunchPlan[]][] {
  const groups = new Map<string, LunchPlan[]>()
  for (const plan of [...plans].sort((a, b) =>
    a.name.localeCompare(b.name, 'cs'),
  )) {
    groups.set(plan.time, [...(groups.get(plan.time) ?? []), plan])
  }
  return [...groups].sort(([a], [b]) => toMinutes(a) - toMinutes(b))
}
