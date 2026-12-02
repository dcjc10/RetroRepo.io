import { useEffect, useEffectEvent } from 'react'

/**
 * Calls `handler` on Escape while `active`. The effect event keeps the latest
 * handler without re-binding the listener on every render.
 */
export function useEscapeKey(handler: () => void, active = true): void {
  const onEscape = useEffectEvent(() => handler())

  useEffect(() => {
    if (!active) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onEscape()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [active])
}
