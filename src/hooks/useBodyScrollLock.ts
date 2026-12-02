import { useEffect } from 'react'

let lockCount = 0
let previousOverflow = ''
let previousPaddingRight = ''

/**
 * Locks body scrolling while `active`. Counted, so nested locks (drawer over a
 * modal) release cleanly, and the scrollbar gutter is preserved to avoid a
 * horizontal jump when the lock engages.
 */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined') {
      return
    }

    const { body, documentElement } = document

    if (lockCount === 0) {
      previousOverflow = body.style.overflow
      previousPaddingRight = body.style.paddingRight

      const scrollbarWidth = window.innerWidth - documentElement.clientWidth
      body.style.overflow = 'hidden'

      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`
      }
    }

    lockCount += 1

    return () => {
      lockCount = Math.max(0, lockCount - 1)

      if (lockCount === 0) {
        body.style.overflow = previousOverflow
        body.style.paddingRight = previousPaddingRight
      }
    }
  }, [active])
}
