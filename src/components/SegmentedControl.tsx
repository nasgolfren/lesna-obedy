import type { ReactNode } from 'react'

export interface SegmentOption<T extends string> {
  value: T
  label: ReactNode
  /** Accessible name when `label` isn't plain text (e.g. a flag). */
  ariaLabel?: string
}

interface Props<T extends string> {
  label: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** Brass "tablet" switch – shared by the view toggle and the language toggle. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="border-brass/70 bg-wood-dark/60 inline-flex rounded-full border-2 p-1 shadow-inner"
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.ariaLabel}
            title={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 motion-safe:active:scale-95 ${
              active
                ? 'bg-brass text-wood-dark shadow'
                : 'text-chalk/80 hover:bg-chalk/10 hover:text-chalk'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
