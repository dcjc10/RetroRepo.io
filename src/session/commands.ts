import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { skillCategories } from '@/data/skills'
import { timeline } from '@/data/timeline'

import type { CommandSpec, DossierTarget, ViewId } from './types'

export type CommandName =
  | 'whoami'
  | 'projects'
  | 'stack'
  | 'timeline'
  | 'contact'
  | 'help'
  | 'open'
  | 'clear'
  | 'boot'
  | 'date'
  | 'pwd'
  | 'sudo'
  | 'rm'
  | 'exit'
  | 'cd'

export type ResolvedCommand = {
  name: CommandName
  args: readonly string[]
}

/** Single-token aliases, all compared in lower case. */
const ALIASES: Readonly<Record<string, CommandName>> = {
  whoami: 'whoami',
  about: 'whoami',
  projects: 'projects',
  ls: 'projects',
  stack: 'stack',
  skills: 'stack',
  timeline: 'timeline',
  contact: 'contact',
  connect: 'contact',
  help: 'help',
  '?': 'help',
  open: 'open',
  clear: 'clear',
  cls: 'clear',
  boot: 'boot',
  date: 'date',
  pwd: 'pwd',
  sudo: 'sudo',
  rm: 'rm',
  exit: 'exit',
  cd: 'cd',
}

/** Every command and alias the suggestion matcher considers. */
const SUGGESTION_TOKENS = Object.keys(ALIASES)

/** Canonical commands, used by the help index and edit-distance hints. */
export const COMMANDS: readonly CommandSpec[] = [
  {
    name: 'whoami',
    aliases: ['about'],
    summary: 'identity',
    description: 'identity & bio',
  },
  {
    name: 'projects',
    aliases: ['ls', 'ls projects'],
    summary: 'records',
    description: 'project records',
  },
  {
    name: 'stack',
    aliases: ['skills', 'cat stack'],
    summary: 'skill groups',
    description: 'six skill groups',
  },
  {
    name: 'timeline',
    aliases: [],
    summary: 'milestones',
    description: 'three milestones',
  },
  {
    name: 'contact',
    aliases: ['connect'],
    summary: 'channels',
    description: 'email, github, live',
  },
  {
    name: 'help',
    aliases: ['?'],
    summary: 'commands',
    description: 'this index',
  },
  {
    name: 'open',
    aliases: [],
    summary: 'dossier',
    description: 'open a project dossier',
  },
  {
    name: 'clear',
    aliases: ['cls'],
    summary: 'reset to whoami',
    description: 'reset to whoami',
  },
  {
    name: 'boot',
    aliases: [],
    summary: 'replay startup',
    description: 'replay startup',
  },
  {
    name: 'date',
    aliases: [],
    summary: 'live clock',
    description: 'local date & time',
  },
  {
    name: 'pwd',
    aliases: [],
    summary: '~/portfolio',
    description: 'current mount',
  },
  {
    name: 'sudo',
    aliases: [],
    summary: 'not in sudoers',
    description: 'not in the sudoers file',
  },
  {
    name: 'rm',
    aliases: [],
    summary: 'read-only',
    description: 'read-only storage',
  },
  {
    name: 'exit',
    aliases: [],
    summary: 'no exit',
    description: 'there is no exit',
  },
  {
    name: 'cd',
    aliases: [],
    summary: 'already home',
    description: 'already at ~',
  },
]

export const COMMAND_SUMMARIES: Readonly<Record<CommandName, string>> =
  Object.fromEntries(COMMANDS.map((command) => [command.name, command.summary])) as Record<
    CommandName,
    string
  >

/** Derived so the count follows the profile data rather than a literal. */
export const CONTACT_CHANNEL_COUNT = [
  profile.email,
  profile.github,
  profile.capmatchLive,
].filter(Boolean).length

export const VIEW_SUMMARIES: Readonly<Record<ViewId, string>> = {
  identity: 'identity',
  projects: `${projects.length} records`,
  stack: `${skillCategories.length} skill groups`,
  timeline: `${timeline.length} milestones`,
  contact: `${CONTACT_CHANNEL_COUNT} channels`,
  help: '8 commands',
}

export const VIEW_BY_COMMAND: Readonly<
  Partial<Record<CommandName, ViewId>>
> = {
  whoami: 'identity',
  projects: 'projects',
  stack: 'stack',
  timeline: 'timeline',
  contact: 'contact',
  help: 'help',
}

export const DECK_COMMANDS = [
  { command: 'whoami', view: 'identity' },
  { command: 'projects', view: 'projects' },
  { command: 'stack', view: 'stack' },
  { command: 'timeline', view: 'timeline' },
  { command: 'contact', view: 'contact' },
  { command: 'help', view: 'help' },
] as const satisfies readonly { command: CommandName; view: ViewId }[]

export type HelpRow = {
  command: string
  description: string
}

const count = (value: number) => String(value).padStart(2, '0')

/**
 * Sixteen cells: two columns of eight rows. The four shell utilities live in
 * the second column, matching the design contract.
 */
