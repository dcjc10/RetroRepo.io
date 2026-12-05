import { StatusDot } from '@/components/ui/StatusDot'
import { profile } from '@/data/profile'
import { capmatch } from '@/data/projects'
import { statLine } from '@/session/commands'
import type { SessionActions } from '@/session/types'

import { ViewStage } from './ViewStage'

type IdentityViewProps = Pick<SessionActions, 'run' | 'openDossier'>

/** First two technologies, the data layer and styling, all from CapMatch. */
const IDENTITY_STACK_INDEXES = [0, 1, 3, 5] as const

const identityStack = IDENTITY_STACK_INDEXES.map(
  (index) => capmatch.stack[index],
)

/**
 * whoami: the one hero moment. Name, accent rule and role form the header;
 * status facts sit in the body; metrics and actions become the footer strip.
 */
export function IdentityView({ run, openDossier }: IdentityViewProps) {
  return (
    <ViewStage
      header={
        <div className="ws-identity-hero">
          <div className="ws-identity-top">
            <h2 className="identity-name min-w-0 text-paper">
              {profile.name.toUpperCase()}
            </h2>

            <span className="ws-identity-chip inline-flex shrink-0 items-center gap-1.5 border border-line px-1.5 py-0.5">
              <StatusDot />
              <span className="ws-label text-paper">[ online ]</span>
            </span>
          </div>

          <span className="identity-rule" aria-hidden="true" />

          <p className="ws-body text-paper">
            {profile.role} · {profile.focus.toLowerCase()}
          </p>
          <p className="ws-body text-muted">{profile.school}</p>
        </div>
      }
      footer={
        <div className="ws-identity-footer">
          <p className="ws-body text-muted">{statLine()}</p>

          <div className="ws-identity-actions">
            <button
              type="button"
              className="ws-action"
              data-dossier-open="about"
              onClick={() => openDossier({ kind: 'about' })}
            >
              <span aria-hidden="true">→</span> read bio
            </button>
            <button
              type="button"
              className="ws-action"
              onClick={() => run('projects')}
            >
              <span aria-hidden="true">→</span> projects
            </button>
            <button
              type="button"
              className="ws-action"
              onClick={() => run('stack')}
            >
              <span aria-hidden="true">→</span> stack
            </button>
            <button
              type="button"
              className="ws-action"
              onClick={() => run('contact')}
            >
              <span aria-hidden="true">→</span> contact
            </button>
          </div>
        </div>
      }
    >
      <div className="ws-identity-status">
        <span className="ws-label pt-[1px]">status</span>
        <div className="min-w-0">
          <p className="ws-body text-paper">
            {capmatch.name} thesis {capmatch.status}
          </p>
          <p className="ws-body text-muted ws-identity-note">
            this portfolio, rebuilt as a workstation
          </p>
        </div>
      </div>

      <div className="ws-identity-stack">
        <span className="ws-label pt-[1px]">stack</span>
        <div className="ws-identity-chips">
          {identityStack.map((item) => (
            <span key={item} className="ws-stack-chip">
              {item}
            </span>
          ))}
        </div>
      </div>
    </ViewStage>
  )
}
