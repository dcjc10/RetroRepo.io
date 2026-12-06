import { useEffect, useRef, useState } from 'react'

import { profile } from '@/data/profile'
import type { SessionActions } from '@/session/types'

import { ViewStage } from './ViewStage'

type ContactViewProps = Pick<SessionActions, 'announce'>

function shortUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function fallbackCopy(value: string): boolean {
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.top = '-9999px'
  document.body.appendChild(area)

  try {
    area.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()
  }
}

async function writeClipboard(value: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall through to the legacy path; clipboard permissions can reject.
  }

  return fallbackCopy(value)
}

/** contact: mailto, two external links, and a clipboard action. */
export function ContactView({ announce }: ContactViewProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
      }
    },
    [],
  )

  const handleCopy = async () => {
    const success = await writeClipboard(profile.email)

    if (!success) {
      announce('Copy failed')
      return
    }

    announce('Copied email')
    setCopied(true)

    if (timer.current !== null) {
      window.clearTimeout(timer.current)
    }

    timer.current = window.setTimeout(() => {
      setCopied(false)
      timer.current = null
    }, 2000)
  }

  return (
    <ViewStage footer={<p className="ws-contact-note">Best way to reach me: email.</p>}>
      <div className="ws-contact-row">
        <span className="ws-label">email</span>
        <a className="ws-contact-value" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <button
          type="button"
          className="ws-contact-action"
          aria-label={copied ? 'Email address copied' : 'Copy email address'}
          onClick={() => {
            void handleCopy()
          }}
        >
          [ {copied ? 'copied' : 'copy'} ]
        </button>
      </div>

      <div className="ws-contact-row">
        <span className="ws-label">github</span>
        <a
          className="ws-contact-value"
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          aria-label={`${shortUrl(profile.github)} — open in a new tab`}
        >
          {shortUrl(profile.github)}
        </a>
        <a
          className="ws-contact-action"
          href={profile.github}
          target="_blank"
          rel="noreferrer"
        >
          [ open ↗ ]
        </a>
      </div>

      <div className="ws-contact-row">
        <span className="ws-label">live</span>
        <a
          className="ws-contact-value"
          href={profile.capmatchLive}
          target="_blank"
          rel="noreferrer"
          aria-label={`${shortUrl(profile.capmatchLive)} — open in a new tab`}
        >
          {shortUrl(profile.capmatchLive)}
        </a>
        <a
          className="ws-contact-action"
          href={profile.capmatchLive}
          target="_blank"
          rel="noreferrer"
        >
          [ open ↗ ]
        </a>
      </div>
    </ViewStage>
  )
}
