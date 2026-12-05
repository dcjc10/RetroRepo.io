import { useMediaQuery } from '@/hooks'
import type { Session } from '@/session/useSession'
import type { Entry, SessionActions } from '@/session/types'

import { CommandPrompt } from './CommandPrompt'
import { LogEntry } from './LogEntry'

type SessionWindowProps = {
  session: Session
  dossierOpen: boolean
}

function CollapsedRow({
  entry,
  showHint,
  onReplay,
}: {
  entry: Entry
  showHint: boolean
  onReplay: () => void
}) {
  return (
    <button
      type="button"
      className="ws-collapsed-row"
      data-testid="log-collapsed"
      title={`Re-run ${entry.command}`}
      onClick={onReplay}
    >
      <span className="ws-collapsed-command">
        <span aria-hidden="true">❯</span> {entry.command}
      </span>

      <span className="ws-collapsed-summary">
        {entry.summary}
        {showHint ? (
          <span className="ws-collapsed-hint"> · click to reopen</span>
        ) : null}
      </span>

      <span className="ws-collapsed-chevron" aria-hidden="true">
        ›
      </span>
    </button>
  )
}

/**
 * Title bar + log + prompt. The newest entry fills the only flexible row;
 * older entries collapse to at most two one-line rows (one on short screens)
 * plus an "earlier" summary. Nothing here scrolls.
 */
export function SessionWindow({ session, dossierOpen }: SessionWindowProps) {
  const short = useMediaQuery('(max-height: 740px)')
  const maxCollapsed = short ? 1 : 2

  const entries = session.entries
  const expanded = entries.length > 0 ? entries[entries.length - 1] : null
  const rest = entries.slice(0, -1)
  const visibleCollapsed = rest.slice(-maxCollapsed).reverse()
  const hiddenCount = Math.max(0, rest.length - visibleCollapsed.length)

  const actions: SessionActions = {
    run: session.run,
    openDossier: session.openDossier,
    returnHome: session.returnHome,
    announce: session.announce,
  }

  const hasCollapsed = visibleCollapsed.length > 0 || hiddenCount > 0

  const replayEntry = (entry: Entry) => {
    if (entry.kind === 'open') {
      session.openDossier(entry.target)
      return
    }

    session.run(entry.command)
  }

  return (
    <div className="ws-session">
      <div className="ws-titlebar">
        <span className="ws-titlebar-label">session.log</span>

        <span className="ws-titlebar-actions">
          <button
            type="button"
            className="ws-titlebar-btn"
            onClick={session.clear}
          >
            clear <span aria-hidden="true">⌃L</span>
          </button>
          <button
            type="button"
            className="ws-titlebar-btn"
            onClick={() => session.run('boot')}
          >
            reboot
          </button>
        </span>
      </div>

      <div
        className="ws-log"
        role="log"
        aria-live="off"
        aria-label="Session log"
        data-testid="log"
      >
        {expanded ? (
          <>
            <LogEntry key={expanded.id} entry={expanded} actions={actions} />

            {hasCollapsed ? (
              <div className="ws-collapsed">
                {visibleCollapsed.map((entry, index) => (
                  <CollapsedRow
                    key={entry.id}
                    entry={entry}
                    showHint={index === 0}
                    onReplay={() => replayEntry(entry)}
                  />
                ))}

                {hiddenCount > 0 ? (
                  <div className="ws-earlier">
                    <span>… {hiddenCount} earlier</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      className="ws-earlier-clear"
                      onClick={session.clear}
                    >
                      clear
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </>
        ) : (
          <p className="ws-empty">
            session cleared · type a command
          </p>
        )}
      </div>

      <CommandPrompt
        history={session.history}
        onRun={session.run}
        onClearLog={session.clear}
        enabled={!dossierOpen}
      />
    </div>
  )
}
