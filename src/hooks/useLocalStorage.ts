import { useEffect, useState } from 'react'

/**
 * Jako useState, ale hodnota přežije obnovení stránky (ukládá se do localStorage).
 * Ukázka vlastního hooku: skládá se z vestavěných useState + useEffect.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // Funkce v useState se zavolá jen při prvním vykreslení („lazy init“).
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
