import { ScreenReaderText } from '@/components/ui'

import { contactLinks } from './links'

const linkClass =
  'text-small text-paper underline decoration-line underline-offset-4 transition-colors hover:text-accent'

const routes = [
  { label: 'GitHub', href: contactLinks.github.href, external: true },
  { label: 'Email', href: contactLinks.email.href, external: false },
  { label: 'CapMatch', href: contactLinks.capmatch.href, external: true },
] as const

/**
 * Static copy of the terminal routes as ordinary links, so keyboard and AT
 * users are never forced through the command metaphor.
 */
export function DirectLinks() {
  return (
    <nav aria-label="Contact links" className="mt-5 border-t border-line pt-3">
      <p className="label">direct links</p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {routes.map((route) => (
          <li key={route.label}>
            <a
              href={route.href}
              className={linkClass}
              {...(route.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {route.label}
              {route.external ? (
                <ScreenReaderText> (opens in a new tab)</ScreenReaderText>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
