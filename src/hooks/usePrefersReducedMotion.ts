/**
 * Motion always plays, even when the OS reports `prefers-reduced-motion:
 * reduce`. Returning `false` makes every consumer take the full-motion branch.
 */
export function usePrefersReducedMotion(): boolean {
  return false
}
