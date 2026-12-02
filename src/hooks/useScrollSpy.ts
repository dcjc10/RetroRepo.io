import { useEffect, useState } from 'react'

type ScrollSpyOptions = {
  /** IntersectionObserver margin; the default reads a band near the upper third. */
  rootMargin?: string
}

/**
 * Returns the id of the section currently dominating the viewport.
 *
 * The observer uses a thin reading band so only one section can win at a time;
 * state is updated only when the winning id changes, which prevents thrashing
 * during fast scrolls. A mutation observer re-binds when a route swap replaces
 * the section nodes, so navigation between the home page and project routes
 * does not leave the spy attached to detached elements. Falls back to the
 * first id before any callback fires.
 */
export function useScrollSpy(
  ids: readonly string[],
  options?: ScrollSpyOptions,
): string {
  const idsKey = ids.join('|')
  const rootMargin = options?.rootMargin ?? '-35% 0px -55% 0px'
  const [activeId, setActiveId] = useState(ids[0] ?? '')

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return
    }

    const idList = idsKey.split('|').filter(Boolean)
    const scores = new Map<string, number>()
    let observer: IntersectionObserver | null = null
    let observed: HTMLElement[] = []

    const handleEntries: IntersectionObserverCallback = (entries) => {
      for (const entry of entries) {
        scores.set(
          entry.target.id,
          entry.isIntersecting ? entry.intersectionRect.height : 0,
        )
      }

      let bestId: string | null = null
      let bestScore = 0

      for (const id of idList) {
        const score = scores.get(id) ?? 0

        if (score > bestScore) {
          bestScore = score
          bestId = id
        }
      }

      if (bestId) {
        setActiveId((current) => (current === bestId ? current : bestId))
      }
    }

    const connect = () => {
      const elements = idList
        .map((id) => document.getElementById(id))
        .filter((element): element is HTMLElement => element !== null)

      const changed =
        elements.length !== observed.length ||
        elements.some((element, index) => element !== observed[index])

      if (!changed) {
        return
      }

      if (!observer) {
        observer = new IntersectionObserver(handleEntries, {
          rootMargin,
          threshold: [0, 0.01],
        })
      }

      observer.disconnect()
      scores.clear()
      observed = elements

      for (const element of elements) {
        observer.observe(element)
      }
    }

    connect()

    const mutations =
      typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver(() => connect())

    mutations?.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer?.disconnect()
      mutations?.disconnect()
    }
  }, [idsKey, rootMargin])

  return ids.includes(activeId) ? activeId : (ids[0] ?? '')
}
