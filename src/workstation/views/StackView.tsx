import { skillCategories } from '@/data/skills'
import type { SessionActions } from '@/session/types'

import { ViewStage } from './ViewStage'

type StackViewProps = Pick<SessionActions, 'openDossier'>

/** Short column labels derived from the category ids, not new facts. */
const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  '01-lang': 'languages',
  '02-frontend': 'frontend',
  '03-tools': 'tools',
  '04-backend': 'backend',
  '05-data': 'data',
  '06-cloud': 'cloud',
}

/** stack: six skill groups; clicking a row opens the About dossier. */
export function StackView({ openDossier }: StackViewProps) {
  return (
    <ViewStage
      footer={
        <p className="ws-label">
          {skillCategories.length} skill groups · click a row for evidence
        </p>
      }
    >
      {skillCategories.map((category) => (
        <button
          key={category.id}
          type="button"
          className="ws-row ws-stack-row"
          data-dossier-open="about"
          onClick={() => openDossier({ kind: 'about' })}
        >
          <span className="ws-label ws-stack-label">
            {CATEGORY_LABELS[category.id] ?? category.title}
          </span>
          <span className="ws-stack-items">
            {category.items.map((item) => item.name).join(' · ')}
          </span>
        </button>
      ))}
    </ViewStage>
  )
}
