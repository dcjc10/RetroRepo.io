import { useCallback, useState } from 'react'

function readVisited(key: string): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return window.sessionStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

/**
 * Session-scoped "already seen" flag, used by the boot sequence so a returning
 * visitor is not shown the intro twice in one tab. The key is expected to be
 * stable for the lifetime of the consuming component.
 */
export function useVisitedSession(key: string): [boolean, () => void] {
  const [visited, setVisited] = useState(() => readVisited(key))

  const markVisited = useCallback(() => {
    try {
      window.sessionStorage.setItem(key, 'true')
    } catch {
      // Private-mode storage failures must not block the experience.
    }

    setVisited(true)
  }, [key])

  return [visited, markVisited]
}
