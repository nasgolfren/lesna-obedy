/**
 * Sdílené plány „kdo jde kam na oběd“ – Firebase (anonymní přihlášení + Firestore).
 *
 * Konfigurace Firebase není tajná: je v každé webové aplikaci, která Firebase
 * používá. Co kdo smí zapisovat, hlídají pravidla databáze (firestore.rules).
 *
 * Data: plans/{YYYY-MM-DD}/people/{uid} → { name, restaurantId, time, updatedAt }
 * Každé zařízení (uid) má na den nejvýš jeden plán.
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
  /** ID avataru („m07“), nebo null = výchozí ikonka */
  avatar: string | null
}

/** Profil zařízení: profiles/{uid} → { name, avatar, updatedAt } */
export interface Profile {
  name: string
  avatar: string | null
}

type Unsubscribe = () => void
type OnError = (error: unknown) => void

/** Zavolá `onUser` s uid zařízení; když ještě není přihlášené, přihlásí ho anonymně. */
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

/** Živý odběr plánů na daný den – zavolá `onPlans` při každé změně v databázi. */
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

/** Živý odběr vlastního profilu (null = ještě žádný není). */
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
