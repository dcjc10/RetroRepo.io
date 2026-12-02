import { Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder module owned by a later unit. Replace wholesale, keep the
 * default export and the `#about` section id.
 */
export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-shell">
      <div className="container-ws">
        <SectionHeader
          index="02"
          label="whoami"
          title="About"
          id="about-title"
          note="Reserved for the profile and terminal biography module."
        />

        <Panel code="SYS.ABOUT" title="Module pending" status="idle">
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>
        </Panel>
      </div>
    </section>
  )
}
