import { cn } from '@/lib/cn'
import type { OutputEntry } from '@/session/types'

type OutputViewProps = {
  entry: OutputEntry
}

/** Plain terminal output (date, pwd, eggs, boot hand-off). */
export function OutputView({ entry }: OutputViewProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      {entry.lines.map((line, index) => (
        <p
          key={`${entry.id}-${index}`}
          className={cn(
            'ws-body whitespace-pre-wrap break-words',
            entry.tone === 'muted' ? 'text-muted' : 'text-paper',
          )}
        >
          {line}
        </p>
      ))}
    </div>
  )
}
