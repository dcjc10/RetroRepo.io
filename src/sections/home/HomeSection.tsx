import { Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder module owned by a later unit. Replace wholesale, keep the
 * default export and the `#home` section id.
 */
export default function HomeSection() {
  return (
    <section id="home" aria-labelledby="home-title" className="section-shell">
      <div className="container-ws">
        <SectionHeader
          index="01"
          label="boot"
          title="Home"
          id="home-title"
          note="Reserved for the workstation overview module."
        />

        <Panel code="SYS.HOME" title="Module pending" status="idle">
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>
        </Panel>
      </div>
    </section>
  )
}
