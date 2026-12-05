import type { ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useEscapeKey, usePrefersReducedMotion } from '@/hooks'

import { BootOverlay } from './BootOverlay'
import {
  BOOT_TIMING,
  INITIAL_BOOT_FRAME,
  getBootFrame,
  isSameBootFrame,
  readBootPlan,
  rememberBoot,
  type BootFrame,
} from './bootScript'
import '@/styles/crt.css'

type BootGateProps = {
  children: ReactNode
  /**
   * Additive replay signal used by the `boot` console command. Bumping it
   * restarts the existing timeline without remounting the console; the boot
   * timing itself is untouched.
   */
  replayToken?: number
}

/**
 * Keeps the app mounted and painted, then overlays a once-per-tab POST screen.
 * Completion or skip unmounts the overlay with no transition. The sequence is
 * driven by one clock derived from elapsed time, so StrictMode's double effect
 * setup resumes the same timeline instead of restarting it.
 */
export function BootGate({ children, replayToken = 0 }: BootGateProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [plan] = useState(readBootPlan)
  const [active, setActive] = useState(plan.run)
  const [frame, setFrame] = useState<BootFrame>(INITIAL_BOOT_FRAME)

  const startedAt = useRef<number | null>(null)
  const lastFrame = useRef<BootFrame>(INITIAL_BOOT_FRAME)
  const lastReplayToken = useRef(replayToken)

  const running = active && !reducedMotion

  const finish = useCallback(() => {
    if (plan.persist) {
      rememberBoot()
    }

    setActive(false)
  }, [plan.persist])

  useEscapeKey(finish, running)

  useEffect(() => {
    if (replayToken === lastReplayToken.current) {
      return
    }

    lastReplayToken.current = replayToken
    startedAt.current = null
    lastFrame.current = INITIAL_BOOT_FRAME
    setFrame(INITIAL_BOOT_FRAME)
    setActive(true)
  }, [replayToken])

  useEffect(() => {
    if (!running) {
      return
    }

    const start = startedAt.current ?? performance.now()
    startedAt.current = start
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - start

      if (elapsed >= BOOT_TIMING.total) {
        finish()
        return
      }

      const next = getBootFrame(elapsed)

      if (!isSameBootFrame(lastFrame.current, next)) {
        lastFrame.current = next
        setFrame(next)
      }

      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(raf)
  }, [finish, running])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.boot = running ? 'running' : 'complete'

    return () => {
      delete root.dataset.boot
    }
  }, [running])

  return (
    <>
      {children}

      {running ? (
        <BootOverlay
          phase={frame.phase}
          logLines={frame.logLines}
          progressStep={frame.progressStep}
          onSkip={finish}
        />
      ) : null}
    </>
  )
}
