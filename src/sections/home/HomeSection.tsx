import { MonoButton, SectionHeader, StatusDot } from '@/components/ui'
import { profile } from '@/data/profile'
import { sectionHref } from '@/lib/navigation'

import FeaturedPanel from './dashboard/FeaturedPanel'
import FocusPanel from './dashboard/FocusPanel'
import IdentityPanel from './dashboard/IdentityPanel'
import StackPanel from './dashboard/StackPanel'
import StatusPanel from './dashboard/StatusPanel'
import TerminalIntro from './TerminalIntro'
import './home.css'

const asciiRule = '────────────────────────────────────────────'

/**
 * Homepage: identity and terminal introduction, followed by a five-panel
 * developer dashboard. The only page-level h1 lives here.
 */
export default function HomeSection() {
  return (
    <section id="home" aria-labelledby="home-title" className="section-shell">
      <div className="container-ws">
        <div className="grid min-w-0 items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-micro uppercase tracking-[0.16em] text-accent">
                SYS.00 // POWER ON
              </span>
              <StatusDot tone="ok" label="workstation: online" />
            </div>

            <h1
              id="home-title"
              className="mt-5 font-display text-display-xl uppercase text-paper"
            >
              Jaycee Dela Cruz
            </h1>

            <p className="mt-6 font-mono text-small text-paper sm:text-body">
              {profile.role} · {profile.focus}
            </p>
            <p className="mt-1 font-mono text-small text-muted">
              {profile.school}
            </p>

            <div
              aria-hidden="true"
              className="home-ascii-rule mt-6 font-mono text-micro leading-none"
            >
              {asciiRule}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MonoButton href={sectionHref('projects')} variant="solid">
                view projects
              </MonoButton>
              <MonoButton href={sectionHref('contact')} variant="outline">
                connect
              </MonoButton>
            </div>
          </div>

          <TerminalIntro />
        </div>

        <section
          aria-labelledby="home-dashboard-title"
          className="mt-16 sm:mt-20"
        >
          <SectionHeader
            index="SYS"
            label="workstation overview"
            title="Developer dashboard"
            id="home-dashboard-title"
            note="Identity, focus, the featured build, stack, and runtime status."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
            <IdentityPanel className="md:col-span-1 lg:col-span-3" />
            <FocusPanel className="md:col-span-1 lg:col-span-3" />
            <FeaturedPanel className="md:col-span-2 lg:col-span-4" />
            <StackPanel className="md:col-span-2 lg:col-span-2" />
            <StatusPanel className="md:col-span-2 lg:col-span-6" />
          </div>
        </section>
      </div>
    </section>
  )
}
