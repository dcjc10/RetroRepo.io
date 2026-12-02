import { profile } from '@/data/profile'

/** Protocol-free display label for a destination that is actually linked. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/+$/, '')
}

/** The three published routes, shared by the terminal and the channel rows. */
export const contactLinks = {
  github: { label: displayUrl(profile.github), href: profile.github },
  email: { label: profile.email, href: `mailto:${profile.email}` },
  capmatch: {
    label: displayUrl(profile.capmatchLive),
    href: profile.capmatchLive,
  },
} as const
