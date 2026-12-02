import type { ReactNode } from 'react'

/**
 * BootGate placeholder. A later unit replaces this file's internals only.
 * Contract: children mount immediately when the boot sequence is skipped or
 * complete, and nothing here may block interaction after completion.
 */
export function BootGate({ children }: { children: ReactNode }) {
  return <>{children}</>
}
