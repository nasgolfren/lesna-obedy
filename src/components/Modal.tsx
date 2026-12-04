import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  /** id of the dialog heading (for screen readers) */
  labelledBy: string
  onClose: () => void
  children: ReactNode
  /** dialog width */
  className?: string
}

/**
 * Shared base for dialogs ("Jdu sem", "Můj profil"): a dimmed backdrop over the whole
 * page, centred dialog, closing via Esc or an outside click, locked scrolling.
 */
export function Modal({
  labelledBy,
  onClose,
  children,
  className = 'max-w-sm',
}: Props) {
  // Esc closes the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // The page under the dialog can't scroll; the original state is restored on close.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  // Portal: the dialog renders straight into <body>, not where it was opened from.
  // The card moves on hover (transform), and `position: fixed` would then be
  // relative to it, not the viewport – the dialog wouldn't be centred and would flicker.
  return createPortal(
    <div
      className="fixed inset-0 z-50 grid cursor-default place-items-center bg-black/60 p-3 backdrop-blur-[2px]"
      onClick={(e) => {
        // React events bubble from the portal to the components above it (the card) –
        // without stopPropagation an outside click would close the dialog and the card would reopen it
        e.stopPropagation()
        onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`wood rivets text-chalk max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-xl p-5 shadow-[0_20px_40px_rgb(0_0_0/0.6)] sm:p-6 ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
