import { useCallback, useEffect, useState } from 'react'
import {
  removePlan,
  savePlan,
  saveProfile,
  watchPlans,
  watchProfile,
  watchUser,
  type LunchPlan,
  type Profile,
} from '../lib/lunchPlans.ts'

/** How long to wait before restarting a failed Firebase subscription. */
const RETRY_MS = 5000

export interface LunchPlans {
  status: 'loading' | 'ready' | 'error'
  /** All of today's plans (for all restaurants). */
  plans: LunchPlan[]
  /** My plan for today, if I have one. */
  myPlan: LunchPlan | undefined
  /** My profile (name + avatar); null = not filled in yet. */
  profile: Profile | null
  join: (restaurantId: string, time: string, name: string) => Promise<void>
  leave: () => Promise<void>
  updateProfile: (profile: Profile) => Promise<void>
}

/**
 * Who's going where for lunch today + my profile – live from Firebase.
 *
 * Effect 1 gets the device uid (anonymous sign-in). Effects 2 (subscription
 * to the day's plans) and 3 (subscription to my profile) depend on the uid.
 * All of them return "unsubscribe" as cleanup, so the subscriptions end by
 * themselves when the day changes or the page is left.
 */
export function useLunchPlans(date: string): LunchPlans {
  const [uid, setUid] = useState<string | null>(null)
  const [plans, setPlans] = useState<LunchPlan[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [status, setStatus] = useState<LunchPlans['status']>('loading')
  // Firebase ends a subscription for good after an error (e.g. "permission denied",
  // a network outage). Bumping a number in the effect's deps recreates it.
  const [plansRetry, setPlansRetry] = useState(0)
  const [profileRetry, setProfileRetry] = useState(0)

  useEffect(
    () =>
      watchUser(setUid, (error) => {
        console.error('Firebase auth:', error)
        setStatus('error')
      }),
    [],
  )

  useEffect(() => {
    if (!uid) return
    let retry: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = watchPlans(
      date,
      (next) => {
        setPlans(next)
        setStatus('ready')
      },
      (error) => {
        console.error('Firebase plány:', error)
        setStatus('error')
        retry = setTimeout(() => setPlansRetry((n) => n + 1), RETRY_MS)
      },
    )
    return () => {
      unsubscribe()
      clearTimeout(retry)
    }
  }, [uid, date, plansRetry])

  useEffect(() => {
    if (!uid) return
    let retry: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = watchProfile(uid, setProfile, (error) => {
      console.error('Firebase profil:', error)
      retry = setTimeout(() => setProfileRetry((n) => n + 1), RETRY_MS)
    })
    return () => {
      unsubscribe()
      clearTimeout(retry)
    }
  }, [uid, profileRetry])

  const myPlan = plans.find((p) => p.uid === uid)

  // useCallback: the functions stay the same until what they use changes
  const join = useCallback(
    async (restaurantId: string, time: string, name: string) => {
      if (!uid) throw new Error('Ještě nejsi přihlášený')
      const avatar = profile?.avatar ?? null
      const nameChanged = name !== profile?.name
      await Promise.all([
        savePlan(date, uid, { name, restaurantId, time, avatar }),
        // a new or changed name is saved to the profile right away
        nameChanged && saveProfile(uid, { name, avatar }),
      ])
      // show it right away, don't wait for the database
      if (nameChanged) setProfile({ name, avatar })
    },
    [uid, date, profile],
  )

  const leave = useCallback(async () => {
    if (uid) await removePlan(date, uid)
  }, [uid, date])

  const updateProfile = useCallback(
    async (next: Profile) => {
      if (!uid) throw new Error('Ještě nejsi přihlášený')
      await Promise.all([
        saveProfile(uid, next),
        // today's plan shows the name and avatar – update it too
        myPlan &&
          savePlan(date, uid, {
            restaurantId: myPlan.restaurantId,
            time: myPlan.time,
            ...next,
          }),
      ])
      // show it right away, don't wait for the database
      setProfile(next)
    },
    [uid, date, myPlan],
  )

  return { status, plans, myPlan, profile, join, leave, updateProfile }
}
