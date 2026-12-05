import type { ErrorEntry, SessionActions } from '@/session/types'

type ErrorViewProps = {
  entry: ErrorEntry
  run: SessionActions['run']
  returnHome: SessionActions['returnHome']
}

/** Error output: unknown commands, invalid ids, and unmounted routes. */
export function ErrorView({ entry, run, returnHome }: ErrorViewProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-l-2 border-warn pl-2.5">
      <p className="ws-body text-warn">{entry.message}</p>

      {entry.hints.map((hint) => (
        <p key={hint} className="ws-body text-muted">
          {hint}
        </p>
      ))}

      {entry.suggestion ? (
        <p className="ws-body text-muted">
          did you mean{' '}
          <button
            type="button"
            className="text-accent underline-offset-2 hover:text-paper hover:underline"
            onClick={() => run(entry.suggestion ?? 'help')}
          >
            {entry.suggestion}
          </button>
          ?
        </p>
      ) : null}

      {entry.action === 'help' ? (
        <button
          type="button"
          className="ws-action self-start"
          onClick={() => run('help')}
        >
          <span aria-hidden="true">→</span> try: help
        </button>
      ) : null}

      {entry.action === 'home' ? (
        <button
          type="button"
          className="ws-action self-start"
          onClick={returnHome}
        >
          <span aria-hidden="true">→</span> return home
        </button>
      ) : null}
    </div>
  )
}
