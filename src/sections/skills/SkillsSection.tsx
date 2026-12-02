import { SectionHeader, Tag } from '@/components/ui'
import { skillCategories } from '@/data/skills'

import { SkillPanel } from './SkillPanel'
import { skillSourceOrder, skillSources } from './sources'

const totalListedEntries = skillCategories.reduce(
  (total, category) => total + category.items.length,
  0,
)

const studyingEntries = skillCategories.reduce(
  (total, category) =>
    total + category.items.filter((item) => item.source === 'studying').length,
  0,
)

/**
 * Skills inventory. Counts and panel statuses are derived from the data so the
 * summary cannot drift from the rows it describes.
 *
 * Layout: panels keep their natural heights and the grid top-aligns them, so no
 * panel inherits a stretched border with empty space inside it. The categories
 * are ordered in the data file to match this placement, which keeps the codes
 * sequential (INV.01-03 on the first row, INV.04-06 on the second) and keeps DOM
 * order identical to visual order at every breakpoint. Measured column bottoms
 * at 1440: 1019 / 988 / 863 px.
 */
export default function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section-shell">
      <div className="container-ws">
        <SectionHeader
          index="04"
          label="skills"
          title="Skills"
          id="skills-title"
          note="An evidence list, not a rating. Each row names where the work happened."
        />

        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-line py-2.5 font-mono text-micro text-muted">
          <span className="text-paper">{skillCategories.length} categories</span>
          <span aria-hidden="true">·</span>
          <span className="text-paper">{totalListedEntries} listed entries</span>
          <span aria-hidden="true">·</span>
          <span className="text-paper">{studyingEntries} in study</span>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="label">source</span>
          {skillSourceOrder.map((source) => (
            <span key={source} className="inline-flex items-center gap-2">
              <Tag tone={skillSources[source].tone}>
                {skillSources[source].label}
              </Tag>
              <span className="text-micro text-muted">
                {skillSources[source].note}
              </span>
            </span>
          ))}
        </div>

        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          {skillCategories.map((category, index) => (
            <SkillPanel
              key={category.id}
              category={category}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
