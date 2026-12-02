import { ArrowLeft, ArrowUpRight } from 'lucide-react'

import { MonoButton, StatusDot, Tag } from '@/components/ui'
import type { Project } from '@/data/types'
import { sectionHref } from '@/lib/navigation'

const statusTone = {
  live: 'ok',
  'in progress': 'warn',
  archived: 'muted',
} as const

type DocHeaderProps = {
  project: Project
}

/**
 * Documentation header: the project identity, verifiable metadata, stack, and
 * the only actions the record supports. A private source is stated as private,
 * never rendered as a fake link.
 */
export function DocHeader({ project }: DocHeaderProps) {
  const liveHref = project.links.live
  const sourceHref = project.links.source
  const yearText =
    project.year === null ? 'year not confirmed' : `year ${project.year}`

  return (
    <header className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="label">project documentation</p>

          <h1
            id="project-docs-title"
            className="mt-2 max-w-[var(--measure)] break-words font-display text-display-l text-paper"
          >
            <span className="text-accent">{project.code}</span>{' '}
            <span>{project.name}</span>
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-micro uppercase tracking-[0.14em] text-muted">
              {project.category}
            </span>

            <Tag tone={project.status === 'live' ? 'accent' : 'default'}>
              <StatusDot
                tone={statusTone[project.status]}
                className="mr-1.5"
              />
              {project.status}
            </Tag>

            <span className="font-mono text-micro uppercase tracking-[0.14em] text-muted">
              {yearText}
            </span>
          </div>

          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
            {project.stack.map((item) => (
              <li key={item}>
                <Tag tone="muted">{item}</Tag>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {liveHref ? (
            <MonoButton
              href={liveHref}
              external
              icon={<ArrowUpRight size={14} aria-hidden="true" />}
            >
              live
            </MonoButton>
          ) : null}

          {sourceHref ? (
            <MonoButton
              href={sourceHref}
              external
              icon={<ArrowUpRight size={14} aria-hidden="true" />}
            >
              source
            </MonoButton>
          ) : null}

          {project.links.sourcePrivate ? (
            <span className="inline-flex max-w-full items-center font-mono text-micro uppercase leading-tight tracking-[0.1em] text-muted">
              private source · walkthrough on request
            </span>
          ) : null}

          <MonoButton
            href={sectionHref('projects')}
            variant="outline"
            icon={<ArrowLeft size={14} aria-hidden="true" />}
          >
            back to projects
          </MonoButton>
        </div>
      </div>

      {project.links.sourcePrivate ? (
        <p className="mt-4 max-w-[var(--measure)] text-micro text-muted">
          The repository for {project.name} is private. Source review happens
          through a walkthrough on request; no public source URL is published
          in this record.
        </p>
      ) : null}
    </header>
  )
}
