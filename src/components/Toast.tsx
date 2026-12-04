import { createPortal } from 'react-dom'

export interface ToastMessage {
  kind: 'success' | 'error'
  text: string
}

/**
 * Short notice at the top of the screen (green = success, red = error).
 * Rendered into <body> above everything, dialogs included; click to dismiss.
 */
export function Toast({
  kind,
  text,
  onClose,
}: ToastMessage & { onClose: () => void }) {
  const success = kind === 'success'
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4">
      <button
        type="button"
        onClick={onClose}
        role={success ? 'status' : 'alert'}
        className={`toast pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-left font-semibold text-white shadow-lg shadow-black/40 ${
          success
            ? 'border-emerald-300/60 bg-emerald-700'
            : 'border-red-300/60 bg-red-700'
        }`}
      >
        <span
          aria-hidden
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20 text-sm"
        >
          {success ? '✓' : '✕'}
        </span>
        {text}
      </button>
    </div>,
    document.body,
  )
}
