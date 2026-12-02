import { useCallback, useEffect, useRef, useState } from 'react'

import { createPortal } from 'react-dom'

import { useBodyScrollLock, useEscapeKey, useFocusTrap } from '@/hooks'
import type { SchematicFigure } from '@/sections/projects/docs/figures'

import {
  LightboxFigureCanvas,
  LightboxFooterControls,
  LightboxHeader,
} from './LightboxControls'

const ZOOM_STEPS = [1, 1.5, 2] as const
type Zoom = (typeof ZOOM_STEPS)[number]

type LightboxProps = {
  open: boolean
  figures: readonly SchematicFigure[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}

/**
 * Full-screen schematic viewer. Rendered through a portal so the docs entrance
 * transform cannot become its containing block. Focus, scroll, Escape, arrows,
 * and zoom keys are owned here; focus returns to the triggering figure button
 * when the trap releases.
 */
export function Lightbox({
  open,
  figures,
  index,
  onClose,
  onIndexChange,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState<Zoom>(1)

  const total = figures.length
  const figure = figures[index]

  useBodyScrollLock(open)
  useEscapeKey(onClose, open)
  useFocusTrap(dialogRef, open)

  const changeZoom = useCallback((direction: 1 | -1) => {
    setZoom((current) => {
      const position = ZOOM_STEPS.indexOf(current)
      const next = Math.min(
        Math.max(position + direction, 0),
        ZOOM_STEPS.length - 1,
      )

      return ZOOM_STEPS[next] ?? 1
    })
  }, [])

  const goTo = useCallback(
    (offset: number) => {
      if (total === 0) {
        return
      }

      onIndexChange((index + offset + total) % total)
    },
    [index, total, onIndexChange],
  )

  useEffect(() => {
    if (!open) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(-1)
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goTo(1)
        return
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        changeZoom(1)
        return
      }

      if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        changeZoom(-1)
        return
      }

      if (event.key === '0') {
        event.preventDefault()
        setZoom(1)
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, goTo, changeZoom])

  if (!open || !figure || typeof document === 'undefined') {
    return null
  }

  const position = index + 1
  const atMinZoom = zoom === ZOOM_STEPS[0]
  const atMaxZoom = zoom === ZOOM_STEPS[ZOOM_STEPS.length - 1]

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-lightbox)] flex items-stretch justify-center bg-charcoal/95 p-3 print:hidden sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Figure viewer"
        aria-describedby="lightbox-figure-description"
        tabIndex={-1}
        className="flex h-full w-full max-w-5xl flex-col border border-line bg-deep"
      >
        <LightboxHeader
          position={position}
          total={total}
          label={figure.label}
          onClose={onClose}
        />

        <LightboxFigureCanvas zoom={zoom} ascii={figure.ascii} />

        <div className="shrink-0 border-t border-line px-3 py-3 sm:px-4">
          <p className="max-w-[72ch] text-small text-paper">{figure.caption}</p>

          <div className="mt-3">
            <LightboxFooterControls
              total={total}
              zoomPercent={Math.round(zoom * 100)}
              atMinZoom={atMinZoom}
              atMaxZoom={atMaxZoom}
              onPrevious={() => goTo(-1)}
              onNext={() => goTo(1)}
              onZoomIn={() => changeZoom(1)}
              onZoomOut={() => changeZoom(-1)}
              onZoomReset={() => setZoom(1)}
            />
          </div>
        </div>

        <p id="lightbox-figure-description" className="sr-only">
          {figure.alt}
        </p>
        <p aria-live="polite" className="sr-only">
          Figure {position} of {total}: {figure.label}
        </p>
      </div>
    </div>,
    document.body,
  )
}
