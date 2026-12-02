import type { Project } from '@/data/types'

type ChallengesSectionProps = {
  project: Project
}

/**
 * Definition-list treatment for documented problems and resolutions. Every
 * answer is visible; there are no accordions to open or print around.
 */
export function ChallengesSection({ project }: ChallengesSectionProps) {
  return (
    <dl className="max-w-[72ch] border-t border-line">
      {project.challenges.map(({ challenge, solution }) => (
        <div key={challenge} className="border-b border-line py-5">
          <dt className="label">problem</dt>
          <dd className="mt-1.5 text-small text-muted">{challenge}</dd>

          <dt className="label mt-4 text-paper">resolution</dt>
          <dd className="mt-1.5 text-small text-paper">{solution}</dd>
        </div>
      ))}
    </dl>
  )
}
