import { ArrowUp } from 'lucide-react'

import { copyright, footerColophon, navItems } from '@/data/site'
import { sectionHref } from '@/lib/navigation'
import { TerminalWindow } from '@/components/ui'

const currentYear = new Date().getFullYear()

const sourceUrl = 'https://github.com/dcjc10/RetroRepo.io'

const systemLines = [
  { key: 'build', value: footerColophon[0].value },
  { key: 'hosting', value: footerColophon[1].value },
  { key: 'tracking', value: footerColophon[2].value },
] as const

export function SiteFooter() {
  return (
    <footer className="section-rule">
      <div className="container-ws py-12 sm:py-16">
        <TerminalWindow
          title="SYS.SHUTDOWN"
          path="~/retrorepo"
          bodyClassName="p-4 sm:p-6"
        >
          <dl className="flex flex-col gap-1.5">
            {systemLines.map((row) => (
              <div
                key={row.key}
                className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
              >
                <dt className="shrink-0 text-muted">{row.key}</dt>
                <dd className="min-w-0 break-words">
                  <span className="text-line-strong" aria-hidden="true">
                    :::
                  </span>{' '}
                  {row.value}
                </dd>
              </div>
            ))}

            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <dt className="shrink-0 text-muted">source</dt>
              <dd className="min-w-0 break-words">
                <span className="text-line-strong" aria-hidden="true">
                  :::
                </span>{' '}
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                >
                  github.com/dcjc10/RetroRepo.io
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          </dl>

          <p className="mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-small text-paper">
            <span className="text-accent" aria-hidden="true">
              &gt;
            </span>
            <span>connection closed — thanks for scrolling.</span>
            <span className="caret" aria-hidden="true" />
          </p>
        </TerminalWindow>

        <p
          aria-hidden="true"
          className="mt-10 select-none break-words font-display text-display-l font-semibold uppercase leading-[0.9] tracking-[-0.03em] text-paper sm:mt-12"
        >
          JAYCEE DELA CRUZ
        </p>

        <div className="mt-8 flex flex-col gap-6 border-t border-line pt-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-4 gap-y-2">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={sectionHref(item.id)}
                      className="font-mono text-micro uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="font-mono text-micro text-muted">
              © {currentYear} {copyright.holder}
            </p>
          </div>

          <a
            href="#top"
            className="inline-flex w-fit items-center gap-2 font-mono text-micro uppercase tracking-[0.12em] text-accent transition-colors hover:text-paper"
          >
            <ArrowUp size={12} aria-hidden="true" />
            back to top
          </a>
        </div>

        <p className="mt-6 font-mono text-small text-muted">
          Still building. Still inspecting the output.
        </p>
      </div>
    </footer>
  )
}
