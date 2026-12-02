import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import { profile } from '@/data/profile'
import { navItems } from '@/data/site'
import { cn } from '@/lib/cn'
import { sectionHref, sectionIds } from '@/lib/navigation'
import { useMediaQuery, useScrollSpy } from '@/hooks'
import { MonoButton, StatusDot } from '@/components/ui'

const loadMobileNav = () => import('./MobileNav')

const MobileNav = lazy(() =>
  loadMobileNav().then((module) => ({ default: module.MobileNav })),
)

function prefetchMobileNav() {
  void loadMobileNav()
}

/**
 * Sticky workstation chrome. Desktop nav shows the terminal label above the
 * human label and derives the active section from scroll position; project
 * detail routes keep Projects active. Small screens get the terminal drawer.
 */
export function SiteHeader() {
  const location = useLocation()
  const spyId = useScrollSpy(sectionIds)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [open, setOpen] = useState(false)

  const toggleRef = useRef<HTMLButtonElement>(null)

  const isHome = location.pathname === '/'
  const isProjects = location.pathname.startsWith('/projects')
  const activeId = isProjects ? 'projects' : isHome ? spyId : ''
  const drawerOpen = open && !isDesktop

  useEffect(() => {
    if (!isDesktop) {
      return
    }

    const frame = window.requestAnimationFrame(() => setOpen(false))
    return () => window.cancelAnimationFrame(frame)
  }, [isDesktop])

  // Keep the motion-heavy drawer out of the initial bundle, then fetch it
  // while the browser is idle so the first tap opens without a wait.
  useEffect(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prefetchMobileNav, {
        timeout: 2000,
      })

      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = window.setTimeout(prefetchMobileNav, 200)
    return () => window.clearTimeout(timeoutId)
  }, [])

  const closeDrawer = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  return (
    <>
      <header
        id="top"
        className="sticky top-0 z-[var(--z-header)] border-b border-line bg-charcoal/95 backdrop-blur-sm"
      >
        <div className="container-ws flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="truncate font-display text-small font-semibold tracking-tight text-paper transition-colors hover:text-accent sm:text-body"
            >
              Jaycee Dela Cruz
            </Link>
            <span className="hidden font-mono text-micro text-accent sm:inline">
              {profile.handle}
            </span>
            <span className="hidden sm:inline-flex">
              <StatusDot tone="ok" label="online" />
            </span>
          </div>

          <nav
            aria-label="Primary"
            className="hidden h-full items-stretch lg:flex"
          >
            <ul className="flex items-stretch gap-1">
              {navItems.map((item) => {
                const active = activeId === item.id

                return (
                  <li key={item.id} className="flex">
                    <a
                      href={sectionHref(item.id)}
                      aria-current={active ? 'location' : undefined}
                      className={cn(
                        'group relative flex h-full flex-col justify-center px-2.5 py-1.5',
                        active ? 'text-accent' : 'text-paper',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'font-mono text-micro leading-none transition-colors',
                          active
                            ? 'text-accent'
                            : 'text-muted group-hover:text-accent',
                        )}
                      >
                        {item.terminal}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-small leading-none">
                        {item.label}
                        {active ? (
                          <span aria-hidden="true">
                            <StatusDot tone="accent" />
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={cn(
                          'absolute inset-x-2 bottom-0 h-0.5 transition-colors',
                          active
                            ? 'bg-accent'
                            : 'bg-transparent group-hover:bg-line-strong',
                        )}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="hidden lg:block">
            <MonoButton
              href={sectionHref('contact')}
              variant="outline"
              size="sm"
            >
              connect
            </MonoButton>
          </div>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((current) => !current)}
            onPointerEnter={prefetchMobileNav}
            onFocus={prefetchMobileNav}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav"
            aria-label={drawerOpen ? 'Close navigation' : 'Open navigation'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line text-paper transition-colors hover:border-accent hover:text-accent lg:hidden"
          >
            {open ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {drawerOpen ? (
        <Suspense fallback={null}>
          <MobileNav
            open={drawerOpen}
            activeId={activeId}
            onClose={closeDrawer}
          />
        </Suspense>
      ) : null}
    </>
  )
}
