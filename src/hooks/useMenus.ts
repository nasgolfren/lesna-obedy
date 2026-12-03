import { useEffect, useState } from 'react'
import type { MenusFile } from '../data/types.ts'

export type MenusState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; data: MenusFile }

/**
 * Načte public/menus.json (generuje ho `npm run menus`).
 *
 * useEffect se spustí po prvním vykreslení; cleanup funkce (return)
 * zruší rozběhnutý požadavek, když komponenta zmizí dřív, než doběhne.
 */
export function useMenus(): MenusState {
  const [state, setState] = useState<MenusState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${import.meta.env.BASE_URL}menus.json`, {
      signal: controller.signal,
      // menu se mění každých 15 min – vždy se zeptat serveru na čerstvou verzi
      cache: 'no-cache',
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<MenusFile>
      })
      .then((data) => setState({ status: 'ready', data }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', error: String(error) })
        }
      })

    return () => controller.abort()
  }, []) // prázdné pole závislostí = jen jednou po připojení komponenty

  return state
}
