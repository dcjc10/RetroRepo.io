import { Panel } from '@/components/ui'
import { sectionHref } from '@/lib/navigation'

const groups = [
  {
    id: 'languages',
    label: 'languages',
    items: ['TypeScript', 'JavaScript', 'HTML5', 'CSS3'],
  },
  {
    id: 'frameworks',
    label: 'frameworks',
    items: ['React 19', 'TanStack Router', 'Tailwind CSS'],
  },
  {
    id: 'tools',
    label: 'tools',
    items: ['Convex', 'Clerk', 'Vitest', 'Git & GitHub'],
  },
] as const

type StackPanelProps = {
  className?: string
}

export default function StackPanel({ className }: StackPanelProps) {
  return (
    <Panel
      code="SYS.04"
      title="TECH STACK"
      status="idle"
      className={className}
      footer={
        <div className="flex justify-end">
          <a
            href={sectionHref('skills')}
            className="inline-flex items-center gap-1 font-mono text-micro uppercase tracking-[0.14em] text-accent transition-colors hover:text-paper"
          >
            cat stack <span aria-hidden="true">→</span>
          </a>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
        {groups.map((group) => (
          <div key={group.id}>
            <p className="label">{group.label}</p>
            <p className="mt-1 break-words font-mono text-small text-paper">
              {group.items.join(' · ')}
            </p>
          </div>
        ))}
      </div>
    </Panel>
  )
}
