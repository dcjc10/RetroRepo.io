/**
 * Typed command model for the terminal biography.
 *
 * Content is verbatim from the verified profile brief. Keeping the transcript
 * in data lets the UI, the command buttons, and the static screen-reader
 * biography share one source.
 */

export type AboutCommandId =
  | 'education'
  | 'interests'
  | 'philosophy'
  | 'timeline'

export type TerminalCommandId = 'whoami' | AboutCommandId

export type TerminalEntry = {
  id: TerminalCommandId
  command: string
  description: string
  lines: readonly string[]
}

export const introCommand = {
  id: 'whoami',
  command: 'whoami',
  description: 'identity and current programme',
  lines: [
    'Jaycee Dela Cruz — Information Technology student',
    'Pampanga State University · full-stack development',
  ],
} as const satisfies TerminalEntry

export const interests = [
  'Full-stack development',
  'Cloud infrastructure',
  'Software engineering',
] as const

export const aboutCommands = [
  {
    id: 'education',
    command: 'education',
    description: 'programme and focus',
    lines: [
      'Pampanga State University',
      'Degree in progress · IT, full-stack development focus',
    ],
  },
  {
    id: 'interests',
    command: 'interests',
    description: 'areas of practice',
    lines: interests,
  },
  {
    id: 'philosophy',
    command: 'philosophy',
    description: 'working principles',
    lines: [
      'Build useful things.',
      'Understand how they work.',
      'Keep improving.',
    ],
  },
  {
    id: 'timeline',
    command: 'timeline',
    description: 'milestones to date',
    lines: [
      'present  Pampanga State University',
      'thesis   CapMatch — adviser matching',
      '2026     RetroRepo.io — this workstation',
    ],
  },
] as const satisfies readonly TerminalEntry[]

export const aboutEntries: readonly TerminalEntry[] = [
  introCommand,
  ...aboutCommands,
]

export const aboutProse = {
  thesis:
    "I'm studying at Pampanga State University, where my thesis became CapMatch. It started with a real problem in the department: capstone groups had no repeatable way to find an adviser, and advisers had no clear view of their own load.",
  craft:
    'I work in TypeScript across the client and a typed backend, and I care most about the unglamorous parts — permissions enforced where the data lives, tests around the scoring maths, and screens that explain their own numbers.',
  ai: 'CapMatch and this site were built with opencode in the loop: I direct it, review what it writes, and test the result.',
} as const

/** Complete, static biography; the terminal never gates screen-reader access. */
export const staticBiography = [
  'Terminal biography for Jaycee Dela Cruz.',
  ...aboutEntries.map((entry) => `${entry.command}: ${entry.lines.join(' ')}`),
  aboutProse.thesis,
  aboutProse.craft,
  aboutProse.ai,
].join(' ')
