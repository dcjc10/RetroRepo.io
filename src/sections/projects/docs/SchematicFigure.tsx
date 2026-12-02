import { ScreenReaderText } from '@/components/ui'

import type { SchematicFigure as SchematicFigureData } from './figures'

type SchematicFigureProps = {
  figure: SchematicFigureData
  /** 0-based position; the tab and label use 1-based numbering. */
  index: number
  onOpen: () => void
}

/**
 * Vintage-monitor frame for an ASCII schematic. The ASCII scrolls inside the
 * screen, never the page; a short overlay button provides the enlarge action
 * without folding the diagram text into its accessible name.
 */
export function SchematicFigure({
  figure,
  index,
  onOpen,
}: SchematicFigureProps) {
  const position = index + 1
  const tag = `FIG.${String(position).padStart(2, '0')}`
  const captionId = `figure-caption-${figure.id}`
  const altId = `figure-description-${figure.id}`

  return (
    <figure
      aria-labelledby={captionId}
      aria-describedby={altId}
      className="min-w-0"
    >
      <div className="border border-line bg-deep p-2 transition-colors focus-within:border-accent hover:border-accent/60">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
          <span className="inline-flex items-center border-l-2 border-accent px-2 py-0.5 font-mono text-micro uppercase tracking-[0.14em] text-accent">
            {tag}
          </span>
          <span className="font-mono text-micro uppercase tracking-[0.12em] text-muted">
            CRT · 80x24 · SCHEMATIC
          </span>
        </div>

        <div className="relative block border border-line bg-[#080808]">
          <div className="block overflow-x-auto p-3 pb-8 sm:p-4 sm:pb-9">
            <pre
              className="w-max whitespace-pre font-mono text-micro leading-tight text-paper"
              aria-hidden="true"
            >{figure.ascii}</pre>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.focus()
              onOpen()
            }}
            aria-describedby={altId}
            className="absolute inset-0 z-[2] flex cursor-zoom-in items-end justify-end p-2 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="pointer-events-none bg-[#080808] px-1.5 py-0.5 font-mono text-micro uppercase tracking-[0.14em] text-accent print:hidden">
              enlarge
            </span>
            <ScreenReaderText>
              {' '}
              figure {position}: {figure.caption}
            </ScreenReaderText>
          </button>

          <span className="proj-crt-scanlines" aria-hidden="true" />
        </div>
      </div>

      <p id={altId} className="sr-only">
        {figure.alt}
      </p>

      <figcaption id={captionId} className="mt-2 text-micro text-muted">
        <span className="text-paper">{figure.label}</span> · {figure.caption}
      </figcaption>
    </figure>
  )
}
