import type { SkillCategory } from './types'

/**
 * Skills are limited to technologies with real evidence in CapMatch, this
 * portfolio, or active study. The previous portfolio lists no SQL, so SQL is
 * deliberately omitted rather than claimed.
 *
 * HTML5, CSS3, and JavaScript appear in both "Programming Languages" and
 * "Frontend Development" because the brief fixes both item lists: the language
 * rows carry fundamentals, while the frontend rows carry applied UI evidence.
 * "Git & GitHub" appears under Developer Tools and Cloud and Infrastructure
 * because the brief fixes both lists: workflow/version control versus hosting.
 */
export const skillCategories = [
  {
    id: '01-lang',
    title: 'Programming Languages',
    items: [
      {
        name: 'TypeScript',
        evidence:
          'CapMatch and RetroRepo.io are both TypeScript codebases.',
        source: 'capmatch',
      },
      {
        name: 'JavaScript',
        evidence:
          'Vanilla DOM and browser API work; listed as a core language on the previous portfolio.',
        source: 'portfolio',
      },
      {
        name: 'HTML5',
        evidence:
          'Semantic document structure for the CapMatch and RetroRepo.io interfaces.',
        source: 'capmatch',
      },
      {
        name: 'CSS3',
        evidence:
          'Styling and responsive layout in both project interfaces; the one-screen console grid and dossier pagination styles in this build.',
        source: 'capmatch',
      },
    ],
  },
  {
    id: '02-frontend',
    title: 'Frontend Development',
    items: [
      {
        name: 'React 19',
        evidence:
          'CapMatch and RetroRepo.io are both React 19 applications.',
        source: 'capmatch',
      },
      {
        name: 'TanStack Router',
        evidence: 'Typed client-side routing in CapMatch.',
        source: 'capmatch',
      },
      {
        name: 'Tailwind CSS',
        evidence:
          'Utility-first styling in CapMatch; the RetroRepo.io design system is Tailwind v4 native.',
        source: 'capmatch',
      },
      {
        name: 'HTML5 & CSS3',
        evidence:
          'Markup and responsive styling delivered through both project interfaces.',
        source: 'capmatch',
      },
      {
        name: 'Vanilla JavaScript',
        evidence:
          'DOM and browser API work outside framework abstractions; listed on the previous portfolio.',
        source: 'portfolio',
      },
    ],
  },
  {
    id: '03-tools',
    title: 'Developer Tools',
    items: [
      {
        name: 'Vitest',
        evidence: "Test runner for CapMatch's TypeScript codebase.",
        source: 'capmatch',
      },
      {
        name: 'Git & GitHub',
        evidence:
          'Version control and remote hosting for CapMatch and RetroRepo.io.',
        source: 'portfolio',
      },
      {
        name: 'Browser DevTools & accessibility inspection',
        evidence:
          'Layout, console, network, and accessibility checks during frontend work.',
        source: 'portfolio',
      },
      {
        name: 'Agentic coding workflows (opencode)',
        evidence:
          'RetroRepo.io is built in an opencode agentic workflow with review at each step.',
        source: 'portfolio',
      },
      {
        name: 'AI-assisted engineering discipline (studying)',
        evidence:
          'Ongoing study: generated code is treated as a draft that must be reviewed, typed, and tested.',
        source: 'studying',
      },
    ],
  },
  {
    id: '04-backend',
    title: 'Backend Development',
    items: [
      {
        name: 'Convex functions & mutations',
        evidence:
          'Server queries and mutations back CapMatch group, request, and matching flows.',
        source: 'capmatch',
      },
      {
        name: 'Clerk authentication',
        evidence:
          'Session and role handling for CapMatch student, adviser, and admin flows.',
        source: 'capmatch',
      },
      {
        name: 'Matching algorithms',
        evidence:
          '70% cosine similarity, 15% GPA fit, and 15% remaining capacity, ranked with a visible breakdown.',
        source: 'capmatch',
      },
    ],
  },
  {
    id: '05-data',
    title: 'Databases',
    items: [
      {
        name: 'Convex document schema & query design',
        evidence:
          'Document schema and query design for groups, adviser requests, capacity, and admin analytics in CapMatch.',
        source: 'capmatch',
      },
    ],
  },
  {
    id: '06-cloud',
    title: 'Cloud and Infrastructure',
    items: [
      {
        name: 'Vercel',
        evidence:
          'CapMatch is deployed on Vercel at capmatch-self.vercel.app.',
        source: 'capmatch',
      },
      {
        name: 'GitHub Pages',
        evidence:
          'Static hosting target for RetroRepo.io through GitHub Actions.',
        source: 'portfolio',
      },
      {
        name: 'Git & GitHub',
        evidence:
          'Repository and GitHub Actions deployment pipeline for RetroRepo.io.',
        source: 'portfolio',
      },
    ],
  },
] as const satisfies readonly SkillCategory[]
