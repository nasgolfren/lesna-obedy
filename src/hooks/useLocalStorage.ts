import { useEffect, useState } from 'react'

/**
 * Like useState, but the value survives a page reload (stored in localStorage).
 * An example of a custom hook: built from the built-in useState + useEffect.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // The function in useState is called only on the first render ("lazy init").
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? initialValue : (JSON.parse(stored) as T)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}
