import { CommandButton, TerminalWindow } from '@/components/ui'
import { usePrefersReducedMotion, useTypewriter } from '@/hooks'
import { sectionHref } from '@/lib/navigation'

/** Typed script; each entry is one rendered line. */
const script = [
  '$ whoami',
  'Jaycee Dela Cruz',
  '$ cat role.txt',
  'Information Technology Student — full-stack development',
  'Pampanga State University',
  '$ cat status.txt',
  'CapMatch thesis in progress. Portfolio rebuilt as a workstation.',
] as const

const commandRows = [
  { id: 'about', command: 'whoami', description: 'about' },
  { id: 'projects', command: 'ls projects', description: 'projects' },
  { id: 'skills', command: 'cat stack', description: 'skills' },
  { id: 'contact', command: 'connect', description: 'contact' },
] as const

const summary =
  'Terminal introduction. whoami returns Jaycee Dela Cruz. cat role.txt returns Information Technology Student, full-stack development, Pampanga State University. cat status.txt returns: CapMatch thesis in progress. Portfolio rebuilt as a workstation.'

function TypedLine({ line }: { line: string }) {
  if (line.length === 0) {
    return <p aria-hidden="true">{'\u00A0'}</p>
  }

  if (line.startsWith('$')) {
    return (
      <p>
        <span className="text-accent">$</span>
        {line.slice(1)}
      </p>
    )
  }

  return <p>{line}</p>
}

/**
 * Terminal hero module: one typed boot script, a live caret, and four section
 * commands. The visual output is deliberately not announced; the sr-only
 * summary carries the same text statically.
 */
export default function TerminalIntro() {
  const reducedMotion = usePrefersReducedMotion()
  const { output, isTyping, skip, restart } = useTypewriter({
    lines: script,
    speed: 16,
    startDelay: 150,
  })

  function scrollToSection(id: string) {
    const target = document.getElementById(id)

    if (!target) {
      return
    }

    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
    window.history.replaceState(null, '', sectionHref(id))
  }

  return (
    <TerminalWindow
      title="jaycee@workstation"
      path="bash — ~/home"
      actions={
        reducedMotion ? undefined : (
          <button
            type="button"
            onClick={isTyping ? skip : restart}
            aria-label={
              isTyping ? 'Skip typing animation' : 'Replay typing animation'
            }
            className="inline-flex min-h-6 items-center border border-transparent px-1 font-mono text-micro uppercase tracking-[0.14em] text-muted transition-colors hover:text-accent focus-visible:border-accent"
          >
            {isTyping ? 'skip' : 'replay'}
          </button>
        )
      }
      bodyClassName="flex flex-col p-4 sm:p-5"
    >
      <p className="sr-only">{summary}</p>

      <div className="home-terminal-output">
        <div className="grid whitespace-pre-wrap break-words font-mono text-small leading-[1.65]">
          {/* Invisible full script pins the final height at every width. */}
          <div
            aria-hidden="true"
            className="invisible col-start-1 row-start-1"
          >
            {script.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <div
            aria-live="off"
            className="col-start-1 row-start-1 text-paper"
          >
            {script.map((source, index) => (
              <TypedLine key={source} line={output[index] ?? ''} />
            ))}
          </div>
        </div>
      </div>

      <div
        className="mt-2 flex items-center gap-2 font-mono text-small"
        aria-hidden="true"
      >
        <span className="text-accent">$</span>
        <span className="caret" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {commandRows.map((row) => (
          <div
            key={row.id}
            className="min-w-0 grow basis-full min-[360px]:basis-[calc(50%_-_0.5rem)] sm:basis-0"
          >
            <CommandButton
              command={row.command}
              description={row.description}
              onSelect={() => scrollToSection(row.id)}
              className="h-full"
            />
          </div>
        ))}
      </div>
    </TerminalWindow>
  )
}
