import type { Profile } from './types'

/**
 * Verified identity facts, carried over from the previous portfolio
 * (JayceeDelaCruz.io). `location`, `linkedin`, and `avatar` are unknown or
 * unpublished; keep them null rather than inventing values or URLs.
 */
export const profile = {
  name: 'Jaycee Dela Cruz',
  handle: 'dcjc10',
  role: 'Information Technology Student',
  focus: 'Full-Stack Development',
  school: 'Pampanga State University',
  location: null,
  email: 'delacruzjaycee28@gmail.com',
  github: 'https://github.com/dcjc10',
  capmatchLive: 'https://capmatch-self.vercel.app',
  linkedin: null,
  avatar: null,
} as const satisfies Profile
