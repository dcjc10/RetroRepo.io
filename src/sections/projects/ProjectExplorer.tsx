import { Fragment } from 'react'

import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { StatusDot, Tag, TerminalWindow } from '@/components/ui'
import { projects } from '@/data/projects'

const EXCERPT_LIMIT = 220

/**
 * First complete sentence when it ends inside the limit; otherwise a
 * word-boundary cut with an ellipsis so an excerpt never splits a word.
 */
function excerpt(text: string): string {
  const sentenceEnd = text.indexOf('. ')

  if (sentenceEnd !== -1 && sentenceEnd + 1 <= EXCERPT_LIMIT) {
    return text.slice(0, sentenceEnd + 1)
  }

  if (text.length <= EXCERPT_LIMIT) {
    return text
  }

  const clipped = text.slice(0, EXCERPT_LIMIT)
  const lastSpace = clipped.lastIndexOf(' ')

  return `${clipped
    .slice(0, lastSpace > 0 ? lastSpace : clipped.length)
    .trimEnd()}...`
}

const liveDeployments = projects.filter(
  (project) => project.links.live !== null,
).length

const privateSources = projects.filter(
  (project) => project.links.sourcePrivate,
).length

const statusFacts = [
  { tone: 'accent', label: `${projects.length} records` },
  {
    tone: 'ok',
    label: `${liveDeployments} live deployment${liveDeployments === 1 ? '' : 's'}`,
  },
  {
    tone: 'muted',
    label: `${privateSources} private source${privateSources === 1 ? '' : 's'}`,
  },
] as const

/**
 * Terminal file listing for the two documented builds. Every row is a real
 * link to the full documentation route; metadata, summary, and stack wrap
 * rather than forcing the page wider than the viewport.
 */
export function ProjectExplorer() {
  return (
    <div className="min-w-0">
      <TerminalWindow title="~/projects" path="ls -l" bodyClassName="p-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line border-l-2 border-l-transparent px-4 py-2.5 font-mono text-micro uppercase tracking-[0.14em] text-muted sm:px-5">
            <span>mode</span>
            <span>id</span>
            <span>unit</span>
            <span className="ml-auto">status</span>
          </div>

          <ul>
            {projects.map((project) => (
              <li key={project.id} className="border-b border-line last:border-b-0">
                <Link
                  to={`/projects/${project.id}`}
                  className="group block min-h-11 border-l-2 border-l-transparent px-4 py-4 transition-colors focus-visible:border-l-accent focus-visible:bg-panel hover:border-l-accent hover:bg-panel sm:px-5"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-micro tracking-[0.12em]">
                    <span className="shrink-0 text-muted">drwxr-xr-x</span>
                    <span className="shrink-0 text-muted">{project.code}</span>
                    <span className="min-w-0 break-words text-paper">
                      {project.id}/
                    </span>
                    <span className="min-w-0 break-words uppercase text-muted">
                      {project.category}
                    </span>
                    <span className="ml-auto shrink-0 uppercase text-warn">
                      [ {project.status} ]
                    </span>
                  </div>

                  <p className="mt-2 max-w-[68ch] text-small text-muted">
                    {excerpt(project.summary)}
                  </p>

                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <ul className="flex min-w-0 flex-wrap gap-1.5">
                      {project.stack.map((item) => (
                        <li key={item}>
                          <Tag tone="muted">{item}</Tag>
                        </li>
                      ))}
                    </ul>

                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-micro uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-accent group-focus-visible:text-accent">
                      open documentation
                      <ChevronRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </TerminalWindow>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {statusFacts.map((fact, index) => (
          <Fragment key={fact.label}>
            {index > 0 ? (
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
            ) : null}
            <StatusDot tone={fact.tone} label={fact.label} />
          </Fragment>
        ))}
      </div>
    </div>
  )
}
