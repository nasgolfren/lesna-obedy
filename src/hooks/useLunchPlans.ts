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

/** Za jak dlouho zkusit spadlý odběr z Firebase obnovit. */
const RETRY_MS = 5000

export interface LunchPlans {
  status: 'loading' | 'ready' | 'error'
  /** Všechny dnešní plány (všech podniků). */
  plans: LunchPlan[]
  /** Můj dnešní plán, pokud nějaký mám. */
  myPlan: LunchPlan | undefined
  /** Můj profil (jméno + avatar); null = ještě nevyplněný. */
  profile: Profile | null
  join: (restaurantId: string, time: string, name: string) => Promise<void>
  leave: () => Promise<void>
  updateProfile: (profile: Profile) => Promise<void>
}

/**
 * Kdo jde dnes kam na oběd + můj profil – živě z Firebase.
 *
 * Efekt 1 zjistí uid zařízení (anonymní přihlášení). Na uid navazují
 * efekt 2 (odběr plánů na daný den) a efekt 3 (odběr mého profilu).
 * Všechny vrací „unsubscribe“ jako cleanup, takže se odběry při změně
 * dne nebo odchodu ze stránky samy ukončí.
 */
export function useLunchPlans(date: string): LunchPlans {
  const [uid, setUid] = useState<string | null>(null)
  const [plans, setPlans] = useState<LunchPlan[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [status, setStatus] = useState<LunchPlans['status']>('loading')
  // Firebase po chybě odběr natrvalo ukončí (např. „permission denied“,
  // výpadek sítě). Zvýšení čísla v závislostech efektu ho založí znovu.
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

  // useCallback: funkce se nemění, dokud se nezmění to, s čím pracují
  const join = useCallback(
    async (restaurantId: string, time: string, name: string) => {
      if (!uid) throw new Error('Ještě nejsi přihlášený')
      const avatar = profile?.avatar ?? null
      const nameChanged = name !== profile?.name
      await Promise.all([
        savePlan(date, uid, { name, restaurantId, time, avatar }),
        // nové nebo změněné jméno se rovnou uloží i do profilu
        nameChanged && saveProfile(uid, { name, avatar }),
      ])
      // hned ukázat, nečekat na odezvu z databáze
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
        // dnešní plán ukazuje jméno a avatar – změna se projeví i u něj
        myPlan &&
          savePlan(date, uid, {
            restaurantId: myPlan.restaurantId,
            time: myPlan.time,
            ...next,
          }),
      ])
      // hned ukázat, nečekat na odezvu z databáze
      setProfile(next)
    },
    [uid, date, myPlan],
  )

  return { status, plans, myPlan, profile, join, leave, updateProfile }
}
