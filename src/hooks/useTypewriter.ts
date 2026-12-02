import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'

import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export type UseTypewriterOptions = {
  /** Full text. Each entry is one output line and may itself contain `\n`. */
  lines: readonly string[]
  /** Milliseconds per character. */
  speed?: number
  /** Milliseconds before the first character appears. */
  startDelay?: number
  /** `false` reveals the complete text immediately. */
  enabled?: boolean
  /** Fired once per source line, after its final character is revealed. */
  onLineComplete?: (index: number) => void
}

export type UseTypewriterResult = {
  /** One progressively revealed entry per source line. */
  output: string[]
  isTyping: boolean
  isComplete: boolean
  /** Instantly finish the current run. */
  skip: () => void
  /** Reset to an empty output and type again from the start. */
  restart: () => void
}

type Progress = {
  key: string
  revealed: number
}

function buildLineData(textKey: string, lineCount: number) {
  const sourceLines = lineCount === 0 ? [] : textKey.split('\u0000')
  const ends: number[] = []
  let running = 0

  for (const line of sourceLines) {
    running += line.length
    ends.push(running)
  }

  return { sourceLines, ends, total: running }
}

/**
 * Shared terminal typing engine.
 *
 * Uses a single requestAnimationFrame loop with a time accumulator rather than
 * one interval per character. Output is derived from a single "characters
 * revealed" cursor, so restart/skip are deterministic and cleanup is a single
 * frame cancel. When reduced motion is preferred or `enabled` is false, the
 * complete text is returned without ever scheduling a frame.
 */
export function useTypewriter(
  options: UseTypewriterOptions,
): UseTypewriterResult {
  const {
    lines,
    speed = 18,
    startDelay = 250,
    enabled = true,
    onLineComplete,
  } = options

  const reducedMotion = usePrefersReducedMotion()
  const textKey = lines.join('\u0000')

  const { sourceLines, ends, total } = useMemo(
    () => buildLineData(textKey, lines.length),
    [textKey, lines.length],
  )

  const [progress, setProgress] = useState<Progress>({
    key: '',
    revealed: 0,
  })
  const [runId, setRunId] = useState(0)

  const instant = !enabled || reducedMotion
  const runKey = `${runId}\u0001${enabled ? '1' : '0'}\u0001${
    reducedMotion ? '1' : '0'
  }\u0001${textKey}`

  const revealed = instant
    ? total
    : progress.key === runKey
      ? progress.revealed
      : 0

  const skipRef = useRef(false)
  const speedRef = useRef(speed)
  const startDelayRef = useRef(startDelay)
  const announcedKeyRef = useRef('')
  const announcedCountRef = useRef(0)

  const announceLine = useEffectEvent((index: number) => {
    onLineComplete?.(index)
  })

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    startDelayRef.current = startDelay
  }, [startDelay])

  useEffect(() => {
    if (instant || total === 0) {
      return
    }

    skipRef.current = false
    const key = runKey
    let frame = 0
    let startedAt: number | null = null
    let lastTime: number | null = null
    let accumulator = 0
    let typed = 0

    const tick = (now: number) => {
      if (skipRef.current) {
        return
      }

      if (startedAt === null) {
        startedAt = now
        lastTime = now
      }

      if (now - startedAt < startDelayRef.current) {
        frame = window.requestAnimationFrame(tick)
        return
      }

      const previous = lastTime ?? now
      lastTime = now
      accumulator += now - previous

      const msPerChar = Math.max(1, speedRef.current)
      const advance = Math.floor(accumulator / msPerChar)

      if (advance > 0) {
        accumulator -= advance * msPerChar
        typed = Math.min(total, typed + advance)
        setProgress({ key, revealed: typed })
      }

      if (typed < total) {
        frame = window.requestAnimationFrame(tick)
      }
    }

    frame = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(frame)
  }, [instant, total, runKey])

  useEffect(() => {
    const startingCount =
      announcedKeyRef.current === textKey ? announcedCountRef.current : 0
    let next = startingCount

    while (next < ends.length && revealed >= ends[next]) {
      announceLine(next)
      next += 1
    }

    announcedKeyRef.current = textKey
    announcedCountRef.current = next
  }, [revealed, ends, textKey])

  const skip = useCallback(() => {
    if (instant) {
      return
    }

    skipRef.current = true
    setProgress({ key: runKey, revealed: total })
  }, [instant, runKey, total])

  const restart = useCallback(() => {
    skipRef.current = false
    announcedKeyRef.current = textKey
    announcedCountRef.current = 0
    setProgress({ key: runKey, revealed: 0 })
    setRunId((current) => current + 1)
  }, [runKey, textKey])

  const output = sourceLines.map((line, index) => {
    const end = ends[index]
    const start = end - line.length

    if (revealed <= start) {
      return ''
    }

    if (revealed >= end) {
      return line
    }

    return line.slice(0, revealed - start)
  })

  return {
    output,
    isTyping: !instant && total > 0 && revealed < total,
    isComplete: total === 0 || revealed >= total,
    skip,
    restart,
  }
}
