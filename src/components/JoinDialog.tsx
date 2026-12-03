import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n/useI18n.ts'
import { defaultLunchTime, LUNCH_TIMES } from '../lib/lunch.ts'
import type { Profile } from '../lib/lunchPlans.ts'
import { Avatar } from './Avatar.tsx'
import { Modal } from './Modal.tsx'

interface Props {
  restaurantName: string
  /** Můj profil – předvyplní jméno a ukáže avatar. */
  profile: Profile | null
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

/** Okno „Jdu sem“: (můj avatar +) jméno + čas → Potvrdit. */
export function JoinDialog({
  restaurantName,
  profile,
  initialTime,
  alreadyGoing,
  movingFrom,
  onConfirm,
  onLeave,
  onClose,
}: Props) {
  const { t } = useI18n()
  // Jméno se ptáme jen poprvé – jakmile je v profilu, okno chce jen čas.
  const knownName = profile?.name.trim() || null
  const [name, setName] = useState('')
  // „lazy init“: aktuální čas se zjistí jen jednou, při otevření okna
  const [time, setTime] = useState(
    () => initialTime ?? defaultLunchTime(new Date()),
  )
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const titleId = useId()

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
    const finalName = knownName ?? name.trim()
    if (!finalName) return
    void run(() => onConfirm(time, finalName))
  }

  return (
    <Modal labelledBy={titleId} onClose={onClose}>
      <form onSubmit={submit}>
        <h2 id={titleId} className="font-chalk text-4xl leading-none font-bold">
          {t.joinTitle}
        </h2>
        <p className="text-brass mt-1 text-sm tracking-widest uppercase">
          {restaurantName}
        </p>

        {knownName ? (
          // známe tě → jen pro kontrolu, kdo jde
          <div className="bg-wood-dark/50 mt-5 flex items-center gap-3 rounded-lg p-2 pr-4">
            <Avatar id={profile?.avatar} className="h-10 w-10" ring="chalk" />
            <span className="text-chalk-dim text-sm">
              {t.goingAs} <b className="text-chalk">{knownName}</b>
            </span>
          </div>
        ) : (
          // poprvé → zeptat se na jméno (uloží se do profilu)
          <div className="mt-5 flex items-end gap-3">
            <Avatar id={profile?.avatar} className="h-12 w-12" ring="chalk" />
            <label className="block flex-1 text-sm">
              {t.yourName}
              <input
                className="field mt-1"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={30}
                required
                autoFocus
                autoComplete="given-name"
              />
            </label>
          </div>
        )}

        <label className="mt-3 block text-sm">
          {t.time}
          <select
            className="field mt-1"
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
          <button type="button" onClick={onClose} className="btn-ghost">
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={busy}
            autoFocus={!!knownName}
            className="btn-brass"
          >
            {t.confirm}
          </button>
        </div>
      </form>
    </Modal>
  )
}
