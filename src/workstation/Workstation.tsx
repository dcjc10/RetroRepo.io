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

/**
 * Buttons and links do not own the number keys: after clicking a deck command
 * the button keeps focus, and the shortcuts must still work from there. Real
 * text entries do own them, except the prompt, where 1-6 always run the deck.
 */
function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false
  }

  const tag = target.tagName.toLowerCase()

  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return true
  }

  return target instanceof HTMLElement && target.isContentEditable
}

function isPromptInput(target: EventTarget | null): target is HTMLInputElement {
  return (
    target instanceof HTMLInputElement &&
    target.dataset.testid === 'prompt-input'
  )
}

/**
 * The complete workstation shell: one fixed frame, one console, one flexible
 * log row, and a right rail on wide screens. Rendered once from App so route
 * changes only mount the dossier.
 */
export function Workstation({ session, dossierOpen }: WorkstationProps) {
  const { run, clearPrompt } = session

  // 1–6 run the deck from anywhere except boot or an open dossier, including
  // while the prompt is focused. Capture phase and preventDefault keep the
  // digit out of the prompt; a half-typed value is cleared with it.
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

      const prompt = isPromptInput(event.target) ? event.target : null

      if (isTextEntry(event.target) && !prompt) {
        return
      }

      const command = DECK_COMMANDS[index - 1]?.command

      if (!command) {
        return
      }

      const promptHadText = prompt !== null && prompt.value !== ''

      event.preventDefault()
      run(command)

      if (promptHadText) {
        clearPrompt()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)

    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [clearPrompt, dossierOpen, run])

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
