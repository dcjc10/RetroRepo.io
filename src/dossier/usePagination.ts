import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

/** A block is never scaled below 78% before the page clips it. */
const MIN_SCALE = 0.78
const SCALE_STEPS = 7

export type PaginationLayout = {
  pages: readonly (readonly number[])[]
  blockScales: Readonly<Record<number, number>>
  clippedBlocks: readonly number[]
}

export type PaginationController = {
  pages: readonly (readonly number[])[]
  pageIndex: number
  pageCount: number
  /** `02 / 07`, zero-padded on both sides. */
  indicator: string
  scaleFor: (blockIndex: number) => number
  isClipped: (blockIndex: number) => boolean
  goTo: (pageIndex: number) => void
  next: () => void
  prev: () => void
  reset: () => void
}

type UsePaginationOptions = {
  /** The visible, clipped content box. Its padding defines the usable area. */
  bodyRef: RefObject<HTMLElement | null>
  /** The invisible clone layer; must share the body's width and typography. */
  cloneRef: RefObject<HTMLElement | null>
  /** Identity of the visible block list; a new array forces a re-measure. */
  blocks: readonly unknown[]
  /** Diagnostic label for dev warnings (dossier + tab). */
  resetKey: string
}

function samePages(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): boolean {
  if (a.length !== b.length) {
    return false
  }

  for (let page = 0; page < a.length; page += 1) {
    const left = a[page]
    const right = b[page]

    if (!left || !right || left.length !== right.length) {
      return false
    }

    for (let index = 0; index < left.length; index += 1) {
      if (left[index] !== right[index]) {
        return false
      }
    }
  }

  return true
}

function sameScales(
  a: Readonly<Record<number, number>>,
  b: Readonly<Record<number, number>>,
): boolean {
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)

  if (aKeys.length !== bKeys.length) {
    return false
  }

  for (const key of aKeys) {
    if (a[Number(key)] !== b[Number(key)]) {
      return false
    }
  }

  return true
}

function sameLayout(a: PaginationLayout, b: PaginationLayout): boolean {
  return (
    samePages(a.pages, b.pages) &&
    sameScales(a.blockScales, b.blockScales) &&
    a.clippedBlocks.length === b.clippedBlocks.length &&
    a.clippedBlocks.every(
      (blockIndex, index) => blockIndex === b.clippedBlocks[index],
    )
  )
}

function layoutSignature(layout: PaginationLayout): string {
  return `${layout.pages.map((page) => page.join(',')).join('|')}::${JSON.stringify(layout.blockScales)}::${layout.clippedBlocks.join(',')}`
}

/**
 * Measures every `[data-block]` in the hidden clone layer, groups them into
 * pages that fit the visible body, and returns the current page. The visible
 * layer renders one page only; the body never scrolls.
 */
