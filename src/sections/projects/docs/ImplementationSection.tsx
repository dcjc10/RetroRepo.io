import type { Project } from '@/data/types'

const scoringRows = [
  {
    weight: '70%',
    signal: 'cosine similarity',
    role: 'skill fit between the group vector and adviser expertise',
  },
  {
    weight: '15%',
    signal: 'GPA fit',
    role: 'academic fit in the ranking',
  },
  {
    weight: '15%',
    signal: 'remaining capacity',
    role: 'open slots left on the adviser',
  },
] as const

const scoringCaption =
  'CapMatch composite score: weight, signal, and role'

function ScoringTable() {
  return (
    <figure className="min-w-0">
      <div
        role="group"
        aria-label={scoringCaption}
        className="border border-line sm:hidden"
      >
        <dl>
          {scoringRows.map((row) => (
            <div
              key={row.signal}
              className="border-b border-line p-3 last:border-b-0"
            >
              <dt className="font-display text-heading leading-none text-accent">
                <span className="sr-only">weight: </span>
                {row.weight}
              </dt>
              <dd className="mt-2 font-mono text-micro uppercase tracking-[0.12em] text-paper">
                <span className="sr-only">signal: </span>
                {row.signal}
              </dd>
              <dd className="mt-2 text-small text-muted">
                <span className="mr-2 font-mono text-micro uppercase tracking-[0.12em] text-muted">
                  role
                </span>{' '}
                {row.role}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="hidden overflow-x-auto border border-line sm:block">
        <table className="w-full min-w-[26rem] border-collapse text-left">
          <caption className="sr-only">{scoringCaption}</caption>
          <colgroup>
            <col className="w-16" />
            <col className="w-36" />
            <col />
          </colgroup>
          <thead>
            <tr className="border-b border-line bg-panel">
              <th scope="col" className="label px-3 py-2.5">
                weight
              </th>
              <th scope="col" className="label px-3 py-2.5">
                signal
              </th>
              <th scope="col" className="label px-3 py-2.5">
                role
              </th>
            </tr>
          </thead>
          <tbody>
            {scoringRows.map((row) => (
              <tr
                key={row.signal}
                className="border-b border-line align-top last:border-b-0"
              >
                <td className="px-3 py-3 font-display text-heading leading-none text-accent">
                  {row.weight}
                </td>
                <td className="px-3 py-3 font-mono text-micro uppercase tracking-[0.12em] text-paper">
                  {row.signal}
                </td>
                <td className="px-3 py-3 text-small text-muted">{row.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

type ImplementationSectionProps = {
  project: Project
}

/**
 * Implementation notes and, for CapMatch, the documented 70 / 15 / 15 spec
 * table. The weights are the one place where the type is deliberately larger
 * than the surrounding documentation.
 */
export function ImplementationSection({
  project,
}: ImplementationSectionProps) {
  return (
    <div className="min-w-0 space-y-8">
      {project.id === 'capmatch' ? <ScoringTable /> : null}

      <div>
        <p className="label">engineering notes</p>
        <ul className="mt-3 max-w-[72ch] border-t border-line">
          {project.architectureNotes.map((note) => (
            <li
              key={note}
              className="border-b border-line py-3 text-small text-muted"
            >
              {note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
