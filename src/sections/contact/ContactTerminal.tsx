import { useRef, useState } from 'react'

import {
  CommandButton,
  TerminalPrompt,
  TerminalWindow,
} from '@/components/ui'
import { useTypewriter } from '@/hooks'

import { DirectLinks } from './DirectLinks'
import { contactLinks, displayUrl } from './links'

type TranscriptEntry = {
  id: number
  command: string
  output: string
  blocked?: boolean
}

/**
 * The terminal side of contact. Every command is a real action: `connect`
 * appends the route list, `github`/`capmatch` open their live URL, and `email`
 * hands off to the mail client. A blocked popup is reported, never hidden.
 */
export function ContactTerminal() {
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const nextId = useRef(0)

  const session = useTypewriter({
    lines: ['connect', 'Available routes: github, email, capmatch.'],
    speed: 24,
    startDelay: 350,
  })

  function append(command: string, output: string, blocked = false) {
    const entry = { id: nextId.current, command, output, blocked }
    nextId.current += 1
    setTranscript((current) => [...current, entry])
  }

  function runConnect() {
    append('connect', 'Available routes: github, email, capmatch.')
  }

  function openExternal(command: string, url: string) {
    // No `noopener` feature here: the spec makes window.open return null when
    // it is present, which would make popup-blocker detection lie. Sever the
    // opener by hand instead.
    const opened = window.open(url, '_blank')

    if (!opened) {
      append(
        command,
        'popup blocked — use the card on the right',
        true,
      )
      return
    }

    opened.opener = null
    append(command, `opened ${displayUrl(url)} in a new tab`)
  }

  function runEmail() {
    window.location.href = contactLinks.email.href
    append('email', `opened mailto:${contactLinks.email.label}`)
  }

  return (
    <TerminalWindow
      title="jaycee@workstation"
      path="bash — ~/contact"
      label="Contact terminal"
    >
      <div className="flex flex-col gap-1">
        <TerminalPrompt>
          {session.output[0] || '\u00A0'}
        </TerminalPrompt>
        <p className="pl-4 text-muted sm:pl-5">
          {session.output[1] || '\u00A0'}
        </p>
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="text-accent">$</span>
          <span className="caret" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <CommandButton
          command="connect"
          description="list the available routes"
          onSelect={runConnect}
        />
        <CommandButton
          command="github"
          description={contactLinks.github.label}
          onSelect={() =>
            openExternal('github', contactLinks.github.href)
          }
        />
        <CommandButton
          command="email"
          description={contactLinks.email.label}
          onSelect={runEmail}
        />
        <CommandButton
          command="capmatch"
          description="open the live deployment"
          onSelect={() =>
            openExternal('capmatch', contactLinks.capmatch.href)
          }
        />
      </div>

      <div
        className="mt-5 border-t border-line pt-3"
        aria-live="polite"
        aria-atomic="false"
      >
        {transcript.length === 0 ? (
          <p className="text-micro text-muted">
            {'// run a command to see the result here'}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {transcript.map((entry) => (
              <li key={entry.id}>
                <TerminalPrompt>{entry.command}</TerminalPrompt>
                <p
                  className={`pl-4 sm:pl-5 ${
                    entry.blocked ? 'text-warn' : 'text-paper'
                  }`}
                >
                  {entry.output}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <DirectLinks />
    </TerminalWindow>
  )
}
