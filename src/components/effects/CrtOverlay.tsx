import { useEffect, useRef, useState } from 'react'

import { useLocation } from 'react-router-dom'

import { usePrefersReducedMotion } from '@/hooks'

import '@/styles/crt.css'

/** Sweep travel time, kept just under the 320ms cap from the motion brief. */
const ROUTE_SWEEP_MS = 300
/** One frame of slack so the cleanup never clips the final keyframe. */
const ROUTE_SWEEP_CLEANUP_MS = ROUTE_SWEEP_MS + 20

/**
 * Decorative CRT atmosphere above page content and below modal UI. The band
 * and flicker are constant; the route sweep is re-keyed per pathname so its
 * animation restarts cleanly and is removed when it finishes.
 */
export function CrtOverlay() {
  const { pathname } = useLocation()
  const reducedMotion = usePrefersReducedMotion()

  const previousPathname = useRef(pathname)
  const sweepCounter = useRef(0)
  const [sweepId, setSweepId] = useState<number | null>(null)

  useEffect(() => {
    const changed = previousPathname.current !== pathname
    previousPathname.current = pathname

    if (reducedMotion) {
      const frame = window.requestAnimationFrame(() => setSweepId(null))

      return () => window.cancelAnimationFrame(frame)
    }

    if (!changed) {
      return
    }

    const id = ++sweepCounter.current
    const frame = window.requestAnimationFrame(() => setSweepId(id))
    const cleanup = window.setTimeout(() => {
      setSweepId((current) => (current === id ? null : current))
    }, ROUTE_SWEEP_CLEANUP_MS)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(cleanup)
    }
  }, [pathname, reducedMotion])

  if (reducedMotion) {
    return null
  }

  return (
    <div className="crt-overlay" aria-hidden="true">
      <div className="crt-scan-band" />

      {sweepId !== null ? (
        <div key={sweepId} className="crt-route-sweep">
          <span className="crt-route-sweep-flash" />
          <span className="crt-route-sweep-line" />
        </div>
      ) : null}
    </div>
  )
}
