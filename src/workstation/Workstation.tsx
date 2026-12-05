import { useEffect } from 'react'

import { DECK_COMMANDS } from '@/session/commands'
import type { Session } from '@/session/useSession'

import { ChromeBar } from './ChromeBar'
import { CommandDeck } from './CommandDeck'
import { SessionRail } from './SessionRail'
import { SessionWindow } from './SessionWindow'

type WorkstationProps = {
  session: Session
  dossierOpen: boolean
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false
  }

  const tag = target.tagName.toLowerCase()

  if (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    tag === 'button' ||
    tag === 'a'
  ) {
    return true
  }

  return target instanceof HTMLElement && target.isContentEditable
}

/**
 * The complete workstation shell: one fixed frame, one console, one flexible
 * log row, and a right rail on wide screens. Rendered once from App so route
 * changes only mount the dossier.
 */
export function Workstation({ session, dossierOpen }: WorkstationProps) {
  const { run } = session

  // 1–6 run the deck while the page (not a field or control) has focus.
  // Capture phase keeps the prompt's printable-character handler from also
  // appending the digit.
  useEffect(() => {
    if (dossierOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.boot === 'running') {
        return
      }

      if (event.defaultPrevented || event.isComposing) {
        return
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }

      if (event.key.length !== 1) {
        return
      }

      const index = Number(event.key)

      if (!Number.isInteger(index) || index < 1 || index > 6) {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      const command = DECK_COMMANDS[index - 1]?.command

      if (!command) {
        return
      }

      event.preventDefault()
      run(command)
    }

    document.addEventListener('keydown', onKeyDown, true)

    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [dossierOpen, run])

  return (
    <div
      className="ws-app"
      data-testid="app"
      inert={dossierOpen}
      aria-hidden={dossierOpen || undefined}
    >
      <main className="ws-main">
        <section
          className="ws-console"
          data-testid="console"
          role="region"
          aria-label="Workstation console"
        >
          <ChromeBar />

          <div className="ws-body-grid">
            <div className="ws-main-column">
              <SessionWindow session={session} dossierOpen={dossierOpen} />
              <CommandDeck run={session.run} activeView={session.activeView} />
            </div>

            <SessionRail session={session} />
          </div>
        </section>
      </main>

      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="status-live"
      >
        <span key={session.live.id}>{session.live.message}</span>
      </div>
    </div>
  )
}
