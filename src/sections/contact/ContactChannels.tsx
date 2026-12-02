import { useState } from 'react'

import { Panel, ScreenReaderText } from '@/components/ui'
import { profile } from '@/data/profile'

import { fallbackCopy } from './clipboard'
import { contactLinks } from './links'

type CopyState = 'idle' | 'copied' | 'error'

type ChannelLinkRowProps = {
  label: string
  value: string
  href: string
  external?: boolean
}

function ChannelLinkRow({
  label,
  value,
  href,
  external = true,
}: ChannelLinkRowProps) {
  return (
    <li className="border-t border-line first:border-t-0">
      <a
        href={href}
        {...(external
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
        className="group flex items-start justify-between gap-3 py-3 transition-colors hover:text-accent"
      >
        <span className="min-w-0">
          <span className="label block text-paper transition-colors group-hover:text-accent">
            {label}
          </span>
          <span className="mt-1 block break-all text-micro text-muted">
            {value}
          </span>
        </span>
        <span className="label shrink-0 pt-0.5 transition-colors group-hover:text-accent">
          open
        </span>
        {external ? (
          <ScreenReaderText> (opens in a new tab)</ScreenReaderText>
        ) : null}
      </a>
    </li>
  )
}

/**
 * The card side of contact. Rows are intentional links or an explicit
 * "not published" state; the email row adds a real clipboard copy with a
 * visible live status.
 */
export function ContactChannels() {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyState('copied')
    } catch {
      setCopyState(fallbackCopy(profile.email) ? 'copied' : 'error')
    }
  }

  const copyMessage =
    copyState === 'copied'
      ? 'copied'
      : copyState === 'error'
        ? 'copy failed — select the address above'
        : '\u00A0'

  return (
    <Panel as="section" title="CONTACT CHANNELS" code="SYS.09">
      <ul>
        <ChannelLinkRow
          label="GITHUB"
          value={contactLinks.github.label}
          href={contactLinks.github.href}
        />

        <li className="border-t border-line py-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <a
              href={contactLinks.email.href}
              className="group min-w-0 transition-colors hover:text-accent"
            >
              <span className="label block text-paper transition-colors group-hover:text-accent">
                EMAIL
              </span>
              <span className="mt-1 block break-all text-micro text-muted">
                {profile.email}
              </span>
            </a>

            <button
              type="button"
              onClick={() => void copyEmail()}
              className="shrink-0 border border-line px-2 py-1 font-mono text-micro uppercase tracking-[0.12em] text-paper transition-colors hover:border-accent hover:text-accent"
            >
              copy
            </button>
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-1 min-h-[1.4em] text-micro text-accent"
          >
            {copyMessage}
          </p>
        </li>

        <ChannelLinkRow
          label="CAPMATCH"
          value={contactLinks.capmatch.label}
          href={contactLinks.capmatch.href}
        />

        <li className="border-t border-line py-3" aria-disabled="true">
          <div className="flex items-start justify-between gap-3 text-muted">
            <span className="min-w-0">
              <span className="label block text-muted">LINKEDIN</span>
              <span className="mt-1 block text-micro text-muted">
                not published
              </span>
            </span>
            <span className="label shrink-0 pt-0.5">unavailable</span>
          </div>
        </li>
      </ul>

      <p className="mt-4 max-w-[var(--measure)] border-t border-line pt-3 text-small text-muted">
        Email is the most reliable route.
      </p>
    </Panel>
  )
}
