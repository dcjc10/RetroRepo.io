import { MonoButton, TerminalWindow } from '@/components/ui'
import { sectionHref } from '@/lib/navigation'

type ProjectNotFoundProps = {
  projectId?: string
}

/** Terminal-styled 404 for an unknown project id; the route never throws. */
export function ProjectNotFound({ projectId }: ProjectNotFoundProps) {
  return (
    <section
      aria-labelledby="project-not-found-title"
      className="proj-docs min-h-[calc(100dvh-4rem)] py-16 sm:py-24"
    >
      <div className="container-ws">
        <div className="max-w-3xl">
          <TerminalWindow
            title="ERR.404 // no such project"
            path={projectId ? `/projects/${projectId}` : '/projects'}
            bodyClassName="p-4 sm:p-6"
          >
            <p className="font-mono text-micro uppercase tracking-[0.14em] text-warn">
              exit code 404
            </p>

            <h1
              id="project-not-found-title"
              className="mt-3 font-display text-display-m text-paper"
            >
              No such project
            </h1>

            <p className="mt-3 max-w-[var(--measure)] text-small text-muted">
              The record{' '}
              <span className="break-all text-paper">
                {projectId ?? 'requested'}
              </span>{' '}
              is not in the project index. Only documented builds have
              engineering dossiers.
            </p>

            <div className="mt-6">
              <MonoButton href={sectionHref('projects')} variant="solid">
                back to projects
              </MonoButton>
            </div>
          </TerminalWindow>
        </div>
      </div>
    </section>
  )
}
