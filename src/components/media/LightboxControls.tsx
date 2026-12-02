import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

export const lightboxControlClass =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-transparent text-paper transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-40'

type CloseProps = {
  onClose: () => void
}

export function LightboxCloseButton({ onClose }: CloseProps) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close figure viewer"
      className={lightboxControlClass}
    >
      <X size={18} aria-hidden="true" />
    </button>
  )
}

type HeaderProps = {
  position: number
  total: number
  label: string
  onClose: () => void
}

/** Figure counter, current label, and close control. */
export function LightboxHeader({
  position,
  total,
  label,
  onClose,
}: HeaderProps) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-3 py-3 sm:px-4">
      <div className="min-w-0">
        <p className="font-mono text-micro uppercase tracking-[0.16em] text-accent">
          FIG {String(position).padStart(2, '0')} /{' '}
          {String(total).padStart(2, '0')}
        </p>
        <p className="mt-1 truncate font-display text-small uppercase tracking-[0.06em] text-paper">
          {label}
        </p>
      </div>

      <LightboxCloseButton onClose={onClose} />
    </div>
  )
}

type CanvasProps = {
  zoom: number
  ascii: string
}

/** Scrollable screen that scales the ASCII without touching page layout. */
export function LightboxFigureCanvas({ zoom, ascii }: CanvasProps) {
  return (
    <div className="min-h-0 flex-1 overflow-auto bg-[#080808] p-3 sm:p-4">
      <div
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
        }}
        className="w-max"
      >
        <pre
          className="whitespace-pre font-mono text-micro leading-tight text-paper"
          aria-hidden="true"
        >{ascii}</pre>
      </div>
    </div>
  )
}

type FooterControlsProps = {
  total: number
  zoomPercent: number
  atMinZoom: boolean
  atMaxZoom: boolean
  onPrevious: () => void
  onNext: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomReset: () => void
}

/** Previous / next, zoom controls, zoom readout, and the key hint line. */
export function LightboxFooterControls({
  total,
  zoomPercent,
  atMinZoom,
  atMaxZoom,
  onPrevious,
  onNext,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: FooterControlsProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={total < 2}
            aria-label="Previous figure"
            className={lightboxControlClass}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={total < 2}
            aria-label="Next figure"
            className={lightboxControlClass}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={atMinZoom}
            aria-label="Zoom out"
            className={lightboxControlClass}
          >
            <ZoomOut size={18} aria-hidden="true" />
          </button>
          <span className="min-w-12 text-center font-mono text-micro text-muted">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={atMaxZoom}
            aria-label="Zoom in"
            className={lightboxControlClass}
          >
            <ZoomIn size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onZoomReset}
            disabled={atMinZoom}
            aria-label="Reset zoom"
            className={lightboxControlClass}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mt-3 font-mono text-micro tracking-[0.08em] text-muted">
        ± zoom · ← → navigate · esc close
      </p>
    </>
  )
}
