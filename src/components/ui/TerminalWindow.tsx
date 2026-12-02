import type { ReactNode, Ref } from 'react'

import { cn } from '@/lib/cn'

type TerminalWindowProps = {
  title: string
  path?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Replaces the default body padding entirely when supplied. */
  bodyClassName?: string
  label?: string
  ref?: Ref<HTMLDivElement>
}

/**
 * CRT terminal chrome: title bar, three square status lights, optional path and
 * action slot, and a horizontally scrollable monospace body. Exposed as a
 * labelled region for assistive tech.
 */
export function TerminalWindow({
  title,
  path,
  actions,
  children,
  className,
  bodyClassName,
  label,
  ref,
}: TerminalWindowProps) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label ?? title}
      className={cn('panel flex min-w-0 flex-col bg-deep', className)}
    >
      <div className="flex min-w-0 items-center gap-3 border-b border-line px-3 py-2 sm:px-4">
        <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 bg-accent" />
          <span className="h-1.5 w-1.5 bg-line-strong" />
          <span className="h-1.5 w-1.5 bg-line-strong" />
        </span>

        <span className="label min-w-0 truncate text-paper">{title}</span>

        {path || actions ? (
          <span className="ml-auto flex min-w-0 items-center gap-3">
            {path ? (
              <span className="min-w-0 truncate text-micro text-muted">
                {path}
              </span>
            ) : null}
            {actions ? (
              <span className="flex shrink-0 items-center gap-1">
                {actions}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'min-w-0 overflow-x-auto font-mono text-small text-paper',
          bodyClassName ?? 'p-4 sm:p-5',
        )}
      >
        {children}
      </div>
    </div>
  )
}
