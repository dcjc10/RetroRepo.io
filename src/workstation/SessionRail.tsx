import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { retrorepo } from '@/data/projects'
import { profile } from '@/data/profile'
import type { Session } from '@/session/useSession'

import type { ViewId } from '@/session/types'

type SessionRailProps = {
  session: Session
}

const VIEW_LABELS: Readonly<Record<ViewId, string>> = {
  identity: 'identity',
  projects: 'projects',
  stack: 'stack',
  timeline: 'timeline',
  contact: 'contact',
  help: 'help',
}

const BUILD_LINE = retrorepo.stack.slice(0, 2).join(' · ')

function shortUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function clockText(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

function RailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="ws-rail-row">
      <dt className="ws-rail-label">{label}</dt>
      <dd className="ws-rail-value">{value}</dd>
    </div>
  )
}

function RailLinkRow({
  label,
  href,
  external = false,
  children,
}: {
  label: string
  href: string
  external?: boolean
  children: ReactNode
}) {
  return (
    <div className="ws-rail-row">
      <dt className="ws-rail-label">{label}</dt>
      <dd className="ws-rail-value">
        <a
          className="ws-rail-link"
          href={href}
          {...(external
            ? { target: '_blank', rel: 'noreferrer' }
            : {})}
        >
          {children}
        </a>
      </dd>
    </div>
  )
}

/**
 * Wide-screen right rail: session facts, keymap, build notes and a serial.
 * Hidden below 1180px by CSS; it never scrolls.
 */
export function SessionRail({ session }: SessionRailProps) {
  const [clock, setClock] = useState(() => clockText(new Date()))

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock(clockText(new Date()))
    }, 15_000)

    return () => window.clearInterval(interval)
  }, [])

  const view = session.activeView
    ? VIEW_LABELS[session.activeView]
    : 'shell'

  return (
    <aside className="ws-rail" aria-label="Session details">
      <div className="ws-rail-inner">
        <section className="ws-rail-block">
          <h2 className="ws-rail-title">session</h2>
          <dl className="ws-rail-list">
            <RailRow label="user" value={profile.handle} />
            <RailRow label="shell" value="zsh" />
            <RailRow label="tty" value="CRT-01" />
            <RailRow label="time" value={clock} />
            <RailRow
              label="entries"
              value={String(session.entries.length).padStart(2, '0')}
            />
            <RailRow label="view" value={view} />
          </dl>
        </section>

        <section className="ws-rail-block">
          <h2 className="ws-rail-title">keymap</h2>
          <dl className="ws-rail-list">
            <RailRow label="1–6" value="run deck" />
            <RailRow label="↵" value="run" />
            <RailRow label="↑↓" value="history" />
            <RailRow label="esc" value="clear / close" />
            <RailRow label="ctrl+L" value="clear log" />
          </dl>
        </section>

        <section className="ws-rail-block">
          <h2 className="ws-rail-title">build</h2>
          <p className="ws-rail-build">{BUILD_LINE}</p>
          <p className="ws-rail-build">static · no tracking</p>
        </section>

        <section className="ws-rail-block ws-rail-links">
          <h2 className="ws-rail-title">links</h2>
          <dl className="ws-rail-list">
            <RailLinkRow label="email" href={`mailto:${profile.email}`}>
              {profile.email}
            </RailLinkRow>
            <RailLinkRow label="github" href={profile.github} external>
              {shortUrl(profile.github)} ↗
            </RailLinkRow>
            <RailLinkRow
              label="live"
              href={profile.capmatchLive}
              external
            >
              {shortUrl(profile.capmatchLive)} ↗
            </RailLinkRow>
          </dl>
        </section>

        <div className="ws-rail-serial">RR-0414 / CRT-01</div>
      </div>
    </aside>
  )
}
