import { Panel } from '@/components/ui'

const groups = [
  {
    id: 'learning',
    label: 'learning',
    items: [
      'AI-assisted engineering discipline',
      'cloud & infrastructure',
      'software architecture',
    ],
  },
  {
    id: 'interests',
    label: 'interests',
    items: ['full-stack development', 'backend engineering', 'system design'],
  },
  {
    id: 'active',
    label: 'active',
    items: ['CapMatch thesis', 'RetroRepo.io'],
  },
] as const

type FocusPanelProps = {
  className?: string
}

export default function FocusPanel({ className }: FocusPanelProps) {
  return (
    <Panel
      code="SYS.02"
      title="CURRENT FOCUS"
      status="warn"
      className={className}
    >
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.id}>
            <p className="label">{group.label}</p>

            <ul className="mt-2 space-y-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 font-mono text-small text-paper"
                >
                  <span className="text-line-strong" aria-hidden="true">
                    ·
                  </span>
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  )
}
