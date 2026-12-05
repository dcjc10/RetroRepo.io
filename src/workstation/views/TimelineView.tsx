import { timeline } from '@/data/timeline'
import type { SessionActions } from '@/session/types'

import { ViewStage } from './ViewStage'

type TimelineViewProps = Pick<SessionActions, 'openDossier'>

function periodLabel(period: string): string {
  switch (period.toLowerCase()) {
    case 'present':
      return 'present'
    case 'in progress':
      return 'in prog'
    default:
      return period
  }
}

/** timeline: three verified milestones; clicking opens the About dossier. */
export function TimelineView({ openDossier }: TimelineViewProps) {
  return (
    <ViewStage
      footer={
        <p className="ws-label">
          {timeline.length} milestones · click for detail
        </p>
      }
    >
      {timeline.map((entry) => (
        <button
          key={entry.id}
          type="button"
          className="ws-row ws-timeline-row"
          data-dossier-open="about"
          onClick={() => openDossier({ kind: 'about' })}
        >
          <span className="ws-timeline-main">
            <span className="ws-label ws-timeline-period">
              {periodLabel(entry.period)}
            </span>
            <span className="ws-timeline-title">{entry.title}</span>
            <span className="ws-timeline-org">{entry.org}</span>
          </span>
          <span className="ws-timeline-detail">{entry.detail}</span>
        </button>
      ))}
    </ViewStage>
  )
}
