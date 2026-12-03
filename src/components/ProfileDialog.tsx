import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n/useI18n.ts'
import { avatarIds, type AvatarGroup } from '../lib/avatarIds.ts'
import type { Profile } from '../lib/lunchPlans.ts'
import { Avatar } from './Avatar.tsx'
import { Modal } from './Modal.tsx'
import { SegmentedControl } from './SegmentedControl.tsx'

interface Props {
  profile: Profile | null
  onSave: (profile: Profile) => Promise<void>
  onClose: () => void
}

/** Okno „Můj profil“: jméno + výběr avataru ze 100 pánských / 100 dámských. */
export function ProfileDialog({ profile, onSave, onClose }: Props) {
  const { t } = useI18n()
  const [name, setName] = useState(profile?.name ?? '')
  const [avatar, setAvatar] = useState(profile?.avatar ?? null)
  const [group, setGroup] = useState<AvatarGroup>(
    profile?.avatar?.startsWith('f') ? 'f' : 'm',
  )
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const titleId = useId()

  async function submit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setBusy(true)
    setFailed(false)
    try {
      await onSave({ name: trimmed, avatar })
      onClose()
    } catch (error) {
      console.error(error)
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <Modal labelledBy={titleId} onClose={onClose} className="max-w-xl">
      <form onSubmit={submit}>
        <h2 id={titleId} className="font-chalk text-4xl leading-none font-bold">
          {t.profileTitle}
        </h2>

        <div className="mt-5 flex items-center gap-4">
          <Avatar id={avatar} className="h-20 w-20" ring="chalk" />
          <label className="block flex-1 text-sm">
            {t.yourName}
            <input
              className="field mt-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              required
              autoFocus={!profile}
              autoComplete="given-name"
            />
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-sm">{t.chooseAvatar}</span>
          <SegmentedControl
            label={t.chooseAvatar}
            value={group}
            onChange={setGroup}
            options={[
              { value: 'm', label: t.avatarsMale },
              { value: 'f', label: t.avatarsFemale },
            ]}
          />
        </div>

        <div
          role="radiogroup"
          aria-label={t.chooseAvatar}
          className="bg-wood-dark/50 mt-3 grid max-h-72 grid-cols-6 gap-2 overflow-y-auto rounded-lg p-3 sm:grid-cols-8"
        >
          {avatarIds(group).map((id) => {
            const selected = id === avatar
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={id}
                onClick={() => setAvatar(id)}
                className={`grid place-items-center rounded-full transition duration-150 hover:scale-110 ${
                  selected
                    ? 'ring-chalk scale-110 ring-2 ring-offset-2 ring-offset-transparent'
                    : ''
                }`}
              >
                <Avatar id={id} className="h-12 w-12" />
              </button>
            )
          })}
        </div>

        {failed && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {t.saveError}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            {t.cancel}
          </button>
          <button type="submit" disabled={busy} className="btn-brass">
            {t.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
