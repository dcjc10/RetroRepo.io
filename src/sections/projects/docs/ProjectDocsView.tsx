import { useNavigate, useParams } from 'react-router-dom'

import { MonoButton, Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder project documentation view. A later unit fully implements it;
 * keep the default export, the no-props signature, and the `projectId` param.
 */
export default function ProjectDocsView() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()

  return (
    <section
      aria-labelledby="project-docs-title"
      className="section-shell"
    >
      <div className="container-ws">
        <SectionHeader
          index="03"
          label="project docs"
          title={projectId ?? 'Project'}
          id="project-docs-title"
          note="Reserved for the full project dossier."
        />

        <Panel
          code="DOCS"
          title={projectId ? `project // ${projectId}` : 'project docs'}
          status="idle"
          className="min-h-[70dvh]"
        >
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>

          <div className="mt-6">
            <MonoButton
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
            >
              back to workstation
            </MonoButton>
          </div>
        </Panel>
      </div>
    </section>
  )
}
