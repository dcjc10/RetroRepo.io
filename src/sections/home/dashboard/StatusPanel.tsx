import { Panel, StatusDot } from '@/components/ui'
import { projects } from '@/data/projects'

const cells = [
  { id: 'workstation', label: 'workstation', value: 'online', tone: 'ok' },
  {
    id: 'build',
    label: 'portfolio build',
    value: 'in progress',
    tone: 'warn',
  },
  {
    id: 'thesis',
    label: 'thesis',
    value: 'matching engine in progress',
    tone: 'warn',
  },
  {
    id: 'documented',
    label: 'documented projects',
    value: String(projects.length),
    tone: 'ok',
  },
] as const

type StatusPanelProps = {
  className?: string
}

export default function StatusPanel({ className }: StatusPanelProps) {
  return (
    <Panel code="SYS.05" title="SYSTEM STATUS" className={className}>
      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        {cells.map((cell) => (
          <div key={cell.id} className="bg-deep px-3 py-3 sm:px-4">
            <StatusDot tone={cell.tone} label={cell.label} />
            <p className="mt-2 font-mono text-small text-paper">
              {cell.value}
            </p>
          </div>
        ))}
      </div>
    </Panel>
  )
}
