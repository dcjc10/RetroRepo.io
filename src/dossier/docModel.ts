import { aboutProse } from '@/data/about'
import { profile } from '@/data/profile'
import { projects, retrorepo } from '@/data/projects'
import { footerColophon } from '@/data/site'
import { skillCategories } from '@/data/skills'
import { timeline } from '@/data/timeline'
import type { Project } from '@/data/types'
import type { DossierTarget } from '@/session/types'

/**
 * Data model for one dossier window: identity header, tabs, and the concrete
 * content blocks the paginator measures. Blocks are deliberately data-only so
 * the clone layer and the visible page render identical mark-up.
 */

export type DossierPair = {
  label: string
  value: string
}

export type DossierLink = {
  label: string
  href: string | null
  /** Shown after the label when the link is not publishable (private/pending). */
  note?: string
}

export type DossierBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'prose'; title: string; text: string }
  | { kind: 'bullets'; title?: string; items: readonly string[] }
  | { kind: 'pairs'; title?: string; pairs: readonly DossierPair[] }
  | { kind: 'challenges'; problem: string; solution: string }
  | { kind: 'tags'; title?: string; items: readonly string[] }
  | { kind: 'pre'; text: string; caption: string }
  | {
      kind: 'timeline'
      period: string
      title: string
      org: string
      detail: string
    }
  | { kind: 'links'; title?: string; links: readonly DossierLink[] }
  | { kind: 'note'; text: string }

export type DossierTab = {
  id: string
  label: string
  blocks: readonly DossierBlock[]
}

export type DossierStatusTone = 'ok' | 'warn' | 'muted'

export type DossierDoc = {
  /** Stable key for pagination resets and remounts. */
  id: string
  kind: 'about' | 'project'
  /** Project code (`02.1`); null for the About dossier. */
  code: string | null
  title: string
  category: string
  status: string
  statusTone: DossierStatusTone
  /** Name used in `document.title` (`CapMatch`, `About`). */
  documentName: string
  tabs: readonly DossierTab[]
  links: readonly DossierLink[]
}

export type BuildDossierOptions = {
  /** Mobile moves the project links into the end of the overview tab. */
  includeOverviewLinks?: boolean
}

const STATUS_TONE: Readonly<Record<Project['status'], DossierStatusTone>> = {
  live: 'ok',
  'in progress': 'warn',
  archived: 'muted',
}

const NO_TRACKING =
  footerColophon.find((row) => row.label === 'Tracking')?.value ??
  'None — no analytics, no external runtime requests'

const SOURCE_LINK: DossierLink = {
  label: retrorepo.externalLinks[0].label,
  href: retrorepo.links.source,
}

function projectLinks(project: Project): DossierLink[] {
  const links: DossierLink[] = []

  if (project.links.live) {
    links.push({ label: 'live', href: project.links.live })
  } else if (project.links.livePending) {
    links.push({ label: 'live', href: null, note: 'pending' })
  }

  if (project.links.source) {
    links.push({ label: 'source', href: project.links.source })
  } else if (project.links.sourcePrivate) {
    links.push({ label: 'source', href: null, note: 'private' })
  }

  return links
}

function aboutDoc(): DossierDoc {
  const tabs: DossierTab[] = [
    {
      id: 'bio',
      label: 'bio',
      blocks: [
        { kind: 'prose', title: 'Thesis', text: aboutProse.thesis },
        { kind: 'prose', title: 'Craft', text: aboutProse.craft },
        { kind: 'prose', title: 'Working with AI', text: aboutProse.ai },
      ],
    },
    {
      id: 'stack',
      label: 'stack',
      blocks: skillCategories.map((category) => ({
        kind: 'bullets',
        title: category.title,
        items: category.items.map(
          (item) => `${item.name} — ${item.evidence}`,
        ),
      })),
    },
    {
      id: 'timeline',
      label: 'timeline',
      blocks: timeline.map((entry) => ({
        kind: 'timeline',
        period: entry.period,
        title: entry.title,
        org: entry.org,
        detail: entry.detail,
      })),
    },
    {
      id: 'colophon',
      label: 'colophon',
      blocks: [
        {
          kind: 'pairs',
          pairs: footerColophon.map((row) => ({
            label: row.label,
            value: row.value,
          })),
        },
        {
          kind: 'links',
          title: 'Source',
          links: [SOURCE_LINK],
        },
        { kind: 'note', text: NO_TRACKING },
      ],
    },
  ]

  return {
    id: 'about',
    kind: 'about',
    code: null,
    title: profile.name,
    category: '~/about',
    status: 'online',
    statusTone: 'ok',
    documentName: 'About',
    tabs,
    links: [],
  }
}

function projectDoc(
  project: Project,
  includeOverviewLinks: boolean,
): DossierDoc {
  const links = projectLinks(project)

  const overview: DossierBlock[] = [
    { kind: 'paragraph', text: project.summary },
    {
      kind: 'pairs',
      pairs: [
        { label: 'code', value: project.code },
        { label: 'category', value: project.category },
        {
          label: 'year',
          value: project.year === null ? 'year not confirmed' : String(project.year),
        },
        { label: 'status', value: project.status },
      ],
    },
    { kind: 'bullets', title: 'Objectives', items: project.objectives },
  ]

  if (includeOverviewLinks && links.length > 0) {
    overview.push({ kind: 'links', title: 'Links', links })
  }

  const tabs: DossierTab[] = [
    { id: 'overview', label: 'overview', blocks: overview },
    {
      id: 'stack',
      label: 'stack',
      blocks: [
        { kind: 'tags', title: 'Stack', items: project.stack },
        {
          kind: 'bullets',
          title: 'Architecture notes',
          items: project.architectureNotes,
        },
      ],
    },
    {
      id: 'build',
      label: 'build',
      blocks: [
        { kind: 'bullets', title: 'Features', items: project.features },
      ],
    },
    {
      id: 'problems',
      label: 'problems',
      blocks: project.challenges.map((challenge) => ({
        kind: 'challenges',
        problem: challenge.challenge,
        solution: challenge.solution,
      })),
    },
    {
      id: 'diagram',
      label: 'diagram',
      blocks: [
        {
          kind: 'pre',
          text: project.diagram,
          caption: 'Schematic, not a photograph.',
        },
      ],
    },
  ]

  return {
    id: `project-${project.id}`,
    kind: 'project',
    code: project.code,
    title: project.name,
    category: project.category,
    status: project.status,
    statusTone: STATUS_TONE[project.status],
    documentName: project.name,
    tabs,
    links,
  }
}

/** Resolve a session target into a complete dossier. Unknown ids return null. */
export function buildDossier(
  target: DossierTarget,
  options: BuildDossierOptions = {},
): DossierDoc | null {
  if (target.kind === 'about') {
    return aboutDoc()
  }

  const project =
    projects.find((candidate) => candidate.id === target.projectId) ?? null

  if (!project) {
    return null
  }

  return projectDoc(project, options.includeOverviewLinks ?? false)
}
