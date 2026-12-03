import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  /** id nadpisu okna (pro čtečky obrazovky) */
  labelledBy: string
  onClose: () => void
  children: ReactNode
  /** šířka okna */
  className?: string
}

/**
 * Společný základ oken („Jdu sem“, „Můj profil“): ztmavené pozadí přes celou
 * stránku, okno uprostřed, zavření přes Esc nebo klik vedle, zamčený scroll.
 */
export function Modal({
  labelledBy,
  onClose,
  children,
  className = 'max-w-sm',
}: Props) {
  // Esc zavře okno
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Stránka pod oknem se nedá posouvat; po zavření se vrátí původní stav.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  // Portal: okno se vykreslí přímo do <body>, ne do místa, odkud se otevřelo.
  // Karta se při hoveru posouvá (transform) a `position: fixed` by se pak
  // vztahovalo k ní, ne k oknu prohlížeče – okno by nebylo uprostřed a blikalo.
  return createPortal(
    <div
      className="fixed inset-0 z-50 grid cursor-default place-items-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        // React události bublají i z portalu do komponent nad ním (do karty) –
        // bez stopPropagation by klik vedle okno zavřel a karta ho hned otevřela
        e.stopPropagation()
        onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`wood rivets text-chalk max-h-[92vh] w-full overflow-y-auto rounded-xl p-6 shadow-[0_20px_40px_rgb(0_0_0/0.6)] ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
