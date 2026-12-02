import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type SectionHeaderProps = {
  index: string
  label: string
  title: string
  note?: ReactNode
  id?: string
  className?: string
}

/**
 * Industrial section head: indexed rail, display title, and an optional note
 * constrained to the reading measure. The title owns the supplied `id` so the
 * section's `aria-labelledby` can point at it.
 */
export function SectionHeader({
  index,
  label,
  title,
  note,
  id,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn('mb-8 min-w-0 sm:mb-10', className)}>
      <div className="flex items-center gap-3">
        <span className="shrink-0 font-mono text-micro uppercase tracking-[0.16em] text-accent">
          [{index}]
        </span>
        <span className="label shrink-0">{label}</span>
        <span className="h-px min-w-4 flex-1 bg-line" aria-hidden="true" />
      </div>

      <h2
        id={id}
        className="mt-3 max-w-[var(--measure)] font-display text-display-m text-paper"
      >
        {title}
      </h2>

      {note ? (
        <div className="mt-3 max-w-[var(--measure)] text-small text-muted">
          {note}
        </div>
      ) : null}
    </header>
  )
}
