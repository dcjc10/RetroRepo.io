import { TerminalPrompt } from '@/components/ui'

import type { TerminalEntry } from './commandScript'

type TranscriptBlockProps = {
  entry: TerminalEntry
  /** Live typewriter output; omitted for completed blocks. */
  output?: readonly string[]
  typing?: boolean
}

/**
 * One `$ command` plus its output. Untyped lines occupy their final height as
 * blank space so the transcript never jumps while characters arrive.
 */
export function TranscriptBlock({
  entry,
  output,
  typing = false,
}: TranscriptBlockProps) {
  const lines = output ?? entry.lines

  return (
    <div className="about-block">
      <TerminalPrompt>
        {entry.command}
        {typing ? (
          <span className="caret ml-1.5" aria-hidden="true" />
        ) : null}
      </TerminalPrompt>

      <div className="mt-1.5 space-y-0.5">
        {lines.map((line, index) => (
          <p
            key={`${entry.id}-${index}`}
            className="whitespace-pre-wrap break-words"
          >
            {line || '\u00A0'}
          </p>
        ))}
      </div>
    </div>
  )
}
