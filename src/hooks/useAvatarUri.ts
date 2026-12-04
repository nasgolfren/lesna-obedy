import { useEffect, useState } from 'react'

type AvatarsModule = typeof import('../lib/avatars.ts')

// Shared by all components: the module is downloaded only once.
let loaded: AvatarsModule | undefined
let loading: Promise<AvatarsModule> | undefined

/**
 * The avatar image, or null until the drawings load (then the default icon).
 *
 * The drawings are large, so they are loaded later via a dynamic `import()`
 * – the menu page shows immediately and avatars appear a moment later.
 */
export function useAvatarUri(id: string | null | undefined): string | null {
  const [, rerender] = useState(0)

  useEffect(() => {
    if (!id || loaded) return
    let active = true
    loading ??= import('../lib/avatars.ts')
    loading.then(
      (module) => {
        loaded = module
        if (active) rerender((n) => n + 1)
      },
      (error: unknown) => {
        // e.g. a network outage – keep the default icon, try again next time
        console.error('Avatary se nepodařilo načíst:', error)
        loading = undefined
      },
    )
    return () => {
      active = false // the component unmounted in the meantime – don't re-render
    }
  }, [id])

  return id && loaded ? loaded.avatarUri(id) : null
}
