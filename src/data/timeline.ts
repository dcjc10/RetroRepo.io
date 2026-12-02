import type { TimelineEntry } from './types'

/**
 * Three verified milestones. Periods are written as they are known; nothing is
 * backdated and no degree title, graduation date, or employer is invented.
 */
export const timeline = [
  {
    id: 'psu',
    period: 'Present',
    title: 'Information Technology',
    org: 'Pampanga State University',
    detail:
      'Undergraduate degree in progress. Focus: Full-Stack Development.',
    status: 'present',
  },
  {
    id: 'capmatch',
    period: 'In progress',
    title: 'CapMatch — Thesis',
    org: 'CapMatch',
    detail:
      'Adviser matching system for thesis groups: 70% skill similarity, 15% GPA fit, and 15% remaining adviser capacity.',
    status: 'in progress',
  },
  {
    id: 'retrorepo',
    period: '2026',
    title: 'RetroRepo.io — This Portfolio',
    org: 'Personal project',
    detail:
      'React 19, Vite, TypeScript, Tailwind CSS v4, and Motion, deployed statically to GitHub Pages via GitHub Actions.',
    status: 'in progress',
  },
] as const satisfies readonly TimelineEntry[]
