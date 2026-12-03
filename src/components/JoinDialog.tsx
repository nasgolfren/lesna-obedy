import { useEffect, useId, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLocalStorage } from '../hooks/useLocalStorage.ts'
import { useI18n } from '../i18n/useI18n.ts'
import { defaultLunchTime, LUNCH_TIMES } from '../lib/lunch.ts'

interface Props {
  restaurantName: string
  /** Čas mého plánu; bez něj se předvybere nejbližší rozumný čas. */
  initialTime: string | undefined
  /** Už sem jdu → nabídnout „Nakonec nejdu“. */
  alreadyGoing: boolean
  /** Název podniku, kam už jdu jinam (plán se přesune sem). */
  movingFrom: string | undefined
  onConfirm: (time: string, name: string) => Promise<void>
  onLeave: () => Promise<void>
  onClose: () => void
}

/** Lehký modal „Jdu sem“: jméno (pamatuje si ho) + čas → Potvrdit. */
export function JoinDialog({
  restaurantName,
  initialTime,
  alreadyGoing,
  movingFrom,
  onConfirm,
  onLeave,
  onClose,
}: Props) {
  const { t } = useI18n()
  const [savedName, setSavedName] = useLocalStorage('lunchName', '')
  const [name, setName] = useState(savedName)
  // „lazy init“: aktuální čas se zjistí jen jednou, při otevření okna
  const [time, setTime] = useState(
    () => initialTime ?? defaultLunchTime(new Date()),
  )
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const titleId = useId()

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

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setFailed(false)
    try {
      await action()
      onClose()
    } catch (error) {
      console.error(error)
      setFailed(true)
      setBusy(false)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setSavedName(trimmed)
    void run(() => onConfirm(time, trimmed))
  }

  const field =
    'bg-wood-dark/70 border-brass/40 text-chalk focus:border-brass w-full rounded-md border px-3 py-2 outline-none'

  // Portal: okno se vykreslí přímo do <body>, ne do karty. Karta se při hoveru
  // posouvá (transform) a `position: fixed` by se pak vztahovalo k ní, ne k oknu
  // prohlížeče – okno by nebylo uprostřed, nepřekrylo ostatní karty a blikalo.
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
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="wood rivets text-chalk w-full max-w-sm rounded-xl p-6 shadow-[0_20px_40px_rgb(0_0_0/0.6)]"
      >
        <h2 id={titleId} className="font-chalk text-4xl leading-none font-bold">
          {t.joinTitle}
        </h2>
        <p className="text-brass mt-1 text-sm tracking-widest uppercase">
          {restaurantName}
        </p>

        <label className="mt-5 block text-sm">
          {t.yourName}
          <input
            className={`${field} mt-1`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            required
            autoFocus={!savedName}
            autoComplete="given-name"
          />
        </label>

        <label className="mt-3 block text-sm">
          {t.time}
          <select
            className={`${field} mt-1`}
            value={time}
            onChange={(e) => setTime(e.target.value)}
          >
            {LUNCH_TIMES.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>

        {movingFrom && (
          <p className="text-chalk-dim mt-3 text-sm">
            {t.moveNote(movingFrom)}
          </p>
        )}
        {failed && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {t.saveError}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {alreadyGoing && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(onLeave)}
              className="text-chalk-dim hover:text-chalk mr-auto text-sm underline-offset-4 hover:underline"
            >
              {t.notGoing}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-chalk-dim hover:text-chalk rounded-full px-4 py-2 text-sm"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={busy}
            autoFocus={!!savedName}
            className="bg-brass text-wood-dark rounded-full px-5 py-2 font-semibold transition hover:brightness-110 disabled:opacity-60"
          >
            {t.confirm}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
