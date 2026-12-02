import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type TerminalPromptProps = {
  children: ReactNode
  symbol?: string
  tone?: 'accent' | 'muted'
  className?: string
}

/** Inline `$ command` prompt used throughout the terminal sections. */
export function TerminalPrompt({
  children,
  symbol = '$',
  tone = 'accent',
  className,
}: TerminalPromptProps) {
  return (
    <span className={cn('inline-flex items-baseline gap-2 font-mono', className)}>
      <span
        className={tone === 'accent' ? 'text-accent' : 'text-muted'}
        aria-hidden="true"
      >
        {symbol}
      </span>
      <span className="text-paper">{children}</span>
    </span>
  )
}
