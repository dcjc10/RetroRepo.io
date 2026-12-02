import { Panel, SectionHeader, TechnicalRow } from '@/components/ui'
import { capmatch } from '@/data/projects'
import { profile } from '@/data/profile'

import './about.css'
import { aboutProse, interests } from './commandScript'
import { TerminalBiography } from './TerminalBiography'
import { TimelineBlock } from './TimelineBlock'

/**
 * 02 — About. A live terminal session is the anchor; the prose and the verified
 * timeline stay on the page as plain, selectable text.
 */
export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-shell">
      <div className="container-ws">
        <SectionHeader
          index="02"
          label="about"
          title="About"
          id="about-title"
          note="This is a terminal session. The biography is on the page, and every command is live."
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <TerminalBiography />

          <aside
            aria-label="Profile summary"
            className="flex min-w-0 flex-col gap-6"
          >
            <Panel code="SYS.06" title="At a glance" status="ok">
              <TechnicalRow
                label="currently"
                value={`${capmatch.name} — thesis`}
              />
              <TechnicalRow label="studying" value={profile.school} />
              <TechnicalRow
                label="workflow"
                value="opencode + hand review"
              />
              <TechnicalRow
                label="focus"
                value="Full-stack development · backend · architecture"
              />
            </Panel>

            <Panel code="SYS.07" title="Interests">
              <ul>
                {interests.map((interest) => (
                  <li
                    key={interest}
                    className="flex items-baseline gap-3 border-t border-line py-2.5 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="font-mono text-small text-accent"
                    >
                      +
                    </span>
                    <span className="text-small text-paper">{interest}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </aside>
        </div>

        <div className="mt-10 max-w-[var(--measure)] space-y-6 lg:mt-12">
          <p className="text-body text-paper">{aboutProse.thesis}</p>

          <div className="border-l-2 border-accent pl-4 sm:pl-5">
            <h3 className="label text-paper">developer philosophy</h3>
            <p className="mt-2 text-small text-muted sm:text-body">
              {aboutProse.craft}
            </p>
          </div>

          <div>
            <h3 className="label text-paper">ai workflow</h3>
            <p className="mt-2 font-mono text-micro text-muted">
              {aboutProse.ai}
            </p>
          </div>
        </div>

        <TimelineBlock className="mt-10 lg:mt-12" />
      </div>
    </section>
  )
}
