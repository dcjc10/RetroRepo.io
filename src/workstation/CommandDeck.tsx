import { DECK_COMMANDS } from '@/session/commands'
import type { SessionActions, ViewId } from '@/session/types'

type CommandDeckProps = {
  run: SessionActions['run']
  activeView: ViewId | null
}

/** Six keycaps. Every command is reachable without typing. */
export function CommandDeck({ run, activeView }: CommandDeckProps) {
  return (
    <div
      className="ws-deck"
      data-testid="deck"
      role="group"
      aria-label="Command deck"
    >
      {DECK_COMMANDS.map(({ command, view }, index) => {
        const active = activeView === view
        const hotkey = String(index + 1)

        return (
          <button
            key={command}
            type="button"
            className="ws-deck-btn"
            data-testid="cmd"
            data-cmd={command}
            data-active={active ? 'true' : 'false'}
            aria-current={active ? 'true' : undefined}
            aria-keyshortcuts={hotkey}
            onClick={() => run(command)}
          >
            <span className="ws-deck-index" aria-hidden="true">
              {hotkey}
            </span>
            <span>{command}</span>
          </button>
        )
      })}
    </div>
  )
}
