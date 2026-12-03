import { useAvatarUri } from '../hooks/useAvatarUri.ts'

interface Props {
  /** ID avataru („m07“); null = výchozí ikonka uživatele */
  id: string | null | undefined
  /** velikost (h-/w-) */
  className?: string
  /** chalk = můj (křídový rámeček), jinak mosazný */
  ring?: 'brass' | 'chalk'
}

/** Výchozí „user“ ikonka, dokud si člověk nevybere avatar. */
function DefaultUser() {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden
      className="text-wood-light h-full w-full"
    >
      {/* hlava + ramena, opticky vycentrované v kolečku */}
      <circle cx="20" cy="14" r="7" fill="currentColor" />
      <path d="M8 34c0-7.5 5.4-12 12-12s12 4.5 12 12z" fill="currentColor" />
    </svg>
  )
}

/** Kulatý portrét v mosazném (nebo křídovém) rámečku – jako medailonek. */
export function Avatar({ id, className = 'h-10 w-10', ring = 'brass' }: Props) {
  const uri = useAvatarUri(id)
  return (
    <span
      className={`medal ${ring === 'chalk' ? 'medal-chalk' : ''} inline-block shrink-0 ${className}`}
    >
      <span className="bg-paper block h-full w-full overflow-hidden rounded-full">
        {uri ? (
          <img src={uri} alt="" draggable={false} className="h-full w-full" />
        ) : (
          <DefaultUser />
        )}
      </span>
    </span>
  )
}
