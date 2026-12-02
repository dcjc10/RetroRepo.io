import { Panel, Tag } from '@/components/ui'
import type { SkillCategory } from '@/data/types'

import { skillSources } from './sources'

type SkillPanelProps = {
  category: SkillCategory
  index: number
}

/**
 * One inventory panel: every row names a technology, the evidence behind it,
 * and where that evidence came from. No scores, bars, or ratings.
 */
export function SkillPanel({ category, index }: SkillPanelProps) {
  const hasEvidence = category.items.some((item) => item.source !== 'studying')
  const code = `INV.${String(index + 1).padStart(2, '0')}`
  const count = category.items.length

  return (
    <Panel
      as="article"
      code={code}
      title={category.title}
      status={hasEvidence ? 'ok' : 'idle'}
      footer={
        <span className="label">
          {count} {count === 1 ? 'technology' : 'technologies'}
        </span>
      }
    >
      <ul className="flex flex-col">
        {category.items.map((item) => {
          const source = skillSources[item.source]

          return (
            <li
              key={item.name}
              className="border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-mono text-small font-medium text-paper">
                    {item.name}
                  </p>
                  <p className="mt-1 max-w-[60ch] text-micro text-muted">
                    {item.evidence}
                  </p>
                </div>

                <Tag tone={source.tone} className="shrink-0">
                  {source.label}
                </Tag>
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
