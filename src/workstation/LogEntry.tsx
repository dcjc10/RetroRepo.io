import { dossierLabel } from '@/session/commands'
import type { Entry, SessionActions } from '@/session/types'

import { ContactView } from './views/ContactView'
import { ErrorView } from './views/ErrorView'
import { HelpView } from './views/HelpView'
import { IdentityView } from './views/IdentityView'
import { OutputView } from './views/OutputView'
import { ProjectsView } from './views/ProjectsView'
import { StackView } from './views/StackView'
import { TimelineView } from './views/TimelineView'

type LogEntryProps = {
  entry: Entry
  actions: SessionActions
}

function EntryBody({ entry, actions }: LogEntryProps) {
  if (entry.kind === 'view') {
    switch (entry.view) {
      case 'identity':
        return (
          <IdentityView run={actions.run} openDossier={actions.openDossier} />
        )
      case 'projects':
        return <ProjectsView openDossier={actions.openDossier} />
      case 'stack':
        return <StackView openDossier={actions.openDossier} />
      case 'timeline':
        return <TimelineView openDossier={actions.openDossier} />
      case 'contact':
        return <ContactView announce={actions.announce} />
      case 'help':
        return <HelpView />
    }
  }

  if (entry.kind === 'output') {
    return <OutputView entry={entry} />
  }

  if (entry.kind === 'open') {
    const label = dossierLabel(entry.target)

    return (
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="ws-body text-paper">
          dossier: {label} — {entry.closed ? 'closed' : 'mounting'}
        </p>
        <p className="ws-body text-muted">
          {entry.closed
            ? 'dossier closed · console session preserved'
            : 'the console stays mounted behind the window'}
        </p>
      </div>
    )
  }

  return (
    <ErrorView
      entry={entry}
      run={actions.run}
      returnHome={actions.returnHome}
    />
  )
}

/**
 * The newest log entry. Its output wrapper is the measured no-scroll guard;
 * the echo is a single clipped line so a long command can never wrap the grid.
 */
export function LogEntry({ entry, actions }: LogEntryProps) {
  return (
    <article
      key={entry.id}
      className="ws-entry"
      data-testid="log-entry"
      aria-label={`${entry.command} output`}
    >
      <div className="ws-entry-echo" title={entry.command}>
        <span className="shrink-0 text-accent" aria-hidden="true">
          ❯
        </span>
        <span className="min-w-0 flex-1 truncate">{entry.command}</span>
      </div>

      <div className="ws-entry-output" data-scroll-guard>
        <EntryBody entry={entry} actions={actions} />
      </div>
    </article>
  )
}
