import { useEffect, useState } from 'react'

import { StatusDot } from '@/components/ui/StatusDot'
import { profile } from '@/data/profile'
import { site } from '@/data/site'

const HOST = site.name.replace(/\.io$/i, '').toLowerCase()

function clockText(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

/** Rail: identity path, workstation code and a quiet local clock. */
export function ChromeBar() {
  const [clock, setClock] = useState(() => clockText(new Date()))

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock(clockText(new Date()))
    }, 15_000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <header className="ws-chrome" data-testid="chrome">
      <span className="ws-chrome-lights" aria-hidden="true">
        <span className="ws-chrome-light ws-chrome-light--accent" />
        <span className="ws-chrome-light" />
        <span className="ws-chrome-light" />
      </span>

      <span className="ws-chrome-path">
        <span>
          {profile.handle}@{HOST}
        </span>
        <span className="ws-chrome-tilde">:~$</span>
      </span>

      <span className="ws-chrome-code">RR-0414 // CRT-01</span>

      <span className="ws-chrome-status">
        <StatusDot />
        <span className="ws-label ws-chrome-online">online</span>
        <time className="ws-chrome-clock">{clock}</time>
      </span>
    </header>
  )
}
