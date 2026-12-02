import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type TechnicalRowProps = {
  label: string
  value: ReactNode
  className?: string
}

/**
 * Two-column spec row with `dl` semantics and a hairline divider. Self-contained
 * so rows can be placed anywhere without a wrapping list.
 */
export function TechnicalRow({ label, value, className }: TechnicalRowProps) {
  return (
    <dl
      className={cn(
        'grid grid-cols-[minmax(5.5rem,0.4fr)_minmax(0,1fr)] gap-x-3 gap-y-1 border-t border-line py-2.5 first:border-t-0 sm:gap-x-4',
        className,
      )}
    >
      <dt className="label pt-0.5">{label}</dt>
      <dd className="min-w-0 break-words text-small text-paper">{value}</dd>
    </dl>
  )
}
