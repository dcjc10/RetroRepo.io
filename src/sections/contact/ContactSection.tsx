import { SectionHeader } from '@/components/ui'

import { ContactChannels } from './ContactChannels'
import { ContactTerminal } from './ContactTerminal'

/**
 * Contact workstation: a working terminal on the left, the same routes as
 * plain rows on the right. Both sides act on the published profile only.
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
          label="contact"
          title="Contact"
          id="contact-title"
          note="Two routes: run a command, or use a card. Both do the same real thing."
        />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          <ContactTerminal />
          <ContactChannels />
        </div>

        <p className="mt-4 text-micro text-muted">
          No forms. Nothing is collected or stored on this site.
        </p>
      </div>
    </section>
  )
}
