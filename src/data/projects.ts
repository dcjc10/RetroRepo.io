import type { Project } from './types'

/**
 * Project records feed the future full-screen documentation views.
 *
 * Facts are carried over from the previous portfolio (JayceeDelaCruz.io) and
 * the verified brief for this build. Do not embellish: unknown years stay null,
 * private sources stay private, and screenshots stay empty until real captures
 * exist. The ASCII diagrams are schematic figures, not photographs.
 */
export const capmatch = {
  id: 'capmatch',
  code: '02.1',
  name: 'CapMatch',
  category: 'Thesis · Adviser Matching',
  status: 'in progress',
  year: null,
  summary:
    "Students build a profile and form a group, then the group leader closes it. Matching runs against every accepting adviser with an open slot: 70% cosine similarity between the group's averaged skill vector and the adviser's expertise vector, 15% GPA fit, and 15% remaining capacity. The ranked list shows the breakdown. Groups request up to five advisers, and the first acceptance wins. Admins get analytics, bulk re-matching, and year-end PDFs.",
  stack: [
    'TypeScript',
    'React 19',
    'TanStack Router',
    'Convex',
    'Clerk',
    'Tailwind CSS',
    'Vitest',
  ],
  links: {
    live: 'https://capmatch-self.vercel.app',
    source: null,
    sourcePrivate: true,
    livePending: false,
  },
  objectives: [
    'Let students build a profile, form a group, and have the group leader close the roster.',
    'Admit only accepting advisers with an open slot into the ranking.',
    'Score every eligible adviser with the documented 70 / 15 / 15 composite.',
    'Show the component breakdown beside the ranked list so the result is explainable.',
    'Support up to five adviser requests per group, with the first acceptance winning.',
    'Give admins analytics, bulk re-matching, and year-end PDF exports.',
  ],
  features: [
    'Profile and group formation; only the leader can close the group.',
    'Eligibility gate: an adviser must be accepting and still hold an open slot.',
    "Matching: 70% cosine similarity between the group's averaged skill vector and the adviser's expertise vector, 15% GPA fit, 15% remaining capacity.",
    'Ranked results expose the composite and all three weighted components.',
    'Five adviser requests per group; pending requests do not reserve capacity; first acceptance wins.',
    'Admin analytics, bulk re-matching, and year-end PDF generation.',
    'Permissions for all three roles are enforced in the data layer.',
    'Title recommendations derive from the same skill profile and can be proposed in one click.',
  ],
  challenges: [
    {
      challenge:
        'A single opaque match score is hard to defend when a recommendation is questioned.',
      solution:
        'The ranked list exposes the 70 / 15 / 15 breakdown so a recommendation can be argued with rather than taken on faith.',
    },
    {
      challenge:
        'Pending requests could over-reserve scarce adviser slots and strand groups.',
      solution:
        'Only accepting advisers with an open slot enter the ranking, pending requests do not reserve a slot, and the first acceptance wins.',
    },
    {
      challenge:
        'Role permissions degrade when they are enforced only in UI branches.',
      solution:
        'Permissions are enforced in the data layer across the three roles.',
    },
    {
      challenge:
        'Proposing a thesis title is normally a separate step from matching.',
      solution:
        'Title recommendations come from the same skill profile and can be proposed in one click.',
    },
  ],
  screenshots: [],
  diagram: `React 19 client (TanStack Router, Tailwind CSS, Clerk)
        |
        | queries / mutations
        v
Convex data layer (role checks for all three roles)
        |
        +---> Matching engine: 70% cosine + 15% GPA + 15% capacity
        |         |
        |         +---> ranked adviser list with score breakdown
        |
        +---> Groups & requests: max 5, first acceptance wins, no slot held
        |
        +---> Admin tools: analytics, bulk re-matching, year-end PDFs`,
  externalLinks: [
    {
      label: 'Live deployment',
      href: 'https://capmatch-self.vercel.app',
    },
    {
      label: 'Author on GitHub',
      href: 'https://github.com/dcjc10',
    },
  ],
  architectureNotes: [
    'Permissions are enforced in the data layer across the three roles.',
    'Only advisers who have accepted and still hold an open slot enter the ranking.',
    'Pending requests do not reserve a slot; capacity is consumed only on acceptance.',
    'The 70 / 15 / 15 composite is visible so a recommendation can be argued with.',
    'Title recommendations come from the same skill profile and can be proposed in one click.',
  ],
} as const satisfies Project

