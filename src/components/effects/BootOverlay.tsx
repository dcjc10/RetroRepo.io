import {
  BOOT_LOG,
  BOOT_TIMING,
  type BootPhase,
  type BootTone,
} from './bootScript'

type BootOverlayProps = {
  phase: BootPhase
  logLines: number
  progressStep: number
  onSkip: () => void
}

const PROGRESS_CELLS = 16
const PROGRESS_PHASES: readonly BootPhase[] = ['progress', 'ready', 'collapse']
const READY_PHASES: readonly BootPhase[] = ['ready', 'collapse']

function toneClass(tone: BootTone): string {
  return `boot-log-segment boot-log-segment--${tone}`
}

/**
 * Fixed, opaque boot screen. The visual stack is aria-hidden; the skip control
 * is a sibling so keyboard and assistive technology can reach it immediately.
 */
export function BootOverlay({
  phase,
  logLines,
  progressStep,
  onSkip,
}: BootOverlayProps) {
  const filledCells = Math.round(
    (progressStep / BOOT_TIMING.progressSteps) * PROGRESS_CELLS,
  )
  const percent = Math.round(
    (progressStep / BOOT_TIMING.progressSteps) * 100,
  )
  const ready = READY_PHASES.includes(phase)

  return (
    <div className="boot-overlay" data-phase={phase}>
      <div className="boot-flash" aria-hidden="true" />

      <div className="boot-stage" aria-hidden="true">
        <div className="boot-console">
          <div className="boot-console-head">
            <span>RETROREPO / WORKSTATION</span>
            <span>CRT-01</span>
          </div>

          <div className="boot-log">
            {BOOT_LOG.map((segments, lineIndex) => (
              <div
                key={lineIndex}
                className="boot-log-line"
                data-visible={lineIndex < logLines ? 'true' : 'false'}
              >
                {segments.map((segment, segmentIndex) => (
                  <span
                    key={segmentIndex}
                    className={toneClass(segment.tone)}
                  >
                    {segment.text}
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div
            className="boot-progress"
            data-started={
              PROGRESS_PHASES.includes(phase) ? 'true' : 'false'
            }
          >
            <span className="boot-progress-track">
              <span className="boot-progress-bracket">[</span>
              <span className="boot-progress-filled">
                {'█'.repeat(filledCells)}
              </span>
              <span className="boot-progress-empty">
                {'░'.repeat(PROGRESS_CELLS - filledCells)}
              </span>
              <span className="boot-progress-bracket">]</span>
            </span>
            <span className="boot-progress-percent">{percent}%</span>
          </div>

          <div className="boot-ready">
            {ready ? (
              <>
                <span>SYSTEM READY</span>
                <span className="caret" />
              </>
            ) : null}
          </div>
        </div>
      </div>

      {phase === 'power' ? (
        <div className="boot-powerline" aria-hidden="true" />
      ) : null}

      <div className="boot-collapse-line" aria-hidden="true" />

      <button
        type="button"
        className="boot-skip"
        data-testid="boot-skip"
        onClick={onSkip}
        aria-label="Skip startup sequence"
      >
        skip <span aria-hidden="true">[esc]</span>
      </button>
    </div>
  )
}
