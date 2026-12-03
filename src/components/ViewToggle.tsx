export type View = 'today' | 'week'

const OPTIONS: { value: View; label: string }[] = [
  { value: 'today', label: 'Dnes' },
  { value: 'week', label: 'Celý týden' },
]

interface Props {
  value: View
  onChange: (view: View) => void
}

export function ViewToggle({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Zobrazení"
      className="border-brass/70 bg-wood-dark/60 inline-flex rounded-full border-2 p-1 shadow-inner"
    >
      {OPTIONS.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide transition-all duration-200 motion-safe:active:scale-95 ${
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
