import { useCallback, useEffect, useState } from 'react'
import {
  removePlan,
  savePlan,
  watchPlans,
  watchUser,
  type LunchPlan,
} from '../lib/lunchPlans.ts'

export interface LunchPlans {
  status: 'loading' | 'ready' | 'error'
  /** Všechny dnešní plány (všech podniků). */
  plans: LunchPlan[]
  /** Můj dnešní plán, pokud nějaký mám. */
  myPlan: LunchPlan | undefined
  join: (restaurantId: string, time: string, name: string) => Promise<void>
  leave: () => Promise<void>
}

/**
 * Kdo jde dnes kam na oběd – živě z Firebase.
 *
 * Dva efekty za sebou: první zjistí uid zařízení (anonymní přihlášení),
 * druhý se podle něj přihlásí k odběru plánů na daný den. Oba vrací
 * „unsubscribe“ jako cleanup, takže se odběr při změně dne nebo odchodu
 * ze stránky sám ukončí.
 */
export function useLunchPlans(date: string): LunchPlans {
  const [uid, setUid] = useState<string | null>(null)
  const [plans, setPlans] = useState<LunchPlan[]>([])
  const [status, setStatus] = useState<LunchPlans['status']>('loading')

  useEffect(() => {
    return watchUser(setUid, (error) => {
      console.error('Firebase auth:', error)
      setStatus('error')
    })
  }, [])

  useEffect(() => {
    if (!uid) return
    return watchPlans(
      date,
      (next) => {
        setPlans(next)
        setStatus('ready')
      },
      (error) => {
        console.error('Firebase plány:', error)
        setStatus('error')
      },
    )
  }, [uid, date])

  // useCallback: funkce se nemění, dokud se nezmění uid nebo den
  const join = useCallback(
    async (restaurantId: string, time: string, name: string) => {
      if (!uid) throw new Error('Ještě nejsi přihlášený')
      await savePlan(date, uid, { name, restaurantId, time })
    },
    [uid, date],
  )

  const leave = useCallback(async () => {
    if (uid) await removePlan(date, uid)
  }, [uid, date])

  return {
    status,
    plans,
    myPlan: plans.find((p) => p.uid === uid),
    join,
    leave,
  }
}