export const retrorepo = {
  id: 'retrorepo',
  code: '02.2',
  name: 'RetroRepo.io',
  category: 'Portfolio · Developer Workstation',
  status: 'in progress',
  year: 2026,
  summary:
    'An industrial-retro developer workstation built with React 19, Vite, TypeScript, Tailwind CSS v4, and Motion. It deploys as a static site to GitHub Pages through GitHub Actions and is designed around terminal-inspired interactions: a boot sequence, a file-explorer projects view, and ASCII architecture diagrams.',
  stack: [
    'React 19',
    'Vite',
    'TypeScript',
    'Tailwind CSS v4',
    'Motion',
    'Lucide React',
  ],
  links: {
    live: null,
    source: 'https://github.com/dcjc10/RetroRepo.io',
    sourcePrivate: false,
    livePending: true,
  },
  objectives: [
    "Present Jaycee's work as a developer workstation rather than a conventional marketing page.",
    'Keep the runtime static and self-contained: no analytics and no external runtime requests.',
    'Document each project in a full-screen, documentation-shaped view rather than a teaser card.',
    'Ship through GitHub Actions to GitHub Pages with deep links resolving to the SPA.',
    'Respect reduced motion, visible keyboard focus, and legible print output.',
  ],
  features: [
    'React 19, Vite, strict TypeScript, Tailwind CSS v4, and Motion.',
    'Industrial-retro design system: charcoal panels, hairlines, CRT textures, and an orange signal accent.',
    'Self-hosted JetBrains Mono and IBM Plex Mono; zero external font or CDN requests.',
    'Terminal-inspired interactions, a boot sequence, file-explorer project navigation, and ASCII architecture diagrams.',
    'Static SPA deployment with a dist/404.html fallback for deep links.',
    'Reduced-motion and print rules built into the global stylesheet.',
  ],
  challenges: [
    {
      challenge: 'GitHub Pages returns 404 for SPA deep links.',
      solution:
        'The postbuild step copies dist/index.html to dist/404.html so the router can boot from any path.',
    },
    {
      challenge: 'The site is served from a project subpath, not the domain root.',
      solution:
        'Vite base and the BrowserRouter basename both use /RetroRepo.io.',
    },
    {
      challenge:
        'CRT texture and terminal motion can fight legibility and accessibility.',
      solution:
        'Texture opacity stays at 5% or below, focus rings remain visible, and prefers-reduced-motion collapses non-essential animation.',
    },
  ],
  screenshots: [],
  diagram: `Browser (BrowserRouter under /RetroRepo.io)
        |
        v
GitHub Pages: index.html + 404.html SPA fallback
        |
        v
Vite build: dist/ HTML, hashed CSS, JS, self-hosted woff2
        |
        v
src/data/* (typed const content) ---> workstation UI`,
  externalLinks: [
    {
      label: 'Source repository',
      href: 'https://github.com/dcjc10/RetroRepo.io',
    },
  ],
  architectureNotes: [
    'All content is typed and authored under src/data; there is no database or CMS.',
    'Vite base is /RetroRepo.io/ and the router basename strips the trailing slash.',
    'The postbuild copy of index.html to 404.html keeps deep links inside the SPA.',
    'Fonts are npm packages bundled by Vite, so the built site makes no third-party requests.',
  ],
} as const satisfies Project

export const projects = [capmatch, retrorepo] as const
