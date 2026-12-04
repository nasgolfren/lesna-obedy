import { useId } from 'react'
import type { Lang } from '../i18n/translations.ts'

/**
 * Flags as SVG – Windows doesn't render flag emoji (🇨🇿), it only shows the letters "CZ".
 */
export function Flag({ lang }: { lang: Lang }) {
  const id = useId() // unique id for clipPath, in case the flag appears on the page more than once
  const className =
    'h-3.5 w-5 shrink-0 rounded-[2px] shadow ring-1 ring-black/30'

  if (lang === 'cs') {
    return (
      <svg viewBox="0 0 6 4" aria-hidden className={className}>
        <rect width="6" height="2" fill="#fff" />
        <rect y="2" width="6" height="2" fill="#d7141a" />
        <path d="M0 0l3 2-3 2z" fill="#11457e" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 60 30" aria-hidden className={className}>
      <clipPath id={`${id}-s`}>
        <path d="M0 0v30h60V0z" />
      </clipPath>
      <clipPath id={`${id}-t`}>
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <g clipPath={`url(#${id}-s)`}>
        <path d="M0 0v30h60V0z" fill="#012169" />
        <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" />
        <path
          d="M0 0l60 30m0-30L0 30"
          clipPath={`url(#${id}-t)`}
          stroke="#c8102e"
          strokeWidth="4"
        />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
      </g>
    </svg>
  )
}
