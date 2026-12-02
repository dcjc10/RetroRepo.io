/**
 * Keyboard-only skip target. Pinned off-screen until focused, then dropped into
 * the top-left corner above every other layer.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed left-0 top-0 z-[var(--z-skip)] -translate-y-[calc(100%_+_2px)] bg-accent px-4 py-3 font-mono text-small font-semibold uppercase tracking-[0.08em] text-deep transition-transform duration-100 focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
    >
      Skip to content
    </a>
  )
}
