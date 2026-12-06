import { projects } from '@/data/projects'
import type { SessionActions } from '@/session/types'

import { ViewStage } from './ViewStage'

type ProjectsViewProps = Pick<SessionActions, 'openDossier'>

/**
 * projects: caption header, two-row table body, and a small record footer.
 * The whole row is a real button; the trailing affordance is CSS, because the
 * row opens the dossier rather than the deployment.
 */
export function ProjectsView({ openDossier }: ProjectsViewProps) {
  const inProgress = projects.filter(
    (project) => project.status === 'in progress',
  ).length

  return (
    <ViewStage
      header={
        <p className="ws-label">
          {projects.length} records · click a row to open
        </p>
      }
      footer={
        <p className="ws-label">
          {projects.length} records · {inProgress} in progress
        </p>
      }
    >
      <div className="ws-project-head" aria-hidden="true">
        <span>code</span>
        <span>project</span>
        <span>category</span>
        <span>status</span>
      </div>

      <div className="ws-project-body">
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            className="ws-row ws-project-row"
            data-project={project.id}
            data-dossier-open={project.id}
            onClick={() =>
              openDossier({ kind: 'project', projectId: project.id })
            }
          >
            <span className="ws-label ws-project-code">{project.code}</span>
            <span className="ws-project-name">{project.name}</span>
            <span className="ws-project-category">{project.category}</span>
            <span className="ws-project-status">
              <span className="ws-project-status-value">{project.status}</span>
            </span>
            <span className="ws-project-stack">
              {project.stack.slice(0, 4).join(' · ')}
            </span>
          </button>
        ))}
      </div>
    </ViewStage>
  )
}
