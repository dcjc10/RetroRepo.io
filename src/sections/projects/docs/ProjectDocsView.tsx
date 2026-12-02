import { useParams } from 'react-router-dom'

import { useScrollSpy } from '@/hooks'
import { projects } from '@/data/projects'

import '../projects.css'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { ChallengesSection } from './ChallengesSection'
import { DocContentsDrawer, DocSidebar } from './DocSidebar'
import { DocHeader } from './DocHeader'
import { DocSection } from './DocSection'
import { FiguresSection } from './FiguresSection'
import { ImplementationSection } from './ImplementationSection'
import { LinksSection } from './LinksSection'
import { ObjectivesSection, OverviewSection } from './OverviewSections'
import { ProjectNotFound } from './ProjectNotFound'
import { StackSection, FeaturesSection } from './StackFeatures'
import { WorkflowFigure } from './WorkflowFigure'
import { projectFigures, projectWorkflows } from './figures'

const DOC_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'objectives', label: 'Objectives' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'stack', label: 'Stack' },
  { id: 'features', label: 'Features' },
  { id: 'implementation', label: 'Implementation' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'figures', label: 'Figures' },
  { id: 'links', label: 'Links' },
] as const

const DOC_SECTION_IDS = DOC_SECTIONS.map((section) => section.id)

/**
 * Full-screen engineering dossier for one project. The route owns the scroll
 * spy, the document order, and the desktop/small-screen contents surfaces.
 */
export default function ProjectDocsView() {
  const { projectId } = useParams<{ projectId: string }>()
  const project = projects.find((record) => record.id === projectId)
  const activeId = useScrollSpy(DOC_SECTION_IDS)

  if (!project) {
    return <ProjectNotFound projectId={projectId} />
  }

  const figures = projectFigures[project.id] ?? []
  const workflow = projectWorkflows[project.id]

  return (
    <section
      aria-labelledby="project-docs-title"
      className="proj-docs min-h-[calc(100dvh-4rem)] pb-16 pt-8 sm:pt-10"
    >
      <div className="container-ws">
        <div className="proj-docs-enter">
          <DocHeader project={project} />

          <div className="mt-8 print:hidden lg:hidden">
            <DocContentsDrawer
              sections={DOC_SECTIONS}
              activeId={activeId}
            />
          </div>

          <div className="mt-6 grid min-w-0 gap-10 print:block lg:mt-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
            <DocSidebar sections={DOC_SECTIONS} activeId={activeId} />

            <div className="min-w-0 space-y-14 lg:space-y-16">
              <DocSection id="overview" index={1} label="Overview">
                <OverviewSection project={project} />
              </DocSection>

              <DocSection id="objectives" index={2} label="Objectives">
                <ObjectivesSection project={project} />
              </DocSection>

              <DocSection id="architecture" index={3} label="Architecture">
                <ArchitectureDiagram project={project} />
              </DocSection>

              <DocSection id="workflow" index={4} label="Workflow">
                {workflow ? (
                  <WorkflowFigure
                    workflow={workflow}
                    projectName={project.name}
                  />
                ) : null}
              </DocSection>

              <DocSection id="stack" index={5} label="Stack">
                <StackSection project={project} />
              </DocSection>

              <DocSection id="features" index={6} label="Features">
                <FeaturesSection project={project} />
              </DocSection>

              <DocSection
                id="implementation"
                index={7}
                label="Implementation"
              >
                <ImplementationSection project={project} />
              </DocSection>

              <DocSection id="challenges" index={8} label="Challenges">
                <ChallengesSection project={project} />
              </DocSection>

              <DocSection id="figures" index={9} label="Figures">
                <FiguresSection figures={figures} />
              </DocSection>

              <DocSection id="links" index={10} label="Links">
                <LinksSection project={project} />
              </DocSection>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
