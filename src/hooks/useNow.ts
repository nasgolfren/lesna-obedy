import { useEffect, useState } from 'react'

/**
 * The current time, refreshing itself (every minute by default).
 * A component using it re-renders regularly – e.g. "před 12 min" (12 min ago).
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id) // cleanup: clear the interval on unmount
  }, [intervalMs])

  return now
}
