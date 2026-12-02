import type { ReactNode } from 'react'

import { CrtOverlay } from '@/components/effects'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import { SkipLink } from './SkipLink'

type LayoutProps = {
  children: ReactNode
}

/**
 * Page shell: skip target, sticky workstation header, main landmark, shutdown
 * footer, and the fixed CRT texture stack. Texture layers never take input.
 */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-charcoal">
      <SkipLink />
      <SiteHeader />

      <main
        id="main"
        tabIndex={-1}
        className="min-h-[60dvh] flex-1 focus:outline-none"
      >
        {children}
      </main>

      <SiteFooter />

      <div className="crt-scanlines" aria-hidden="true" />
      <div className="crt-grain" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
      <CrtOverlay />
    </div>
  )
}
