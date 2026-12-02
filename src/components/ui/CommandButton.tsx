import { cn } from '@/lib/cn'

type CommandButtonProps = {
  command: string
  description?: string
  onSelect: () => void
  active?: boolean
  disabled?: boolean
  className?: string
}

/**
 * A terminal row that is a real button: `$ command` with an optional muted
 * description, accent hover state, and `aria-pressed` when toggled.
 */
export function CommandButton({
  command,
  description,
  onSelect,
  active,
  disabled = false,
  className,
}: CommandButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        'group flex w-full flex-col items-start gap-1 border border-line px-3 py-2.5 text-left transition-colors',
        'hover:border-accent/80 hover:bg-accent/[0.06]',
        active && 'border-accent bg-accent/[0.08]',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      <span className="font-mono text-small text-paper">
        <span className="text-accent" aria-hidden="true">
          $
        </span>{' '}
        {command}
      </span>

      {description ? (
        <span className="font-mono text-micro text-muted">{description}</span>
      ) : null}
    </button>
  )
}
