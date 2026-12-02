/**
 * CrtOverlay placeholder. A later unit replaces this file's internals only.
 * It must remain a fixed, pointer-events-none layer that never intercepts input.
 */
export function CrtOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[var(--z-overlay)]"
      aria-hidden="true"
    />
  )
}
