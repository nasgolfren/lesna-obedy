import type { LunchPlan } from './lunchPlans.ts'

/** Časy, na které se dá na oběd „přihlásit“: 11:00–13:30 po čtvrthodinách. */
export const LUNCH_TIMES = Array.from({ length: 11 }, (_, i) => {
  const minutes = 11 * 60 + i * 15
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
})

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/**
 * Předvybraný čas: nejbližší čtvrthodina aspoň 10 min od teď,
 * ale nejdřív 11:30 a nejpozději poslední nabízený čas.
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

/** „Dana Nováková“ → „DN“, „petr“ → „P“ */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

/** Plány seskupené podle času, seřazené od nejdřívějšího (a jména abecedně). */
export function groupByTime(plans: LunchPlan[]): [string, LunchPlan[]][] {
  const groups = new Map<string, LunchPlan[]>()
  for (const plan of [...plans].sort((a, b) =>
    a.name.localeCompare(b.name, 'cs'),
  )) {
    groups.set(plan.time, [...(groups.get(plan.time) ?? []), plan])
  }
  return [...groups].sort(([a], [b]) => toMinutes(a) - toMinutes(b))
}
