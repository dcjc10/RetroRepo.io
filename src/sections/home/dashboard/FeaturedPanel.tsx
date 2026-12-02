import { useNavigate } from 'react-router-dom'

import { MonoButton, Panel, Tag } from '@/components/ui'
import { capmatch } from '@/data/projects'

/** Condensed from `capmatch.summary`; no new claims. */
const summary =
  'Students form a group and match against every accepting adviser with an open slot: 70% skill similarity, 15% GPA fit, and 15% remaining capacity. The ranked list shows the breakdown. Groups request up to five advisers, and the first acceptance wins.'

const stack = capmatch.stack.slice(0, 5)

type FeaturedPanelProps = {
  className?: string
}

export default function FeaturedPanel({ className }: FeaturedPanelProps) {
  const navigate = useNavigate()

  return (
    <Panel
      as="article"
      code="SYS.03"
      title="FEATURED PROJECT"
      status="warn"
      className={className}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-display text-heading font-semibold uppercase tracking-tight text-paper">
          CapMatch
        </p>
        <p className="font-mono text-micro uppercase tracking-[0.14em] text-muted">
          {capmatch.code} // {capmatch.status}
        </p>
      </div>

      <p className="mt-4 max-w-[var(--measure)] text-small text-muted">
        {summary}
      </p>

      <ul
        aria-label="CapMatch stack"
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {stack.map((item) => (
          <li key={item}>
            <Tag>{item}</Tag>
          </li>
        ))}
      </ul>

      <p className="mt-5 flex flex-wrap items-baseline gap-2 border border-line px-3 py-2 font-mono text-micro">
        <span className="label">score model</span>
        <span className="text-line-strong" aria-hidden="true">
          :::
        </span>
        <span className="text-paper">70 / 15 / 15</span>
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <MonoButton
          variant="solid"
          onClick={() => navigate('/projects/capmatch')}
        >
          open documentation
        </MonoButton>

        <MonoButton href={capmatch.links.live} variant="outline" external>
          live
        </MonoButton>
      </div>
    </Panel>
  )
}
