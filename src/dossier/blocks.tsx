import type { CSSProperties } from 'react'

import { cn } from '@/lib/cn'

import type { DossierBlock } from './docModel'

type DossierBlockViewProps = {
  block: DossierBlock
  /** 1 unless the paginator had to scale this block to fit its own page. */
  scale?: number
  clipped?: boolean
}

/**
 * One measured block. The clone layer and the visible page render the same
 * component so block heights measured off-screen match the real page exactly.
 */
export function DossierBlockView({
  block,
  scale = 1,
  clipped = false,
}: DossierBlockViewProps) {
  const style: CSSProperties | undefined =
    scale < 1 ? { fontSize: `${scale}em` } : undefined

  return (
    <div
      className={cn(
        'dossier-block',
        `dossier-block--${block.kind}`,
        clipped && 'dossier-block--clipped',
      )}
      data-block=""
      data-block-kind={block.kind}
      style={style}
    >
      <BlockBody block={block} />
    </div>
  )
}

function BlockTitle({ children }: { children: string }) {
  return <h3 className="dossier-block-title">{children}</h3>
}

function BlockBody({ block }: { block: DossierBlock }) {
  switch (block.kind) {
    case 'paragraph':
      return <p className="dossier-text">{block.text}</p>

    case 'prose':
      return (
        <>
          <BlockTitle>{block.title}</BlockTitle>
          <p className="dossier-text">{block.text}</p>
        </>
      )

    case 'bullets':
      return (
        <>
          {block.title ? <BlockTitle>{block.title}</BlockTitle> : null}
          <ul className="dossier-bullets">
            {block.items.map((item, index) => (
              <li key={`${index}-${item}`}>
                <span className="dossier-bullet" aria-hidden="true">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </>
      )

    case 'pairs':
      return (
        <>
          {block.title ? <BlockTitle>{block.title}</BlockTitle> : null}
          <dl className="dossier-pairs">
            {block.pairs.map((pair, index) => (
              <div className="dossier-pair" key={`${pair.label}-${index}`}>
                <dt className="dossier-pair-label">{pair.label}</dt>
                <dd className="dossier-pair-value">{pair.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )

    case 'challenges':
      return (
        <>
          <p className="dossier-kicker">problem</p>
          <p className="dossier-text">{block.problem}</p>
          <p className="dossier-kicker dossier-kicker--solution">solution</p>
          <p className="dossier-text">{block.solution}</p>
        </>
      )

    case 'tags':
      return (
        <>
          {block.title ? <BlockTitle>{block.title}</BlockTitle> : null}
          <ul className="dossier-tags">
            {block.items.map((item, index) => (
              <li className="dossier-tag" key={`${index}-${item}`}>
                {item}
              </li>
            ))}
          </ul>
        </>
      )

    case 'pre':
      return (
        <>
          <div className="dossier-pre-wrap">
            <pre className="dossier-pre">{block.text}</pre>
          </div>
          <p className="dossier-caption">{block.caption}</p>
        </>
      )

    case 'timeline':
      return (
        <article className="dossier-timeline">
          <p className="dossier-timeline-period">{block.period}</p>
          <h3 className="dossier-timeline-title">{block.title}</h3>
          <p className="dossier-timeline-org">{block.org}</p>
          <p className="dossier-text dossier-timeline-detail">{block.detail}</p>
        </article>
      )

    case 'links':
      return (
        <>
          {block.title ? <BlockTitle>{block.title}</BlockTitle> : null}
          <ul className="dossier-links">
            {block.links.map((link, index) => (
              <li key={`${link.label}-${index}`}>
                {link.href ? (
                  <a
                    className="dossier-link"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{link.label}</span>
                    <span aria-hidden="true">↗</span>
                    <span className="dossier-sr">
                      {' '}
                      (opens in a new tab)
                    </span>
                  </a>
                ) : (
                  <span className="dossier-link dossier-link--muted">
                    <span>{link.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{link.note}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )

    case 'note':
      return <p className="dossier-note">{block.text}</p>
  }
}
