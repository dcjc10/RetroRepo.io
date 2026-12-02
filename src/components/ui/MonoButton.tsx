import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type MonoButtonProps = {
  href?: string
  onClick?: () => void
  variant?: 'solid' | 'ghost' | 'outline'
  size?: 'sm' | 'md'
  children: ReactNode
  icon?: ReactNode
  external?: boolean
  className?: string
}

const variantClass = {
  solid:
    'border-accent bg-accent text-deep hover:border-accent-dim hover:bg-accent-dim',
  ghost:
    'border-transparent bg-transparent text-paper hover:text-accent',
  outline:
    'border-line bg-transparent text-paper hover:border-accent hover:text-accent',
} as const

const sizeClass = {
  sm: 'h-8 gap-1.5 px-3 text-micro',
  md: 'h-10 gap-2 px-4 text-small',
} as const

/**
 * Sharp, monospace action. Renders an anchor when `href` is present, otherwise
 * a real button. Never full-width; solid orange is reserved for a primary CTA.
 */
export function MonoButton({
  href,
  onClick,
  variant = 'outline',
  size = 'md',
  children,
  icon,
  external = false,
  className,
}: MonoButtonProps) {
  const classes = cn(
    'inline-flex w-auto items-center justify-center border font-mono uppercase leading-none tracking-[0.1em] transition-colors',
    'disabled:pointer-events-none disabled:opacity-50',
    variantClass[variant],
    sizeClass[size],
    className,
  )

  const content = (
    <>
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span>{children}</span>
      {external && href ? (
        <span className="sr-only"> (opens in a new tab)</span>
      ) : null}
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={classes}
        {...(external
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {content}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  )
}
