import { expect, test } from 'vitest'
import {
  defaultLunchTime,
  groupByTime,
  initials,
  LUNCH_TIMES,
} from './lunch.ts'

const at = (h: number, m: number) => new Date(2026, 11, 3, h, m)

test('nabízené časy 11:00–13:30 po čtvrthodinách', () => {
  expect(LUNCH_TIMES[0]).toBe('11:00')
  expect(LUNCH_TIMES.at(-1)).toBe('13:30')
  expect(LUNCH_TIMES).toHaveLength(11)
})

test('předvybraný čas: nejdřív 11:30, jinak nejbližší čtvrthodina za 10+ min', () => {
  expect(defaultLunchTime(at(8, 0))).toBe('11:30')
  expect(defaultLunchTime(at(11, 40))).toBe('12:00')
  expect(defaultLunchTime(at(12, 5))).toBe('12:15')
  expect(defaultLunchTime(at(15, 0))).toBe('13:30')
})

test('iniciály', () => {
  expect(initials('Dana Nováková')).toBe('DN')
  expect(initials('  petr ')).toBe('P')
  expect(initials('Jan Amos Komenský')).toBe('JA')
})

test('seskupení podle času, jména abecedně', () => {
  const plan = (name: string, time: string) => ({
    uid: name,
    name,
    restaurantId: 'dukat',
    time,
  })
  const groups = groupByTime([
    plan('Petr', '12:15'),
    plan('Dana', '11:45'),
    plan('Adam', '12:15'),
  ])
  expect(
    groups.map(([time, people]) => [time, people.map((p) => p.name)]),
  ).toEqual([
    ['11:45', ['Dana']],
    ['12:15', ['Adam', 'Petr']],
  ])
})
