import { useCallback, useEffect, useRef, useState } from 'react'

import { TerminalPrompt, TerminalWindow } from '@/components/ui'
import { usePrefersReducedMotion, useTypewriter } from '@/hooks'

import {
  aboutEntries,
  introCommand,
  staticBiography,
} from './commandScript'
import type { AboutCommandId, TerminalCommandId } from './commandScript'
import { CommandDock } from './CommandDock'
import { TerminalActions } from './TerminalActions'
import { TranscriptBlock } from './TranscriptBlock'

const EMPTY_LINES: readonly string[] = []

/**
 * A visitor-driven terminal biography. `whoami` types itself on mount; the
 * remaining commands are real buttons. Only the newest run is live — every
 * earlier block renders from data, so one typewriter instance drives the
 * session and skip/replay stay deterministic.
 */
export function TerminalBiography() {
  const reducedMotion = usePrefersReducedMotion()

  const [ranIds, setRanIds] = useState<readonly TerminalCommandId[]>(() =>
    reducedMotion ? aboutEntries.map((entry) => entry.id) : [introCommand.id],
  )
  const [activeId, setActiveId] = useState<TerminalCommandId | null>(() =>
    reducedMotion ? null : introCommand.id,
  )
  const [status, setStatus] = useState('')

  const activeEntry = activeId
    ? aboutEntries.find((entry) => entry.id === activeId)
    : undefined

  const { output, isTyping, skip, restart } = useTypewriter({
    lines: activeEntry?.lines ?? EMPTY_LINES,
    speed: 14,
    startDelay: 280,
  })

  const transcriptRef = useRef<HTMLDivElement>(null)
  const nearBottomRef = useRef(false)

  const isNearBottom = useCallback(() => {
    const node = transcriptRef.current
    if (!node) {
      return true
    }

    return node.scrollHeight - node.scrollTop - node.clientHeight < 48
  }, [])

  const handleScroll = useCallback(() => {
    nearBottomRef.current = isNearBottom()
  }, [isNearBottom])

  const outputKey = output.join('\n')

  // Scroll only the transcript, never the page, and only when the visitor is
  // already reading at the bottom. Runs on the initial mount do nothing.
  useEffect(() => {
    const node = transcriptRef.current
    if (!node || !nearBottomRef.current) {
      return
    }

    node.scrollTop = node.scrollHeight
  }, [outputKey, ranIds, isTyping])

  const runCommand = useCallback(
    (id: AboutCommandId) => {
      nearBottomRef.current = isNearBottom()
      setRanIds((current) =>
        current.includes(id) ? current : [...current, id],
      )
      setActiveId(id)
      setStatus(`ran: ${id}`)
    },
    [isNearBottom],
  )

  const replay = useCallback(() => {
    nearBottomRef.current = isNearBottom()
    setRanIds(
      reducedMotion
        ? aboutEntries.map((entry) => entry.id)
        : [introCommand.id],
    )
    setActiveId(reducedMotion ? null : introCommand.id)
    setStatus('session replayed')
    restart()
  }, [isNearBottom, reducedMotion, restart])

  const entries = aboutEntries.filter((entry) => ranIds.includes(entry.id))

  return (
    <div className="min-w-0">
      <TerminalWindow
        title="about"
        label="Interactive terminal biography"
        bodyClassName="p-0"
        actions={
          <TerminalActions
            isTyping={isTyping}
            onSkip={skip}
            onReplay={replay}
          />
        }
      >
        <div
          ref={transcriptRef}
          role="log"
          aria-label="Terminal transcript"
          aria-live="off"
          tabIndex={0}
          onScroll={handleScroll}
          className="about-transcript min-h-[16rem] max-h-[22rem] overflow-y-auto px-4 py-4 text-micro sm:px-5 sm:text-small lg:max-h-[26rem]"
        >
          <div className="flex flex-col gap-4">
            {entries.map((entry) => (
              <TranscriptBlock
                key={entry.id}
                entry={entry}
                output={entry.id === activeId ? output : undefined}
                typing={entry.id === activeId && isTyping}
              />
            ))}

            {!isTyping ? (
              <TerminalPrompt>
                <span className="caret" aria-hidden="true" />
              </TerminalPrompt>
            ) : null}
          </div>
        </div>

        <CommandDock
          ranIds={ranIds}
          activeId={activeId}
          isTyping={isTyping}
          onRun={runCommand}
          onReplay={replay}
        />
      </TerminalWindow>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {status}
      </p>

      <div className="sr-only">
        <p>{staticBiography}</p>
      </div>
    </div>
  )
}
