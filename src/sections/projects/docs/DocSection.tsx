import type { ReactNode } from 'react'

type DocSectionProps = {
  id: string
  /** 1-based position in the document order. */
  index: number
  label: string
  children: ReactNode
}

/**
 * One numbered section of the project dossier. The number is document order,
 * not decoration; the hairline and accent rail do the structural work.
 */
export function DocSection({ id, index, label, children }: DocSectionProps) {
  const number = String(index).padStart(2, '0')

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-line pt-8"
    >
      <p className="font-mono text-micro uppercase tracking-[0.16em] text-accent">
        {number} / {label}
      </p>

      <h2
        id={`${id}-title`}
        className="mt-3 max-w-[var(--measure)] font-display text-heading text-paper"
      >
        {label}
      </h2>

      <div className="mt-5 min-w-0">{children}</div>
    </section>
  )
}
