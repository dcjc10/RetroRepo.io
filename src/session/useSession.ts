import { useCallback, useRef, useState } from 'react'

import {
  COMMAND_SUMMARIES,
  MAX_ENTRIES,
  MAX_HISTORY,
  PROJECT_IDS,
  VIEW_BY_COMMAND,
  VIEW_SUMMARIES,
  PWD_OUTPUT,
  dossierCommand,
  dossierLabel,
  eggOutput,
  findProject,
  formatDateLines,
  resolveCommand,
  suggestCommand,
} from './commands'
import type {
  DossierTarget,
  Entry,
  EntryDraft,
  ErrorEntry,
  ViewId,
} from './types'

export type Session = {
  entries: Entry[]
  history: readonly string[]
  activeView: ViewId | null
  live: { id: number; message: string }
  /** Bumped on every reset so consumers can drop transient input state. */
  sessionEpoch: number
  /** Bumped when the prompt should drop its text (reset or a deck hotkey). */
  promptEpoch: number
  run: (raw: string) => void
  reset: () => void
  clearPrompt: () => void
  openDossier: (target: DossierTarget) => void
  noteDossierClosed: (target: DossierTarget) => void
  reportUnknownPath: (path: string) => void
  clearUnknownPath: () => void
  returnHome: () => void
  announce: (message: string) => void
}

type UseSessionOptions = {
  openDossier: (target: DossierTarget) => void
  replayBoot: () => void
  goHome: () => void
}

function sameTarget(a: DossierTarget, b: DossierTarget): boolean {
  if (a.kind !== b.kind) {
    return false
  }

  if (a.kind === 'about' || b.kind === 'about') {
    return true
  }

  return a.projectId === b.projectId
}

function whoamiEntry(id: number): Entry {
  return {
    id,
    kind: 'view',
    command: 'whoami',
    summary: VIEW_SUMMARIES.identity,
    view: 'identity',
  }
}

/**
 * Owns the console log, command history and live-region message. The hook is
 * mounted once in App, above the router-derived dossier overlays, so opening
 * or closing a dossier never touches the session.
 */
