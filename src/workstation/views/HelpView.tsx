import { HELP_COLUMNS, HELP_FOOTER } from '@/session/commands'

import { ViewStage } from './ViewStage'

/**
 * help: command index in two columns. The four shell utilities (clear, boot,
 * date, pwd) sit at the top of the second column; the footer line is the
 * stage footer, anchored to the bottom on tall panes.
 */
export function HelpView() {
  return (
    <ViewStage
      header={<p className="ws-label">command index</p>}
      footer={<p className="ws-help-footer">{HELP_FOOTER}</p>}
    >
      <div className="ws-help-grid">
        {HELP_COLUMNS.map((column, columnIndex) => (
          <div key={columnIndex} className="ws-help-column">
            {column.map((row) => (
              <div key={row.command} className="ws-help-row">
                <span className="ws-help-command">{row.command}</span>
                <span className="ws-help-description">— {row.description}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </ViewStage>
  )
}
