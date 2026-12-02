import { Tag } from '@/components/ui'
import type { Project } from '@/data/types'

type StackRole = 'languages' | 'framework' | 'tooling' | 'runtime'

const stackRoles: Record<string, StackRole> = {
  typescript: 'languages',
  'react 19': 'framework',
  'tanstack router': 'framework',
  convex: 'runtime',
  clerk: 'runtime',
  'tailwind css': 'framework',
  'tailwind css v4': 'framework',
  vitest: 'tooling',
  vite: 'tooling',
  motion: 'framework',
  'lucide react': 'tooling',
}

const groupOrder: readonly StackRole[] = [
  'languages',
  'framework',
  'tooling',
  'runtime',
]

function groupStack(stack: readonly string[]): Record<StackRole, string[]> {
  const groups: Record<StackRole, string[]> = {
    languages: [],
    framework: [],
    tooling: [],
    runtime: [],
  }

  for (const item of stack) {
    const role = stackRoles[item.toLowerCase()] ?? 'runtime'
    groups[role].push(item)
  }

  return groups
}

type SectionProps = {
  project: Project
}

/**
 * Stack chips grouped by an explicit role map. Names that are not in the map
 * fall into `runtime` rather than receiving a guessed label.
 */
export function StackSection({ project }: SectionProps) {
  const groups = groupStack(project.stack)

  return (
    <div className="space-y-5">
      {groupOrder.map((role) => {
        const items = groups[role]

        if (items.length === 0) {
          return null
        }

        return (
          <div
            key={role}
            className="grid gap-2 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-4"
          >
            <p className="label pt-1">{role}</p>
            <ul className="flex min-w-0 flex-wrap gap-1.5">
              {items.map((item) => (
                <li key={item}>
                  <Tag tone={role === 'languages' ? 'accent' : 'default'}>
                    {item}
                  </Tag>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/** Feature record; the leading plus is a structural marker, not ornament. */
export function FeaturesSection({ project }: SectionProps) {
  return (
    <ul className="max-w-[72ch] border-t border-line">
      {project.features.map((feature) => (
        <li
          key={feature}
          className="flex gap-3 border-b border-line py-3"
        >
          <span
            className="shrink-0 font-mono text-small leading-6 text-accent"
            aria-hidden="true"
          >
            +
          </span>
          <span className="min-w-0 text-small text-paper">{feature}</span>
        </li>
      ))}
    </ul>
  )
}
