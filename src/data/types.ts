/**
 * Shared content types for the workstation.
 * All data files are `as const satisfies` these shapes; nothing is `any`.
 */

export type SkillSource = 'capmatch' | 'portfolio' | 'studying'

export interface SkillItem {
  name: string
  evidence: string
  source: SkillSource
}

export interface SkillCategory {
  id: string
  title: string
  items: readonly SkillItem[]
}

export interface Profile {
  name: string
  handle: string
  role: string
  focus: string
  school: string
  /** Unknown and intentionally not invented. */
  location: string | null
  email: string
  github: string
  capmatchLive: string
  /** Not published; the UI must render a "not published" state. */
  linkedin: string | null
  avatar: string | null
}

export type ProjectStatus = 'in progress' | 'live' | 'archived'

export interface ProjectLinks {
  live: string | null
  source: string | null
  sourcePrivate: boolean
  livePending: boolean
}

export interface ChallengeSolution {
  challenge: string
  solution: string
}

export interface ExternalLink {
  label: string
  href: string
}

export interface Project {
  id: string
  code: string
  name: string
  category: string
  status: ProjectStatus
  /** Null where the year is unconfirmed; never guessed. */
  year: number | null
  summary: string
  stack: readonly string[]
  links: ProjectLinks
  objectives: readonly string[]
  features: readonly string[]
  challenges: readonly ChallengeSolution[]
  /** Real screenshots only; schematic ASCII figures live in `diagram`. */
  screenshots: readonly string[]
  diagram: string
  externalLinks: readonly ExternalLink[]
  architectureNotes: readonly string[]
}

export type TimelineStatus = 'present' | 'in progress'

export interface TimelineEntry {
  id: string
  period: string
  title: string
  org: string
  detail: string
  status: TimelineStatus
}

/** Semantic nav state; maps to .status-dot--ok / --warn / --muted in the UI. */
export type NavStatus = 'online' | 'building' | 'standby'

export interface NavItem {
  id: string
  label: string
  terminal: string
  status: NavStatus
}

export interface ColophonRow {
  label: string
  value: string
}

export interface SiteMeta {
  name: string
  title: string
  url: string
  description: string
}

export interface CopyrightMeta {
  holder: string
  startYear: number
  /** The footer renders the current year from `new Date()` at runtime. */
  yearSource: 'runtime'
}
