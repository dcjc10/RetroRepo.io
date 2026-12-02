import { useRef } from 'react'

import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { profile } from '@/data/profile'
import { navItems } from '@/data/site'
import { cn } from '@/lib/cn'
import { navTone, sectionHref } from '@/lib/navigation'
import {
  useBodyScrollLock,
  useEscapeKey,
  useFocusTrap,
  usePrefersReducedMotion,
} from '@/hooks'
import { StatusDot } from '@/components/ui'

type MobileNavProps = {
  open: boolean
  activeId: string
  onClose: () => void
}

/**
 * Full-screen terminal drawer for small screens. Owns its own scroll lock,
 * Escape handling, focus trap, and entrance motion; the header owns the toggle
 * and restores focus to it through `onClose`.
 */
export function MobileNav({ open, activeId, onClose }: MobileNavProps) {
  const reducedMotion = usePrefersReducedMotion()
  const drawerRef = useRef<HTMLDivElement>(null)

  useBodyScrollLock(open)
  useEscapeKey(onClose, open)
  useFocusTrap(drawerRef, open)

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={drawerRef}
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[var(--z-overlay)] flex h-dvh flex-col bg-deep lg:hidden"
          initial={reducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
          transition={{
            duration: reducedMotion ? 0 : 0.18,
            ease: [0.22, 1, 0.36, 1] as const,
          }}
        >
          <div className="crt-scanlines" aria-hidden="true" />

          <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line px-4">
            <span className="label">navigation // {profile.handle}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="inline-flex h-11 w-11 items-center justify-center border border-line text-paper transition-colors hover:border-accent hover:text-accent"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto">
            <ul className="px-4 py-2">
              {navItems.map((item) => {
                const active = activeId === item.id

                return (
                  <li key={item.id} className="border-b border-line">
                    <a
                      href={sectionHref(item.id)}
                      onClick={onClose}
                      aria-current={active ? 'location' : undefined}
                      className="group flex min-h-16 items-center justify-between gap-4 py-3"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span
                          aria-hidden="true"
                          className={cn(
                            'font-mono text-micro',
                            active ? 'text-accent' : 'text-muted',
                          )}
                        >
                          {item.terminal}
                        </span>
                        <span
                          className={cn(
                            'font-display text-heading tracking-tight',
                            active
                              ? 'text-accent'
                              : 'text-paper group-hover:text-accent',
                          )}
                        >
                          <span className="uppercase">{item.label}</span>
                        </span>
                      </span>
                      <span aria-hidden="true">
                        <StatusDot
                          tone={active ? 'accent' : navTone[item.status]}
                        />
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="shrink-0 border-t border-line px-4 py-4">
            <div className="flex flex-col gap-2 text-small sm:flex-row sm:items-center sm:justify-between">
              <a
                href={`mailto:${profile.email}`}
                className="break-all text-muted transition-colors hover:text-accent"
              >
                {profile.email}
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                github.com/dcjc10
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
