import { navItems } from '@/data/site'

/** Section ids in navigation order; stable for scroll-spy observers. */
export const sectionIds = navItems.map((item) => item.id)

/** Nav status wording mapped to StatusDot tones. */
export const navTone = {
  online: 'ok',
  building: 'warn',
  standby: 'muted',
} as const

/** BASE_URL-aware in-page anchor, safe from project sub-routes. */
export function sectionHref(id: string): string {
  return `${import.meta.env.BASE_URL}#${id}`
}
