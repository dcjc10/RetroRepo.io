import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { StatusDot } from './StatusDot'

type PanelElement = 'div' | 'section' | 'article' | 'aside'

type PanelProps = {
  as?: PanelElement
  title?: string
  code?: string
  status?: 'ok' | 'warn' | 'idle'
  footer?: ReactNode
  className?: string
  children: ReactNode
}

const statusTone = {
  ok: 'ok',
  warn: 'warn',
  idle: 'muted',
} as const

/**
 * Workstation surface: sharp panel with a compact command header, padded
 * body, and an optional footer row. Every part is separated by a hairline.
 */
export function Panel({
  as: Component = 'div',
  title,
  code,
  status,
  footer,
  className,
  children,
}: PanelProps) {
  const hasHeader = Boolean(title || code || status)

  return (
    <Component className={cn('panel flex min-w-0 flex-col', className)}>
      {hasHeader ? (
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          {code ? (
            <span className="shrink-0 font-mono text-micro uppercase tracking-[0.14em] text-accent">
              {code}
            </span>
          ) : null}
          {title ? (
            <span className="label min-w-0 truncate text-paper">{title}</span>
          ) : null}
          {status ? (
            <span className="ml-auto shrink-0">
              <StatusDot tone={statusTone[status]} />
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="min-w-0 flex-1 p-4 sm:p-5">{children}</div>

      {footer ? (
        <div className="border-t border-line px-4 py-2.5">{footer}</div>
      ) : null}
    </Component>
  )
}
