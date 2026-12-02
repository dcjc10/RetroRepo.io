import type {
  ColophonRow,
  CopyrightMeta,
  NavItem,
  SiteMeta,
} from './types'

/** Canonical site metadata; BASE_URL-aware assets are resolved in the app. */
export const site = {
  name: 'RetroRepo.io',
  title: 'Jaycee Dela Cruz — Developer Workstation',
  url: 'https://dcjc10.github.io/RetroRepo.io/',
  description:
    'Information Technology student at Pampanga State University focused on full-stack development. CapMatch thesis, RetroRepo.io, and selected work.',
} as const satisfies SiteMeta

/**
 * Five navigation targets. `terminal` is the command shown in the workstation
 * chrome; `status` maps to a status-dot tone (online -> ok, building -> warn,
 * standby -> muted).
 */
export const navItems = [
  { id: 'home', label: 'Home', terminal: '~/home', status: 'online' },
  { id: 'about', label: 'About', terminal: 'whoami', status: 'online' },
  {
    id: 'projects',
    label: 'Projects',
    terminal: 'ls projects',
    status: 'building',
  },
  { id: 'skills', label: 'Skills', terminal: 'cat stack', status: 'online' },
  { id: 'contact', label: 'Contact', terminal: 'connect', status: 'online' },
] as const satisfies readonly NavItem[]

/** Footer colophon: build, hosting, and the no-tracking guarantee. */
export const footerColophon = [
  {
    label: 'Built with',
    value: 'React 19, Vite, TypeScript, Tailwind CSS v4, Motion',
  },
  { label: 'Hosting', value: 'GitHub Pages' },
  {
    label: 'Tracking',
    value: 'None — no analytics, no external runtime requests',
  },
] as const satisfies readonly ColophonRow[]

/** The footer computes the displayed year at runtime from new Date(). */
export const copyright = {
  holder: 'Jaycee Dela Cruz',
  startYear: 2026,
  yearSource: 'runtime',
} as const satisfies CopyrightMeta
