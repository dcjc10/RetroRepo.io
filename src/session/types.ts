/**
 * Session model for the single-screen workstation console.
 *
 * Entries are plain data so the log can be rendered deterministically from
 * React state and survives route changes (the console is never remounted by
 * the dossier overlays).
 */

export type ViewId =
  | 'identity'
  | 'projects'
  | 'stack'
  | 'timeline'
  | 'contact'
  | 'help'

export type DossierTarget =
  | { kind: 'about' }
  | { kind: 'project'; projectId: string }

export type EntryBase = {
  id: number
  /** Echoed after the prompt symbol; also the command a collapsed row re-runs. */
  command: string
  /** One-line caption shown when the entry is collapsed. */
  summary: string
}

export type ViewEntry = EntryBase & {
  kind: 'view'
  view: ViewId
}

export type OutputEntry = EntryBase & {
  kind: 'output'
  lines: readonly string[]
  tone?: 'paper' | 'muted'
}

export type OpenEntry = EntryBase & {
  kind: 'open'
  target: DossierTarget
  closed: boolean
}

export type ErrorEntry = EntryBase & {
  kind: 'error'
  message: string
  hints: readonly string[]
  suggestion?: string
  action?: 'help' | 'home'
  /** Present on route errors so they can be de-duplicated. */
  path?: string
}

export type Entry = ViewEntry | OutputEntry | OpenEntry | ErrorEntry

/** Draft entries omit the generated id. */
export type EntryDraft =
  | Omit<ViewEntry, 'id'>
  | Omit<OutputEntry, 'id'>
  | Omit<OpenEntry, 'id'>
  | Omit<ErrorEntry, 'id'>

/** Callbacks every view receives; views never reach into the router. */
export type SessionActions = {
  run: (command: string) => void
  openDossier: (target: DossierTarget) => void
  returnHome: () => void
  announce: (message: string) => void
}

export type CommandSpec = {
  name: string
  aliases: readonly string[]
  summary: string
  description: string
}