export function useSession({
  openDossier: navigateToDossier,
  replayBoot,
  goHome,
}: UseSessionOptions): Session {
  const idRef = useRef(1)
  const lastUnknownRef = useRef<string | null>(null)

  const [entries, setEntries] = useState<Entry[]>(() => [whoamiEntry(0)])
  const [history, setHistory] = useState<string[]>([])
  const [live, setLive] = useState({ id: 0, message: '' })
  const [sessionEpoch, setSessionEpoch] = useState(0)
  const [promptEpoch, setPromptEpoch] = useState(0)

  /** Drops whatever the prompt holds without touching the log. */
  const clearPrompt = useCallback(() => {
    setPromptEpoch((current) => current + 1)
  }, [])

  const announce = useCallback((message: string) => {
    setLive((current) => ({ id: current.id + 1, message }))
  }, [])

  const appendEntry = useCallback((draft: EntryDraft) => {
    const entry = { ...draft, id: idRef.current } as Entry
    idRef.current += 1

    setEntries((previous) => [...previous, entry].slice(-MAX_ENTRIES))
  }, [])

  const appendOutput = useCallback(
    (
      command: string,
      lines: readonly string[],
      summary: string,
      tone: 'paper' | 'muted' = 'paper',
    ) => {
      appendEntry({ kind: 'output', command, lines, summary, tone })
    },
    [appendEntry],
  )

  /**
   * Returns the console to its resting state: one fresh whoami entry (a new id
   * so the entry animation replays), no history, and no route de-dup memory.
   * Never navigates or closes a dossier, so a deep-linked window stays open.
   */
  const reset = useCallback(() => {
    const entry = whoamiEntry(idRef.current)
    idRef.current += 1

    setEntries([entry])
    setHistory([])
    lastUnknownRef.current = null
    announce('Session reset')
    setSessionEpoch((current) => current + 1)
    setPromptEpoch((current) => current + 1)
  }, [announce])

  const openDossier = useCallback(
    (target: DossierTarget) => {
      const label = dossierLabel(target)

      appendEntry({
        kind: 'open',
        command: dossierCommand(target),
        target,
        closed: false,
        summary: 'dossier opened',
      })
      announce(`Opened ${label} dossier`)
      navigateToDossier(target)
    },
    [announce, appendEntry, navigateToDossier],
  )

  const noteDossierClosed = useCallback(
    (target: DossierTarget) => {
      const label = dossierLabel(target)
      const fallbackEntry: Entry = {
        id: idRef.current,
        kind: 'open',
        command: dossierCommand(target),
        target,
        closed: true,
        summary: 'dossier closed',
      }

      setEntries((previous) => {
        let matchIndex = -1

        for (let index = previous.length - 1; index >= 0; index -= 1) {
          const entry = previous[index]

          if (
            entry.kind === 'open' &&
            !entry.closed &&
            sameTarget(entry.target, target)
          ) {
            matchIndex = index
            break
          }
        }

        if (matchIndex === -1) {
          return [...previous, fallbackEntry].slice(-MAX_ENTRIES)
        }

        const matched = previous[matchIndex]

        if (matched.kind !== 'open') {
          return previous
        }

        const next = previous.slice()
        next[matchIndex] = {
          ...matched,
          closed: true,
          summary: 'dossier closed',
        }

        return next
      })

      // The fallback id is consumed even when an existing entry is updated;
      // ids only need to move forward, never to be contiguous.
      idRef.current += 1
      announce(`Closed ${label} dossier`)
    },
    [announce],
  )

  const reportUnknownPath = useCallback(
    (path: string) => {
      if (lastUnknownRef.current === path) {
        return
      }

      lastUnknownRef.current = path

      const entry: ErrorEntry = {
        id: idRef.current,
        kind: 'error',
        command: path,
        summary: 'route error',
        message: `no module mounted at ${path}`,
        hints: [],
        action: 'home',
        path,
      }
      idRef.current += 1

      setEntries((previous) => [...previous, entry].slice(-MAX_ENTRIES))
      announce(`No module mounted at ${path}`)
    },
    [announce],
  )

  const clearUnknownPath = useCallback(() => {
    lastUnknownRef.current = null
  }, [])

  const returnHome = useCallback(() => {
    announce('Returned home')
    goHome()
  }, [announce, goHome])

  const run = useCallback(
    (raw: string) => {
      const command = raw.trim().replace(/\s+/g, ' ')

      if (!command) {
        return
      }

      setHistory((previous) => [
        ...previous.slice(-(MAX_HISTORY - 1)),
        command,
      ])

      // A path typed or replayed from a 404 entry resolves as a route error,
      // not as an unknown shell command.
      if (command.startsWith('/')) {
        appendEntry({
          kind: 'error',
          command,
          summary: 'route error',
          message: `no module mounted at ${command}`,
          hints: [],
          action: 'home',
          path: command,
        })
        announce(`No module mounted at ${command}`)
        return
      }

      const argv = command.split(' ')
      const resolved = resolveCommand(argv)

      if (!resolved) {
        appendEntry({
          kind: 'error',
          command,
          summary: 'command not found',
          message: `command not found: ${command}`,
          hints: [],
          suggestion: suggestCommand(argv[0] ?? command) ?? undefined,
          action: 'help',
        })
        announce(`Command not found: ${command}`)
        return
      }

      const view = VIEW_BY_COMMAND[resolved.name]

      if (view) {
        appendEntry({
          kind: 'view',
          command,
          view,
          summary: VIEW_SUMMARIES[view],
        })
        announce(`Ran ${command}`)
        return
      }

      switch (resolved.name) {
        case 'open': {
          const projectId = resolved.args[0]?.toLowerCase()

          if (!projectId) {
            appendEntry({
              kind: 'error',
              command,
              summary: 'invalid project',
              message: 'open: missing project id',
              hints: [`valid ids: ${PROJECT_IDS.join(', ')}`],
            })
            announce('Missing project id')
            return
          }

          const project = findProject(projectId)

          if (!project) {
            appendEntry({
              kind: 'error',
              command,
              summary: 'invalid project',
              message: `open: unknown project: ${projectId}`,
              hints: [`valid ids: ${PROJECT_IDS.join(', ')}`],
            })
            announce(`Unknown project: ${projectId}`)
            return
          }

          openDossier({ kind: 'project', projectId: project.id })
          return
        }

        case 'clear':
          reset()
          return

        case 'boot':
          announce('Replaying boot sequence')
          replayBoot()
          return

        case 'date':
          appendOutput(command, formatDateLines(), COMMAND_SUMMARIES.date)
          announce(`Ran ${command}`)
          return

        case 'pwd':
          appendOutput(command, [PWD_OUTPUT], COMMAND_SUMMARIES.pwd)
          announce(`Ran ${command}`)
          return

        case 'sudo':
        case 'rm':
        case 'exit':
        case 'cd':
          appendOutput(
            command,
            eggOutput(resolved.name),
            COMMAND_SUMMARIES[resolved.name],
          )
          announce(`Ran ${command}`)
          return
      }
    },
    [
      announce,
      appendEntry,
      appendOutput,
      openDossier,
      replayBoot,
      reset,
    ],
  )

  const newest = entries.length > 0 ? entries[entries.length - 1] : null
  const activeView = newest?.kind === 'view' ? newest.view : null

  return {
    entries,
    history,
    activeView,
    live,
    sessionEpoch,
    promptEpoch,
    run,
    reset,
    clearPrompt,
    openDossier,
    noteDossierClosed,
    reportUnknownPath,
    clearUnknownPath,
    returnHome,
    announce,
  }
}
