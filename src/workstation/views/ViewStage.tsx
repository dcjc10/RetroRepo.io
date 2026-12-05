import type { ReactNode } from 'react'

type ViewStageProps = {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/**
 * Header / body / footer stage for an expanded command view. The tall variant
 * is driven by a size container query on the entry output: when the pane is
 * at least 420px tall the zones spread to the bottom and the footer gains a
 * hairline; short panes fall back to a normal top-aligned stack.
 */
export function ViewStage({ header, footer, children }: ViewStageProps) {
  return (
    <div className="ws-stage">
      {header ? <div className="ws-stage-header">{header}</div> : null}
      <div className="ws-stage-body">{children}</div>
      {footer ? <div className="ws-stage-footer">{footer}</div> : null}
    </div>
  )
}
