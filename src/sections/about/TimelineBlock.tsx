import { Link } from 'react-router-dom'

import { Panel } from '@/components/ui'
import { timeline } from '@/data/timeline'
import type { TimelineEntry } from '@/data/types'

const timelineHrefs: Partial<Record<TimelineEntry['id'], string>> = {
  capmatch: '/projects/capmatch',
  retrorepo: '/projects/retrorepo',
}

type TimelineBlockProps = {
  className?: string
}

/**
 * The verified three-entry sequence as a numbered rail. Periods carry the one
 * accent; titles link to the project dossier when one exists.
 */
export function TimelineBlock({ className }: TimelineBlockProps) {
  return (
    <Panel
      code="SYS.08"
      title="Timeline"
      status="idle"
      className={className}
    >
      <ol>
        {timeline.map((entry, index) => {
          const href = timelineHrefs[entry.id]

          return (
            <li
              key={entry.id}
              className="grid gap-2 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[2rem_8rem_minmax(0,1fr)] sm:items-baseline sm:gap-4"
            >
              <span
                className="font-mono text-micro text-muted"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              <span className="font-mono text-micro uppercase tracking-[0.14em] text-accent">
                {entry.period}
              </span>

              <div className="min-w-0">
                <h3 className="font-display text-small font-semibold text-paper sm:text-body">
                  {href ? (
                    <Link
                      to={href}
                      className="inline-flex min-h-10 items-center underline-offset-4 hover:text-accent hover:underline"
                    >
                      {entry.title}
                    </Link>
                  ) : (
                    entry.title
                  )}
                </h3>

                <p className="mt-1 max-w-[92ch] font-mono text-micro text-muted">
                  {entry.org} · {entry.detail}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
