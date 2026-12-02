import { Panel, SectionHeader } from '@/components/ui'

/**
 * Placeholder module owned by a later unit. Replace wholesale, keep the
 * default export and the `#skills` section id.
 */
export default function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="section-shell"
    >
      <div className="container-ws">
        <SectionHeader
          index="04"
          label="cat stack"
          title="Skills"
          id="skills-title"
          note="Reserved for the stack matrix and evidence table."
        />

        <Panel code="SYS.SKILLS" title="Module pending" status="idle">
          <p className="font-mono text-small text-muted">
            MODULE PENDING // built in a later unit
          </p>
        </Panel>
      </div>
    </section>
  )
}
