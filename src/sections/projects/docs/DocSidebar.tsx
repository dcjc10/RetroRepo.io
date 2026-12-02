import { useRef, useState } from 'react'

import { ChevronDown, ChevronUp, X } from 'lucide-react'

import {
  useBodyScrollLock,
  useEscapeKey,
  useFocusTrap,
  useMediaQuery,
} from '@/hooks'
import { cn } from '@/lib/cn'

type DocNavSection = {
  readonly id: string
  readonly label: string
}

type DocNavProps = {
  sections: readonly DocNavSection[]
  activeId: string
}

function DocNavList({
  sections,
  activeId,
  onSelect,
}: DocNavProps & { onSelect?: (id: string) => void }) {
  return (
    <ol className="border-t border-line">
      {sections.map((section, index) => {
        const active = section.id === activeId

        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={(event) => {
                if (!onSelect) {
                  return
                }

                event.preventDefault()
                onSelect(section.id)
              }}
              aria-current={active ? 'location' : undefined}
              className={cn(
                'flex min-h-11 items-center gap-3 border-b border-line border-l-2 px-3 py-2 font-mono text-micro uppercase tracking-[0.12em] transition-colors',
                active
                  ? 'border-l-accent text-accent'
                  : 'border-l-transparent text-muted hover:border-l-line-strong hover:text-paper focus-visible:border-l-accent focus-visible:bg-panel focus-visible:text-paper',
              )}
            >
              <span className="shrink-0 tabular-nums" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 break-words">{section.label}</span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}

/** Desktop contents rail; sticky inside the documentation grid. */
export function DocSidebar({ sections, activeId }: DocNavProps) {
  return (
    <aside className="sticky top-24 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto pr-2 lg:block print:hidden">
      <nav aria-label="Project documentation contents">
        <p className="label mb-3">contents</p>
        <DocNavList sections={sections} activeId={activeId} />
      </nav>
    </aside>
  )
}

/**
 * Small-screen contents drawer. The trigger stays a plain disclosure button;
 * the panel traps focus, locks scroll, closes on Escape or selection, and
 * returns focus to the trigger through the focus trap's cleanup.
 */
export function DocContentsDrawer({ sections, activeId }: DocNavProps) {
  const [open, setOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const drawerOpen = open && !isDesktop

  useBodyScrollLock(drawerOpen)
  useEscapeKey(() => setOpen(false), drawerOpen)
  useFocusTrap(panelRef, drawerOpen)

  const range = `${String(1).padStart(2, '0')}–${String(
    sections.length,
  ).padStart(2, '0')}`

  const handleSelect = (id: string) => {
    setOpen(false)

    window.setTimeout(() => {
      const target = document.getElementById(id)

      if (!target) {
        return
      }

      window.history.replaceState(null, '', `#${id}`)
      target.scrollIntoView()
    }, 0)
  }

  return (
    <div className="lg:hidden print:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={drawerOpen}
        aria-controls="project-contents-drawer"
        onClick={() => {
          toggleRef.current?.focus()
          setOpen((current) => !current)
        }}
        className="flex min-h-11 w-full items-center justify-between gap-3 border border-line bg-deep px-4 py-3 text-left text-paper transition-colors hover:border-accent"
      >
        <span className="font-mono text-micro uppercase tracking-[0.14em]">
          contents <span className="text-accent">[{range}]</span>
        </span>
        {drawerOpen ? (
          <ChevronUp size={16} aria-hidden="true" />
        ) : (
          <ChevronDown size={16} aria-hidden="true" />
        )}
      </button>

      {drawerOpen ? (
        <div
          id="project-contents-drawer"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Project contents"
          tabIndex={-1}
          className="fixed inset-x-0 top-16 bottom-0 z-[var(--z-overlay)] overflow-y-auto border-t border-line bg-deep p-4"
        >
          <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
            <span className="label">contents // {sections.length} sections</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close contents"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line text-paper transition-colors hover:border-accent hover:text-accent"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Project documentation contents" className="mt-4">
            <DocNavList
              sections={sections}
              activeId={activeId}
              onSelect={handleSelect}
            />
          </nav>
        </div>
      ) : null}
    </div>
  )
}
