import { useMediaQuery } from './useMediaQuery'

/** Reactive `prefers-reduced-motion: reduce` flag shared by every animation. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
