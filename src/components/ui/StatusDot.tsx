import { cn } from '@/lib/cn'

type StatusDotProps = {
  tone?: 'ok' | 'accent' | 'warn' | 'muted'
  label?: string
  pulse?: boolean
  className?: string
}

const toneClass = {
  ok: '',
  accent: 'status-dot--accent',
  warn: 'status-dot--warn',
  muted: 'status-dot--muted',
} as const

/** 6px square status indicator with an optional uppercase micro label. */
export function StatusDot({
  tone = 'ok',
  label,
  pulse = false,
  className,
}: StatusDotProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span
        className={cn(
          'status-dot',
          toneClass[tone],
          pulse && 'motion-safe:animate-pulse',
        )}
        aria-hidden="true"
      />
      {label ? <span className="label">{label}</span> : null}
    </span>
  )
}
