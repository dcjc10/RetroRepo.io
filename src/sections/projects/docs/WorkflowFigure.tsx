import { TerminalWindow } from '@/components/ui'

import type { ProjectWorkflow } from './figures'

type WorkflowFigureProps = {
  workflow: ProjectWorkflow
  projectName: string
}

/** Second ASCII flow: the documented operating path for each project. */
export function WorkflowFigure({
  workflow,
  projectName,
}: WorkflowFigureProps) {
  const captionId = `workflow-caption-${projectName.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <figure aria-labelledby={captionId} className="min-w-0">
      <TerminalWindow
        title="FLOW.MAP"
        path="documented workflow"
        label={`Workflow for ${projectName}`}
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto p-4 sm:p-5">
          <pre className="whitespace-pre font-mono text-micro leading-relaxed text-paper sm:text-small">{workflow.ascii}</pre>
        </div>
      </TerminalWindow>

      <figcaption id={captionId} className="mt-2 text-micro text-muted">
        {workflow.caption}
      </figcaption>
    </figure>
  )
}