export const HELP_COLUMNS: readonly (readonly HelpRow[])[] = [
  [
    { command: 'whoami', description: 'identity & bio · alias about' },
    { command: 'projects', description: `${projects.length} records · alias ls` },
    {
      command: 'stack',
      description: `${skillCategories.length} skill groups · alias skills`,
    },
    { command: 'timeline', description: `${timeline.length} milestones` },
    { command: 'contact', description: `${CONTACT_CHANNEL_COUNT} channels · alias connect` },
    { command: 'help', description: 'this index · alias ?' },
    { command: 'open <project>', description: 'dossier window' },
    { command: 'aliases', description: 'ls · skills · connect · cls · ?' },
  ],
  [
    { command: 'clear', description: 'reset to whoami · alias cls' },
    { command: 'boot', description: 'replay startup' },
    { command: 'date', description: 'local date & time' },
    { command: 'pwd', description: 'current mount' },
    { command: 'sudo', description: 'not in the sudoers file' },
    { command: 'rm', description: 'read-only storage' },
    { command: 'exit', description: 'there is no exit' },
    { command: 'cd', description: 'already at ~' },
  ],
]

export const HELP_FOOTER =
  'type a command · tab to the deck · esc clears · ctrl+L clears the log'

export const MAX_ENTRIES = 20
export const MAX_HISTORY = 50

export const PROJECT_IDS: readonly string[] = projects.map(
  (project) => project.id,
)

export function findProject(projectId: string) {
  return projects.find((project) => project.id === projectId) ?? null
}

export function dossierLabel(target: DossierTarget): string {
  if (target.kind === 'about') {
    return 'About'
  }

  return findProject(target.projectId)?.name ?? target.projectId
}

export function dossierCommand(target: DossierTarget): string {
  return target.kind === 'about' ? 'open about' : `open ${target.projectId}`
}

/**
 * Case-insensitive resolver over whitespace-split argv. Multi-word aliases are
 * matched explicitly so `ls projects` and `cat stack` stay exact.
 */
export function resolveCommand(
  argv: readonly string[],
): ResolvedCommand | null {
  const head = argv[0]?.toLowerCase()

  if (!head) {
    return null
  }

  const rest = argv.slice(1)

  if (head === 'ls') {
    if (rest.length === 0 || (rest.length === 1 && rest[0].toLowerCase() === 'projects')) {
      return { name: 'projects', args: [] }
    }

    return null
  }

  if (head === 'cat') {
    if (rest.length === 1 && rest[0].toLowerCase() === 'stack') {
      return { name: 'stack', args: [] }
    }

    return null
  }

  const name = ALIASES[head]

  return name ? { name, args: rest } : null
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1
  const columns = b.length + 1
  const distance = Array.from({ length: rows }, () =>
    Array<number>(columns).fill(0),
  )

  for (let row = 0; row < rows; row += 1) {
    distance[row][0] = row
  }

  for (let column = 0; column < columns; column += 1) {
    distance[0][column] = column
  }

  for (let row = 1; row < rows; row += 1) {
    for (let column = 1; column < columns; column += 1) {
      const substitution = a[row - 1] === b[column - 1] ? 0 : 1
      distance[row][column] = Math.min(
        distance[row - 1][column] + 1,
        distance[row][column - 1] + 1,
        distance[row - 1][column - 1] + substitution,
      )
    }
  }

  return distance[a.length][b.length]
}

/** Nearest known command or alias within edit distance 2, if any. */
export function suggestCommand(token: string): string | null {
  const needle = token.toLowerCase()
  let best: { token: string; distance: number } | null = null

  for (const candidate of SUGGESTION_TOKENS) {
    const distance = editDistance(needle, candidate)

    if (distance > 0 && distance <= 2) {
      if (!best || distance < best.distance) {
        best = { token: candidate, distance }
      }
    }
  }

  return best?.token ?? null
}

export type EggName = 'sudo' | 'rm' | 'exit' | 'cd'

/** The four shell easter eggs, kept verbatim from the design contract. */
export function eggOutput(name: EggName): readonly string[] {
  switch (name) {
    case 'sudo':
      return [
        `${profile.handle} is not in the sudoers file. This incident will be reported.`,
      ]
    case 'rm':
      return ['rm: operation not permitted: this workstation is read-only']
    case 'exit':
      return ['there is no exit. only whoami.']
    case 'cd':
      return ['already at ~. the whole portfolio fits on one screen.']
  }
}

/** Live local date and time, formatted like a terminal clock. */
export function formatDateLines(): readonly string[] {
  const now = new Date()
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  const two = (value: number) => String(value).padStart(2, '0')

  return [
    `${days[now.getDay()]} ${months[now.getMonth()]} ${two(now.getDate())} ${now.getFullYear()} · ${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`,
  ]
}

export const PWD_OUTPUT = '~/portfolio (one screen, no scroll)'

/** Two-digit counters used by the identity view. */
export function statLine(): string {
  return `${count(projects.length)} projects · ${count(skillCategories.length)} skill groups · ${count(timeline.length)} milestones`
}
