import { TerminalWindow } from '@/components/ui'
import type { Project } from '@/data/types'

type ArchitectureDiagramProps = {
  project: Project
}

/**
 * Documented system topology, rendered verbatim in a CRT frame. The ASCII is
 * schematic evidence: horizontally scrollable, labelled, and never presented
 * as a screenshot.
 */
export function ArchitectureDiagram({ project }: ArchitectureDiagramProps) {
  const captionId = `architecture-caption-${project.id}`

  return (
    <div className="min-w-0">
      <figure aria-labelledby={captionId} className="min-w-0">
        <TerminalWindow
          title="ARCH.MAP"
          path="system topology"
          label={`Architecture map for ${project.name}`}
          bodyClassName="p-0"
        >
          <div className="overflow-x-auto p-4 sm:p-5" tabIndex={0}>
            <pre className="whitespace-pre font-mono text-micro leading-relaxed text-paper sm:text-small">{project.diagram}</pre>
          </div>
        </TerminalWindow>

        <figcaption
          id={captionId}
          className="mt-2 text-micro text-muted"
        >
          Schematic topology for {project.name}, reproduced from the project
          record. Not a screenshot.
        </figcaption>
      </figure>

      <ul className="mt-6 border-t border-line">
        {project.architectureNotes.map((note) => (
          <li
            key={note}
            className="border-b border-line py-3 text-small text-muted"
          >
            {note}
          </li>
        ))}
      </ul>
    </div>
  )
}
