import { lazy, Suspense, useEffect } from 'react'

import { Route, Routes, useLocation } from 'react-router-dom'

import { BootGate } from '@/components/effects'
import { Layout } from '@/components/layout/Layout'
import { MonoButton, TerminalWindow } from '@/components/ui'
import AboutSection from '@/sections/about/AboutSection'
import ContactSection from '@/sections/contact/ContactSection'
import HomeSection from '@/sections/home/HomeSection'
import ProjectsSection from '@/sections/projects/ProjectsSection'
import SkillsSection from '@/sections/skills/SkillsSection'

const ProjectDocsView = lazy(
  () => import('@/sections/projects/docs/ProjectDocsView'),
)

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      return
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

function ProjectDocsFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Project documentation loading"
      className="min-h-[calc(100dvh-4rem)] pb-16 pt-8 sm:pt-10"
    >
      <div className="container-ws">
        <TerminalWindow
          title="MOUNTING // project documentation"
          path="loading"
          bodyClassName="p-4 sm:p-6"
        >
          <p className="font-mono text-micro uppercase tracking-[0.14em] text-accent">
            mount in progress
          </p>
          <p className="mt-3 max-w-[var(--measure)] text-small text-muted">
            The project dossier is loading. The workstation chrome stays online.
          </p>
        </TerminalWindow>
      </div>
    </section>
  )
}

function NotFound() {
  const { pathname } = useLocation()

  return (
    <section className="section-shell" aria-labelledby="not-found-title">
      <div className="container-ws">
        <TerminalWindow
          title="ERR.404 // route not found"
          path={pathname}
          bodyClassName="p-4 sm:p-6"
        >
          <p className="font-mono text-micro uppercase tracking-[0.14em] text-warn">
            exit code 404
          </p>

          <h1
            id="not-found-title"
            className="mt-3 font-display text-display-m text-paper"
          >
            Route not found
          </h1>

          <p className="mt-3 max-w-[var(--measure)] text-small text-muted">
            No module is mounted at this path. The workstation is still online.
          </p>

          <div className="mt-6">
            <MonoButton
              href={import.meta.env.BASE_URL}
              variant="solid"
              size="md"
            >
              return home
            </MonoButton>
          </div>
        </TerminalWindow>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <BootGate>
      <ScrollToTop />

      <Routes>
        <Route
          path="/"
          element={
            <Layout>
              <HomeSection />
              <AboutSection />
              <ProjectsSection />
              <SkillsSection />
              <ContactSection />
            </Layout>
          }
        />

        <Route
          path="/projects/:projectId"
          element={
            <Layout>
              <Suspense fallback={<ProjectDocsFallback />}>
                <ProjectDocsView />
              </Suspense>
            </Layout>
          }
        />

        <Route
          path="*"
          element={
            <Layout>
              <NotFound />
            </Layout>
          }
        />
      </Routes>
    </BootGate>
  )
}
