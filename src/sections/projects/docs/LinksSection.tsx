import { ArrowUpRight } from 'lucide-react'

import { ScreenReaderText } from '@/components/ui'
import type { Project } from '@/data/types'

type LinksSectionProps = {
  project: Project
}

/**
 * Only real, published links are rendered as anchors. Private source stays a
 * statement with an explanation, never a synthetic URL.
 */
export function LinksSection({ project }: LinksSectionProps) {
  return (
    <div className="min-w-0">
      <ul className="max-w-[72ch] border-t border-line">
        {project.externalLinks.map((link) => (
          <li key={link.href} className="border-b border-line">
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-11 flex-wrap items-center justify-between gap-2 py-3 text-paper transition-colors hover:text-accent"
            >
              <span className="min-w-0 break-words font-mono text-small">
                {link.label}
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 font-mono text-micro uppercase tracking-[0.12em] text-muted group-hover:text-accent">
                external
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
              <ScreenReaderText> (opens in a new tab)</ScreenReaderText>
            </a>
          </li>
        ))}
      </ul>

      {project.links.sourcePrivate ? (
        <div className="mt-8 max-w-[72ch] border border-line bg-panel px-4 py-4">
          <p className="label">private source</p>
          <p className="mt-2 text-small text-muted">
            The source for {project.name} is private. A walkthrough on request is
            the review path; no public repository URL is published in this
            record.
          </p>
        </div>
      ) : null}

      {project.links.livePending ? (
        <p className="mt-5 max-w-[72ch] text-micro text-muted">
          Live deployment is pending for {project.name}. This record does not
          publish a live URL until the deployment exists.
        </p>
      ) : null}
    </div>
  )
}
