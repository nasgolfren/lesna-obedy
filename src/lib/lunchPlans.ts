/**
 * Shared "who's going where for lunch" plans – Firebase (anonymous sign-in + Firestore).
 *
 * The Firebase config isn't secret: it ships in every web app that uses
 * Firebase. Who may write what is enforced by the database rules (firestore.rules).
 *
 * Data: plans/{YYYY-MM-DD}/people/{uid} → { name, restaurantId, time, avatar, updatedAt }
 * Each device (uid) has at most one plan per day.
 */
import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

const app = initializeApp({
  apiKey: 'AIzaSyBBgwr4obL7bFuCyYCJouH8_stUwt2kdz0',
  authDomain: 'lesna-obedy.firebaseapp.com',
  projectId: 'lesna-obedy',
  storageBucket: 'lesna-obedy.firebasestorage.app',
  messagingSenderId: '753838249835',
  appId: '1:753838249835:web:af507bbb5115cfadaade2e',
})
const auth = getAuth(app)
const db = getFirestore(app)

export interface LunchPlan {
  uid: string
  name: string
  restaurantId: string
  /** „11:45“ */
  time: string
  /** Avatar ID ("m07"), or null = default icon */
  avatar: string | null
}

/** Device profile: profiles/{uid} → { name, avatar, updatedAt } */
export interface Profile {
  name: string
  avatar: string | null
}

type Unsubscribe = () => void
type OnError = (error: unknown) => void

/** Calls `onUser` with the device uid; signs in anonymously if not signed in yet. */
export function watchUser(
  onUser: (uid: string) => void,
  onError: OnError,
): Unsubscribe {
  return onAuthStateChanged(
    auth,
    (user) => {
      if (user) onUser(user.uid)
      else signInAnonymously(auth).catch(onError)
    },
    onError,
  )
}

/** Live subscription to the day's plans – calls `onPlans` on every database change. */
export function watchPlans(
  date: string,
  onPlans: (plans: LunchPlan[]) => void,
  onError: OnError,
): Unsubscribe {
  return onSnapshot(
    collection(db, 'plans', date, 'people'),
    (snapshot) =>
      onPlans(
        snapshot.docs.map((d) => {
          const data = d.data()
          return {
            uid: d.id,
            name: String(data.name),
            restaurantId: String(data.restaurantId),
            time: String(data.time),
            avatar: typeof data.avatar === 'string' ? data.avatar : null,
          }
        }),
      ),
    onError,
  )
}

export function savePlan(
  date: string,
  uid: string,
  plan: Omit<LunchPlan, 'uid'>,
): Promise<void> {
  return setDoc(doc(db, 'plans', date, 'people', uid), {
    ...plan,
    updatedAt: serverTimestamp(),
  })
}

export function removePlan(date: string, uid: string): Promise<void> {
  return deleteDoc(doc(db, 'plans', date, 'people', uid))
}

/** Live subscription to my own profile (null = none yet). */
export function watchProfile(
  uid: string,
  onProfile: (profile: Profile | null) => void,
  onError: OnError,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'profiles', uid),
    (snapshot) => {
      const data = snapshot.data()
      onProfile(
        data
          ? {
              name: String(data.name),
              avatar: typeof data.avatar === 'string' ? data.avatar : null,
            }
          : null,
      )
    },
    onError,
  )
}

export function saveProfile(uid: string, profile: Profile): Promise<void> {
  return setDoc(doc(db, 'profiles', uid), {
    ...profile,
    updatedAt: serverTimestamp(),
  })
}
