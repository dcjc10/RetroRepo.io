import { SectionHeader } from '@/components/ui'

import { ProjectExplorer } from './ProjectExplorer'
import './projects.css'

/**
 * Section 03: a terminal file explorer instead of project cards. Each record is
 * a link into the full-screen documentation route.
 */
export default function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="section-shell"
    >
      <div className="container-ws">
        <SectionHeader
          index="03"
          label="projects"
          title="Projects"
          id="projects-title"
          note="Two documented builds. Select a record to open its engineering documentation."
        />

        <ProjectExplorer />
      </div>
    </section>
  )
}
