import { useState } from 'react'
import type { LunchPlans } from '../hooks/useLunchPlans.ts'
import { useI18n } from '../i18n/useI18n.ts'
import { Avatar } from './Avatar.tsx'
import { ProfileDialog } from './ProfileDialog.tsx'

/** Tlačítko v hlavičce s mým avatarem → okno „Můj profil“. */
export function ProfileButton({ lunch }: { lunch: LunchPlans }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  if (lunch.status !== 'ready') return null

  const label = lunch.profile
    ? `${t.profileTitle}: ${lunch.profile.name}`
    : t.profileTitle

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
          onSave={lunch.updateProfile}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
