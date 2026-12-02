import { Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder module owned by a later unit. Replace wholesale, keep the
 * default export and the `#contact` section id.
 */
export default function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-shell"
    >
      <div className="container-ws">
        <SectionHeader
          index="05"
          label="connect"
          title="Contact"
          id="contact-title"
          note="Reserved for the contact terminal and open-channel details."
        />

        <Panel code="SYS.CONTACT" title="Module pending" status="idle">
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>
        </Panel>
      </div>
    </section>
  )
}
