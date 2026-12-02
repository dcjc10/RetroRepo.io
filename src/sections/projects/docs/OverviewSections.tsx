import { TechnicalRow } from '@/components/ui'
import type { Project } from '@/data/types'

const problemStatements: Record<string, string> = {
  capmatch:
    'Capstone groups had no repeatable way to find an adviser, and advisers had no clear view of their own load.',
  retrorepo:
    'The previous portfolio could not present project documentation in depth.',
}

const fallbackProblem =
  'The project record does not document a separate problem statement.'

type SectionProps = {
  project: Project
}

/** Overview prose plus the compact spec block for the record. */
export function OverviewSection({ project }: SectionProps) {
  return (
    <div className="min-w-0">
      <p className="max-w-[72ch] text-body text-paper">{project.summary}</p>

      <div className="mt-7 max-w-[42rem] border border-line px-4">
        <TechnicalRow label="category" value={project.category} />
        <TechnicalRow label="status" value={project.status} />
        <TechnicalRow
          label="year"
          value={project.year ?? 'year not confirmed'}
        />
        <TechnicalRow label="code" value={project.code} />
        <TechnicalRow
          label="stack count"
          value={`${project.stack.length} technologies`}
        />
      </div>
    </div>
  )
}

/** Problem statement followed by the ordered objectives from the record. */
export function ObjectivesSection({ project }: SectionProps) {
  const problem = problemStatements[project.id] ?? fallbackProblem

  return (
    <div className="min-w-0">
      <div className="max-w-[72ch] border border-line bg-panel px-4 py-3">
        <p className="label">problem statement</p>
        <p className="mt-2 text-small text-paper">{problem}</p>
      </div>

      <ol className="mt-6 max-w-[72ch] border-t border-line">
        {project.objectives.map((objective, index) => (
          <li
            key={objective}
            className="flex gap-3 border-b border-line py-3"
          >
            <span
              className="shrink-0 pt-0.5 font-mono text-micro text-accent"
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 text-small text-paper">{objective}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