export function usePagination({
  bodyRef,
  cloneRef,
  blocks,
  resetKey,
}: UsePaginationOptions): PaginationController {
  const [layout, setLayout] = useState<PaginationLayout>(() => ({
    pages: [blocks.map((_, index) => index)],
    blockScales: {},
    clippedBlocks: [],
  }))
  const [rawPageIndex, setRawPageIndex] = useState(0)

  useLayoutEffect(() => {
    const body = bodyRef.current
    const clone = cloneRef.current

    if (!body || !clone) {
      return
    }

    let disposed = false
    let frame = 0

    const measure = () => {
      if (disposed) {
        return
      }

      const bodyStyle = getComputedStyle(body)
      const paddingTop = Number.parseFloat(bodyStyle.paddingTop) || 0
      const paddingBottom = Number.parseFloat(bodyStyle.paddingBottom) || 0
      const limit = body.clientHeight - paddingTop - paddingBottom - 1

      if (limit <= 0) {
        return
      }

      const nodes = Array.from(
        clone.querySelectorAll<HTMLElement>('[data-block]'),
      )

      // Reset any scale left from a previous measurement before reading
      // natural heights.
      for (const node of nodes) {
        node.style.fontSize = ''
      }

      const heights = nodes.map((node) => node.getBoundingClientRect().height)
      const blockScales: Record<number, number> = {}
      const clippedBlocks: number[] = []

      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index]
        const naturalHeight = heights[index] ?? 0

        if (!node || naturalHeight <= limit) {
          continue
        }

        // One block taller than the page: scale it down (min 0.78) and force
        // it onto its own page.
        node.style.fontSize = `${MIN_SCALE}em`
        const minimumHeight = node.getBoundingClientRect().height

        if (minimumHeight > limit) {
          blockScales[index] = MIN_SCALE
          clippedBlocks.push(index)
          heights[index] = minimumHeight
          node.style.fontSize = ''
          continue
        }

        let low = MIN_SCALE
        let high = 1
        let best = MIN_SCALE
        let bestHeight = minimumHeight

        for (let step = 0; step < SCALE_STEPS; step += 1) {
          const mid = (low + high) / 2
          node.style.fontSize = `${mid}em`
          const midHeight = node.getBoundingClientRect().height

          if (midHeight <= limit) {
            low = mid
            best = mid
            bestHeight = midHeight
          } else {
            high = mid
          }
        }

        blockScales[index] = best
        heights[index] = bestHeight
        node.style.fontSize = ''
      }

      const list = clone.querySelector<HTMLElement>('[data-dossier-list]')
      const gap = list
        ? Number.parseFloat(getComputedStyle(list).rowGap) || 0
        : 0

      const pages: number[][] = []
      let currentPage: number[] = []
      let usedHeight = 0

      for (let index = 0; index < heights.length; index += 1) {
        const height = heights[index] ?? 0

        // Scaled blocks always get a page of their own.
        if (blockScales[index] !== undefined) {
          if (currentPage.length > 0) {
            pages.push(currentPage)
            currentPage = []
            usedHeight = 0
          }

          pages.push([index])
          continue
        }

        if (currentPage.length === 0) {
          currentPage = [index]
          usedHeight = height
          continue
        }

        const nextHeight = usedHeight + gap + height

        if (nextHeight <= limit) {
          currentPage.push(index)
          usedHeight = nextHeight
        } else {
          pages.push(currentPage)
          currentPage = [index]
          usedHeight = height
        }
      }

      if (currentPage.length > 0) {
        pages.push(currentPage)
      }

      if (pages.length === 0) {
        pages.push([])
      }

      const nextLayout: PaginationLayout = {
        pages,
        blockScales,
        clippedBlocks,
      }

      setLayout((previous) =>
        sameLayout(previous, nextLayout) ? previous : nextLayout,
      )
      setRawPageIndex((previous) =>
        Math.min(previous, pages.length - 1),
      )

      if (import.meta.env.DEV) {
        const overflowing = pages.filter((page) => {
          const total = page.reduce(
            (sum, blockIndex, position) =>
              sum +
              (heights[blockIndex] ?? 0) +
              (position > 0 ? gap : 0),
            0,
          )

          return total > limit + 1
        })

        if (overflowing.length > 0) {
          console.warn(
            `[dossier] ${overflowing.length} page(s) overflow in "${resetKey}" (${layoutSignature(nextLayout)})`,
          )
        }

        if (clippedBlocks.length > 0) {
          console.warn(
            `[dossier] ${clippedBlocks.length} block(s) clipped in "${resetKey}"`,
          )
        }
      }
    }

    measure()
    frame = window.requestAnimationFrame(measure)

    const observer = new ResizeObserver(() => measure())
    observer.observe(body)

    const fontSet = document.fonts
    if (fontSet) {
      void fontSet.ready.then(
        () => measure(),
        () => undefined,
      )
    }

    window.addEventListener('resize', measure)

    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [blocks, resetKey, bodyRef, cloneRef])

  const pageCount = layout.pages.length
  const pageIndex = Math.min(rawPageIndex, pageCount - 1)
  const indicator = `${String(pageIndex + 1).padStart(2, '0')} / ${String(pageCount).padStart(2, '0')}`

  const goTo = (nextPage: number) => {
    setRawPageIndex(Math.max(0, Math.min(nextPage, pageCount - 1)))
  }

  return {
    pages: layout.pages,
    pageIndex,
    pageCount,
    indicator,
    scaleFor: (blockIndex) => layout.blockScales[blockIndex] ?? 1,
    isClipped: (blockIndex) => layout.clippedBlocks.includes(blockIndex),
    goTo,
    next: () => goTo(pageIndex + 1),
    prev: () => goTo(pageIndex - 1),
    reset: () => setRawPageIndex(0),
  }
}
