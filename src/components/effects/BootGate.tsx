import type { ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks'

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
  /**
   * Fired once each time the overlay transitions from active to inactive,
   * however that happens (natural completion, key, click or skip). Boots that
   * are remembered and never start do not fire it.
   */
  onFinish?: () => void
}

/**
 * Keeps the app mounted and painted, then overlays a once-per-tab POST screen.
 * Completion or skip unmounts the overlay with no transition. The sequence is
 * driven by one clock derived from elapsed time, so StrictMode's double effect
 * setup resumes the same timeline instead of restarting it.
 */
export function BootGate({
  children,
  replayToken = 0,
  onFinish,
}: BootGateProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [plan] = useState(readBootPlan)
  const [active, setActive] = useState(plan.run)
  const [frame, setFrame] = useState<BootFrame>(INITIAL_BOOT_FRAME)

  const startedAt = useRef<number | null>(null)
  const lastFrame = useRef<BootFrame>(INITIAL_BOOT_FRAME)
  const lastReplayToken = useRef(replayToken)
  const onFinishRef = useRef(onFinish)
  const wasActive = useRef(active)

  // Keep the latest callback without making the transition effect re-run.
  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  // Fire exactly once on the true -> false edge, including skips and replays.
  useEffect(() => {
    if (wasActive.current && !active) {
      onFinishRef.current?.()
    }

    wasActive.current = active
  }, [active])

  const running = active && !reducedMotion

  const finish = useCallback(() => {
    if (plan.persist) {
      rememberBoot()
    }

    setActive(false)
  }, [plan.persist])

  useEffect(() => {
    if (!running) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      finish()
    }

    // The overlay covers the viewport, so a click is dispatched to it (or to
    // the skip button inside it). Consume that same gesture here: dismissing on
    // pointerdown instead would unmount the overlay before mouseup, letting the
    // trailing click land on whatever console control sits underneath.
    const onClick = (event: MouseEvent) => {
      const target = event.target

      if (!(target instanceof Element) || !target.closest('.boot-overlay')) {
        return
      }

      event.preventDefault()
      event.stopImmediatePropagation()
      finish()
    }

    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('click', onClick, true)

    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('click', onClick, true)
    }
  }, [finish, running])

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
