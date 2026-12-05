import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

import { profile } from '@/data/profile'
import {
  useBodyScrollLock,
  useEscapeKey,
  useFocusTrap,
  useMediaQuery,
} from '@/hooks'
import type { DossierTarget } from '@/session/types'

import { DossierBlockView } from './blocks'
import { buildDossier, type DossierDoc } from './docModel'
import { usePagination } from './usePagination'
import './dossier.css'

type DossierDialogProps = {
  target: DossierTarget
  onClose: () => void
}

/**
 * Route-level dossier window. The document is derived from typed data, then
 * rendered by an inner window that owns focus, the active tab and measurement.
 * Keying by dossier + layout tier resets tab/page state when either changes.
 */
export function DossierDialog({ target, onClose }: DossierDialogProps) {
  const isMobile = useMediaQuery('(max-width: 768px)')
  const doc = useMemo(
    () => buildDossier(target, { includeOverviewLinks: isMobile }),
    [target, isMobile],
  )

  if (!doc) {
    return null
  }

  return (
    <DossierWindow
      key={`${doc.id}:${isMobile ? 'mobile' : 'desktop'}`}
      doc={doc}
      mobile={isMobile}
      onClose={onClose}
    />
  )
}

type DossierWindowProps = {
  doc: DossierDoc
  mobile: boolean
  onClose: () => void
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function DossierWindow({ doc, mobile, onClose }: DossierWindowProps) {
  const [activeTabId, setActiveTabId] = useState(doc.tabs[0].id)
  const activeTab =
    doc.tabs.find((tab) => tab.id === activeTabId) ?? doc.tabs[0]

  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const cloneRef = useRef<HTMLDivElement>(null)
  const tablistRef = useRef<HTMLDivElement>(null)
  const liveRef = useRef<HTMLDivElement>(null)
  const lastAnnouncement = useRef<string | null>(null)
  const titleId = useId()

  const pagination = usePagination({
    bodyRef,
    cloneRef,
    blocks: activeTab.blocks,
    resetKey: `${doc.id}:${activeTab.id}`,
  })

  useFocusTrap(panelRef, true)
  useEscapeKey(onClose, true)
  useBodyScrollLock(true)

  // Own the document title while the dossier is mounted.
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${doc.documentName} — ${profile.name}`

    return () => {
      document.title = previousTitle
    }
  }, [doc.documentName])

  // Focus the dialog itself on open so `aria-labelledby` is announced. The
  // focus trap then keeps Tab inside.
  useLayoutEffect(() => {
    const panel = panelRef.current

    if (panel && !panel.contains(document.activeElement)) {
      panel.focus({ preventScroll: true })
    }
  }, [])

  // Opening appends a log entry, which can unmount the row that opened the
  // dossier. If the opener is gone, return focus to the prompt rather than
  // dropping it on the document body.
  useEffect(() => {
    return () => {
      window.setTimeout(() => {
        if (document.querySelector('[data-testid="dossier"]')) {
          return
        }

        const active = document.activeElement

        if (
          !active ||
          active === document.body ||
          (active instanceof HTMLElement && !active.isConnected)
        ) {
          document
            .querySelector<HTMLInputElement>('[data-testid="prompt-input"]')
            ?.focus()
        }
      }, 0)
    }
  }, [])

  // If a focused pager button becomes disabled at an end, the browser can drop
  // focus to the body. Keep focus anchored inside the dialog.
  useEffect(() => {
    const panel = panelRef.current

    if (!panel) {
      return
    }

    const active = document.activeElement

    if (!(active instanceof HTMLElement) || !panel.contains(active)) {
      panel.focus({ preventScroll: true })
    }
  }, [pagination.pageIndex])

  // Polite page announcements, skipped on mount so opening is quiet.
  useEffect(() => {
    const message = `Page ${pagination.pageIndex + 1} of ${pagination.pageCount}`

    if (lastAnnouncement.current === null) {
      lastAnnouncement.current = message
      return
    }

    if (lastAnnouncement.current === message) {
      return
    }

    lastAnnouncement.current = message

    if (liveRef.current) {
      liveRef.current.textContent = message
    }
  }, [pagination.pageIndex, pagination.pageCount])

  const selectTab = (tabId: string, moveFocus: boolean) => {
    if (tabId !== activeTab.id) {
      setActiveTabId(tabId)
      pagination.reset()
    }

    if (moveFocus) {
      window.requestAnimationFrame(() => {
        tablistRef.current
          ?.querySelector<HTMLButtonElement>(`[data-tab="${tabId}"]`)
          ?.focus()
      })
    }
  }

  const onFrameKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || event.defaultPrevented) {
      return
    }

    const panel = panelRef.current

    if (!panel) {
      return
    }

    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        element.getClientRects().length > 0 &&
        !element.hasAttribute('disabled') &&
        !element.closest('[aria-hidden="true"]') &&
        getComputedStyle(element).visibility !== 'hidden',
    )

    if (focusables.length === 0) {
      event.preventDefault()
      return
    }

    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    if (!first || !last) {
      event.preventDefault()
      return
    }

    const active = document.activeElement
    const inside =
      active instanceof HTMLElement && panel.contains(active)
    let target: HTMLElement | null = null

    if (!inside || active === panel) {
      target = event.shiftKey ? last : first
    } else if (event.shiftKey && active === first) {
      target = last
    } else if (!event.shiftKey && active === last) {
      target = first
    }

    if (!target) {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    target.focus()
  }

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target

    if (!(target instanceof HTMLElement) || !target.matches('[role="tab"]')) {
      return
    }

    const currentIndex = doc.tabs.findIndex(
      (tab) => tab.id === target.dataset.tab,
    )

    if (currentIndex < 0) {
      return
    }

    const lastIndex = doc.tabs.length - 1
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = lastIndex
        break
      default:
        return
    }

    event.preventDefault()
    selectTab(doc.tabs[nextIndex].id, true)
  }

  // Page with Left/Right and jump with Home/End while focus is in the dialog
  // but not on a tab (the tablist handles its own arrow keys).
  const onGlobalKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (document.documentElement.dataset.boot === 'running') {
      return
    }

    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
      return
    }

    const target = event.target

    if (!(target instanceof Element)) {
      return
    }

    if (target.closest('[role="tab"]')) {
      return
    }

    if (target.closest('input, textarea, select, [contenteditable="true"]')) {
      return
    }

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        pagination.next()
        break
      case 'ArrowLeft':
        event.preventDefault()
        pagination.prev()
        break
      case 'Home':
        event.preventDefault()
        pagination.goTo(0)
        break
      case 'End':
        event.preventDefault()
        pagination.goTo(pagination.pageCount - 1)
        break
      default:
        break
    }
  })

  useEffect(() => {
    const handler = (event: KeyboardEvent) => onGlobalKeyDown(event)

    document.addEventListener('keydown', handler)

    return () => document.removeEventListener('keydown', handler)
  }, [])

  const page = pagination.pages[pagination.pageIndex] ?? []
  const panelId = `${titleId}-panel`
  const pageLabel = `${String(pagination.pageIndex + 1).padStart(2, '0')} / ${String(pagination.pageCount).padStart(2, '0')}`

  return (
    <div
      className="dossier-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={panelRef}
        className="dossier-frame"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="dossier"
        tabIndex={-1}
        onKeyDown={onFrameKeyDown}
      >
        <header className="dossier-header">
          <div className="dossier-heading">
            <div className="dossier-title-line">
              {doc.code ? (
                <>
                  <span className="dossier-code">{doc.code}</span>
                  <span className="dossier-code-sep" aria-hidden="true">
                    /
                  </span>
                </>
              ) : null}
              <h2
                className="dossier-title"
                id={titleId}
                data-testid="dossier-title"
              >
                {doc.title}
              </h2>
            </div>
            <p className="dossier-category">{doc.category}</p>
          </div>

          <div className="dossier-header-actions">
            <span className="dossier-status" data-tone={doc.statusTone}>
              <span className="dossier-status-dot" aria-hidden="true" />
              {doc.status}
            </span>

            <button
              type="button"
              className="dossier-close"
              data-testid="dossier-close"
              onClick={onClose}
            >
              close <span className="dossier-close-key">[esc]</span>
            </button>
          </div>
        </header>

        <div className="dossier-main">
          <aside className="dossier-rail" aria-label="Dossier sections">
            <div
              ref={tablistRef}
              className="dossier-tablist"
              role="tablist"
              aria-label="Dossier sections"
              aria-orientation={mobile ? 'horizontal' : 'vertical'}
              onKeyDown={onTabKeyDown}
            >
              {doc.tabs.map((tab, index) => {
                const selected = tab.id === activeTab.id

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`${titleId}-tab-${tab.id}`}
                    className="dossier-tab"
                    aria-selected={selected}
                    aria-controls={panelId}
                    tabIndex={selected ? 0 : -1}
                    data-testid="dossier-tab"
                    data-tab={tab.id}
                    onClick={() => selectTab(tab.id, false)}
                  >
                    <span className="dossier-tab-index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="dossier-tab-label">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="dossier-rail-foot">
              {doc.links.length > 0 ? (
                <div className="dossier-rail-links">
                  {doc.links.map((link) =>
                    link.href ? (
                      <a
                        key={link.label}
                        className="dossier-rail-link"
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span
                        key={link.label}
                        className="dossier-rail-link dossier-rail-link--muted"
                      >
                        {link.label} · {link.note}
                      </span>
                    ),
                  )}
                </div>
              ) : null}

              <span className="dossier-rail-hint">esc close</span>
            </div>
          </aside>

          <div
            className="dossier-content"
            role="tabpanel"
            id={panelId}
            aria-labelledby={`${titleId}-tab-${activeTab.id}`}
          >
            <div className="dossier-body-wrap">
              <div
                ref={bodyRef}
                className="dossier-body"
                data-testid="dossier-body"
                data-scroll-guard
              >
                <div
                  className="dossier-list dossier-list--page"
                  data-scroll-guard
                >
                  {page.map((blockIndex) => {
                    const block = activeTab.blocks[blockIndex]

                    if (!block) {
                      return null
                    }

                    return (
                      <DossierBlockView
                        key={`${activeTab.id}-${blockIndex}`}
                        block={block}
                        scale={pagination.scaleFor(blockIndex)}
                        clipped={pagination.isClipped(blockIndex)}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Measurement clone: same width, padding and type, never shown. */}
              <div
                ref={cloneRef}
                className="dossier-body dossier-body--clone"
                aria-hidden="true"
              >
                <div className="dossier-list" data-dossier-list>
                  {activeTab.blocks.map((block, index) => (
                    <DossierBlockView
                      key={`clone-${activeTab.id}-${index}`}
                      block={block}
                    />
                  ))}
                </div>
              </div>
            </div>

            <footer className="dossier-pager">
              <button
                type="button"
                className="dossier-pager-btn"
                data-testid="dossier-prev"
                disabled={pagination.pageIndex === 0}
                onClick={pagination.prev}
              >
                ‹ prev
              </button>

              <span
                className="dossier-page-current"
                data-testid="dossier-page"
              >
                {pageLabel}
              </span>

              <span className="dossier-pager-right">
                <button
                  type="button"
                  className="dossier-pager-btn"
                  data-testid="dossier-next"
                  disabled={
                    pagination.pageIndex >= pagination.pageCount - 1
                  }
                  onClick={pagination.next}
                >
                  next ›
                </button>

                <span className="dossier-pager-hint">esc close</span>
              </span>
            </footer>
          </div>
        </div>

        <div
          ref={liveRef}
          className="dossier-live"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />
      </div>
    </div>
  )
}
