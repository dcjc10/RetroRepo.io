import { RotateCcw } from 'lucide-react'

import { CommandButton, MonoButton } from '@/components/ui'

import { aboutCommands } from './commandScript'
import type { AboutCommandId, TerminalCommandId } from './commandScript'

type CommandDockProps = {
  ranIds: readonly TerminalCommandId[]
  activeId: TerminalCommandId | null
  isTyping: boolean
  onRun: (id: AboutCommandId) => void
  onReplay: () => void
}

/**
 * The command palette under the transcript. Buttons stay mounted after their
 * command runs so focus is never moved; they simply become disabled and read
 * `ran`. Once every command has run the palette is replaced by a single replay
 * action and a note that the session is complete.
 */
export function CommandDock({
  ranIds,
  activeId,
  isTyping,
  onRun,
  onReplay,
}: CommandDockProps) {
  const allRan = aboutCommands.every((command) =>
    ranIds.includes(command.id),
  )

  if (allRan) {
    return (
      <div className="border-t border-line px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <MonoButton
            size="md"
            onClick={onReplay}
            icon={<RotateCcw size={16} aria-hidden="true" />}
          >
            replay
          </MonoButton>

          <p className="font-mono text-micro text-muted">
            All commands have run. This session is complete.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-line px-4 py-3 sm:px-5">
      <p className="label">run a command</p>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {aboutCommands.map((command) => {
          const ran = ranIds.includes(command.id)

          return (
            <CommandButton
              key={command.id}
              command={command.command}
              description={ran ? 'ran' : command.description}
              onSelect={() => onRun(command.id)}
              active={!ran && isTyping && activeId === command.id}
              disabled={ran}
            />
          )
        })}
      </div>
    </div>
  )
}
