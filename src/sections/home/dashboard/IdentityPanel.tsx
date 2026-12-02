import { Panel, TechnicalRow } from '@/components/ui'
import { profile } from '@/data/profile'

type IdentityPanelProps = {
  className?: string
}

export default function IdentityPanel({ className }: IdentityPanelProps) {
  return (
    <Panel
      code="SYS.01"
      title="IDENTITY"
      status="ok"
      className={className}
    >
      <p className="font-display text-heading font-semibold uppercase tracking-tight text-paper">
        {profile.name}
      </p>

      <p className="mt-3 font-mono text-small text-paper">{profile.role}</p>
      <p className="font-mono text-small text-muted">{profile.school}</p>

      <p className="mt-4 max-w-[var(--measure)] text-small text-muted">
        Information Technology student working across the stack. Building
        CapMatch for thesis work and RetroRepo.io as a workstation.
      </p>

      <p className="mt-4 font-mono text-small text-accent">
        @{profile.handle}
      </p>

      <div className="mt-4">
        <TechnicalRow label="focus" value={profile.focus} />
        <TechnicalRow
          label="github"
          value={
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              github.com/dcjc10
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          }
        />
      </div>
    </Panel>
  )
}
