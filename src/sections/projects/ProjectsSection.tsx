import { Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder module owned by a later unit. Replace wholesale, keep the
 * default export and the `#projects` section id.
 */
export default function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="section-shell"
    >
      <div className="container-ws">
        <SectionHeader
          index="03"
          label="ls projects"
          title="Projects"
          id="projects-title"
          note="Reserved for the selected systems index and project cards."
        />

        <Panel code="SYS.PROJECTS" title="Module pending" status="idle">
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>
        </Panel>
      </div>
    </section>
  )
}
