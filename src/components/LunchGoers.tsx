import { useEffect, useRef, useState } from 'react'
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
  // tapped figure (touch screens have no hover) – its tooltip stays open
  const [openUid, setOpenUid] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // tap anywhere outside the figures closes the tooltip
  useEffect(() => {
    if (!openUid) return
    const close = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setOpenUid(null)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [openUid])

  if (plans.length === 0) return null

  // by time, alphabetically for the same time
  const people = groupByTime(plans).flatMap(([, group]) => group)
  const shown = people.slice(0, MAX_SHOWN)
  const hidden = people.length - shown.length
  const crowded = people.length >= CROWDED_FROM

  return (
    <ul
      ref={listRef}
      aria-label={t.goersLabel}
      // bottom edge 3 px below the inner edge of the frame → the name tag sits on the frame
      // goers: the card ignores hover and clicks on the figures (see index.css)
      className="goers absolute bottom-[calc(100%-3px)] left-3 flex cursor-default items-end sm:left-5"
    >
      {shown.map((person, i) => {
        const mine = person.uid === myUid
        const open = person.uid === openUid
        const tooltipId = `goer-${person.uid}`
        return (
          <li
            key={person.uid}
            // earlier time in front; hovering/tapping brings the portrait to the front
            style={{ zIndex: open ? 30 : shown.length - i }}
            className={`goer group relative transition-transform duration-200 hover:z-20! motion-safe:hover:-translate-y-1 ${
              i === 0 ? '' : crowded ? '-ml-3' : 'ml-1.5'
            } ${open ? 'motion-safe:-translate-y-1' : ''}`}
          >
            {/* own tooltip instead of `title`, which the browser shows only after a delay;
                the first figure's tooltip is left-aligned so it doesn't overflow the screen edge */}
            <span
              id={tooltipId}
              role="tooltip"
              className={`bg-wood-dark text-chalk border-brass/50 pointer-events-none absolute bottom-full mb-1 rounded border px-2 py-0.5 font-sans text-xs whitespace-nowrap shadow-[0_2px_6px_rgb(0_0_0/0.6)] group-hover:opacity-100 ${
                i === 0 ? 'left-0' : 'left-1/2 -translate-x-1/2'
              } ${open ? 'opacity-100' : 'opacity-0'}`}
            >
              {person.name} · {person.time}
            </span>
            <button
              type="button"
              aria-describedby={tooltipId}
              aria-expanded={open}
              onClick={() => setOpenUid(open ? null : person.uid)}
              className="flex cursor-default flex-col items-center"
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
            </button>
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
