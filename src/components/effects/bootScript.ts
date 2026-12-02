/**
 * Boot sequence data and timing. Everything here is pure so the overlay can be
 * driven by a single requestAnimationFrame clock in BootGate.
 */

/** Absolute offsets from the first painted frame, in milliseconds. */
export const BOOT_TIMING = {
  powerOn: 180,
  postStart: 180,
  postLineInterval: 85,
  progressStart: 1100,
  progressStepDuration: 50,
  progressSteps: 10,
  readyStart: 1600,
  collapseStart: 1900,
  collapseDuration: 200,
  total: 2100,
} as const

/** Session key used to show the intro once per browser tab. */
export const BOOT_SESSION_KEY = 'retrorepo.boot.v1'
export const BOOT_SESSION_VALUE = '1'
export const BOOT_FORCE_PARAM = 'boot'
export const BOOT_FORCE_VALUE = '1'

export type BootPhase = 'power' | 'post' | 'progress' | 'ready' | 'collapse'

export type BootFrame = {
  phase: BootPhase
  logLines: number
  progressStep: number
}

export const INITIAL_BOOT_FRAME: BootFrame = {
  phase: 'power',
  logLines: 0,
  progressStep: 0,
}

export type BootTone = 'paper' | 'muted' | 'ok'

export type BootSegment = {
  text: string
  tone: BootTone
}

export type BootLine = readonly BootSegment[]

/** The POST script, kept verbatim so spacing and columns never drift. */
const POST_SCRIPT = [
  'RETROREPO BIOS v1.0            [ OK ]',
  'CPU   JAYCEE.DELACRUZ / IT STUDENT',
  'MEM   640K CONVENTIONAL        [ OK ]',
  'CRT   80x24 PHOSPHOR           [ OK ]',
  'FS    ~/home ~/about ~/projects',
  'CHECK routes / assets          [ OK ]',
  'MOUNT workstation',
] as const

const OK_TOKEN = '[ OK ]'

/** Splits a raw script line into muted key, paper body, and ok status runs. */
function parseBootLine(raw: string): BootLine {
  const segments: BootSegment[] = []
  const key = /^(\S+)/.exec(raw)?.[1] ?? ''
  let cursor = 0

  if (key) {
    segments.push({ text: key, tone: 'muted' })
    cursor = key.length
  }

  const okIndex = raw.indexOf(OK_TOKEN)

  if (okIndex >= cursor) {
    if (okIndex > cursor) {
      segments.push({ text: raw.slice(cursor, okIndex), tone: 'paper' })
    }

    segments.push({ text: OK_TOKEN, tone: 'ok' })
    cursor = okIndex + OK_TOKEN.length
  }

  if (cursor < raw.length) {
    segments.push({ text: raw.slice(cursor), tone: 'paper' })
  }

  return segments
}

export const BOOT_LOG: readonly BootLine[] = POST_SCRIPT.map(parseBootLine)

export type BootPlan = {
  /** Whether this mount should show the overlay. */
  run: boolean
  /** Skip session persistence for forced replays (`?boot=1`). */
  persist: boolean
}

function isBootForced(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return (
      new URLSearchParams(window.location.search).get(BOOT_FORCE_PARAM) ===
      BOOT_FORCE_VALUE
    )
  } catch {
    return false
  }
}

function isBootRemembered(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return window.sessionStorage.getItem(BOOT_SESSION_KEY) === BOOT_SESSION_VALUE
  } catch {
    // Private mode or a blocked storage API must not block the site.
    return false
  }
}

/** Reads the URL override and the once-per-tab flag in one place. */
export function readBootPlan(): BootPlan {
  if (isBootForced()) {
    return { run: true, persist: false }
  }

  return { run: !isBootRemembered(), persist: true }
}

/** Remembers completion for the rest of the tab; failures are non-fatal. */
export function rememberBoot(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.sessionStorage.setItem(BOOT_SESSION_KEY, BOOT_SESSION_VALUE)
  } catch {
    // Same private-mode caveat as above.
  }
}

/** Derives the visible frame from elapsed time so frames never double-fire. */
export function getBootFrame(elapsed: number): BootFrame {
  if (elapsed < BOOT_TIMING.postStart) {
    return INITIAL_BOOT_FRAME
  }

  if (elapsed < BOOT_TIMING.progressStart) {
    const lines =
      Math.floor((elapsed - BOOT_TIMING.postStart) / BOOT_TIMING.postLineInterval) + 1

    return {
      phase: 'post',
      logLines: Math.min(BOOT_LOG.length, lines),
      progressStep: 0,
    }
  }

  if (elapsed < BOOT_TIMING.readyStart) {
    const step = Math.floor(
      (elapsed - BOOT_TIMING.progressStart) / BOOT_TIMING.progressStepDuration,
    )

    return {
      phase: 'progress',
      logLines: BOOT_LOG.length,
      progressStep: Math.min(BOOT_TIMING.progressSteps, step),
    }
  }

  if (elapsed < BOOT_TIMING.collapseStart) {
    return {
      phase: 'ready',
      logLines: BOOT_LOG.length,
      progressStep: BOOT_TIMING.progressSteps,
    }
  }

  return {
    phase: 'collapse',
    logLines: BOOT_LOG.length,
    progressStep: BOOT_TIMING.progressSteps,
  }
}

export function isSameBootFrame(a: BootFrame, b: BootFrame): boolean {
  return (
    a.phase === b.phase &&
    a.logLines === b.logLines &&
    a.progressStep === b.progressStep
  )
}
