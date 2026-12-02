import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type TagProps = {
  tone?: 'default' | 'accent' | 'muted'
  className?: string
  children: ReactNode
}

const toneClass = {
  default: 'border-line text-paper bg-paper/[0.03]',
  accent: 'border-accent/50 text-accent bg-accent/[0.06]',
  muted: 'border-line/70 text-muted',
} as const

/** Bordered micro label for stack chips and metadata. */
export function Tag({ tone = 'default', className, children }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center border px-2 py-0.5 font-mono text-micro uppercase leading-none tracking-[0.12em]',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
