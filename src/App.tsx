import { useEffect } from 'react'

import { Route, Routes, useLocation } from 'react-router-dom'

import { BootGate } from '@/components/effects'
import { Layout } from '@/components/layout/Layout'
import { MonoButton, TerminalWindow } from '@/components/ui'
import AboutSection from '@/sections/about/AboutSection'
import ContactSection from '@/sections/contact/ContactSection'
import HomeSection from '@/sections/home/HomeSection'
import ProjectDocsView from '@/sections/projects/docs/ProjectDocsView'
import ProjectsSection from '@/sections/projects/ProjectsSection'
import SkillsSection from '@/sections/skills/SkillsSection'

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
              <ProjectDocsView />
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
