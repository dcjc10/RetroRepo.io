/**
 * Minimal class-name joiner. Falsy entries are dropped; nothing is merged or
 * deduplicated, so callers keep full control over utility order.
 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(' ')
}
