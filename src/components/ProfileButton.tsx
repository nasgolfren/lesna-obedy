import { useEffect, useState } from 'react'
import type { LunchPlans } from '../hooks/useLunchPlans.ts'
import { useI18n } from '../i18n/useI18n.ts'
import type { Profile } from '../lib/lunchPlans.ts'
import { Avatar } from './Avatar.tsx'
import { ProfileDialog } from './ProfileDialog.tsx'
import { Toast, type ToastMessage } from './Toast.tsx'

/** How long a toast stays on screen. */
const TOAST_MS = 3500

/** Header button with my avatar → the "Můj profil" dialog. */
export function ProfileButton({ lunch }: { lunch: LunchPlans }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  // `id` makes every toast new, so the timer restarts even for the same text
  const [toast, setToast] = useState<(ToastMessage & { id: number }) | null>(
    null,
  )

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  if (lunch.status !== 'ready') return null

  const label = lunch.profile
    ? `${t.profileTitle}: ${lunch.profile.name}`
    : t.profileTitle

  async function save(profile: Profile) {
    try {
      await lunch.updateProfile(profile)
      setToast({ kind: 'success', text: t.profileSaved, id: Date.now() })
    } catch (error) {
      setToast({ kind: 'error', text: t.saveError, id: Date.now() })
      throw error // the dialog stays open so the user can try again
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={label}
        className="rounded-full transition duration-200 hover:scale-105 hover:brightness-110"
      >
        <Avatar id={lunch.profile?.avatar} className="h-11 w-11" />
      </button>
      {open && (
        <ProfileDialog
          profile={lunch.profile}
          onSave={save}
          onClose={() => setOpen(false)}
        />
      )}
      {toast && (
        <Toast
          key={toast.id}
          kind={toast.kind}
          text={toast.text}
          onClose={() => setToast(null)}
        />
      )}
    </>
  )
}
