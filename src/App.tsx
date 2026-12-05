import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useMatch, useNavigate } from 'react-router-dom'

import { BootGate, CrtOverlay } from '@/components/effects'
import { projects } from '@/data/projects'
import { DossierDialog } from '@/dossier/DossierDialog'
import type { DossierTarget } from '@/session/types'
import { useSession } from '@/session/useSession'
import { Workstation } from '@/workstation/Workstation'
import '@/styles/workstation.css'

/**
 * App renders the workstation exactly once. Routes never swap the page: the
 * dossier is derived from the location and overlays the still-mounted console,
 * so the session log survives open/close, including on deep links.
 */
export default function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const projectMatch = useMatch('/projects/:projectId')
  const aboutMatch = useMatch('/about')

  const [bootToken, setBootToken] = useState(0)

  const handleOpenDossier = useCallback(
    (target: DossierTarget) => {
      navigate(
        target.kind === 'about'
          ? '/about'
          : `/projects/${target.projectId}`,
      )
    },
    [navigate],
  )

  const replayBoot = useCallback(() => {
    setBootToken((current) => current + 1)
  }, [])

  const goHome = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  const session = useSession({
    openDossier: handleOpenDossier,
    replayBoot,
    goHome,
  })

  const project = projectMatch
    ? (projects.find(
        (candidate) => candidate.id === projectMatch.params.projectId,
      ) ?? null)
    : null

  const projectId = project?.id ?? null
  const isAbout = aboutMatch !== null

  const dossierTarget = useMemo<DossierTarget | null>(() => {
    if (isAbout) {
      return { kind: 'about' }
    }

    if (projectId) {
      return { kind: 'project', projectId }
    }

    return null
  }, [isAbout, projectId])

  const pathname = location.pathname
  const isKnownRoute = pathname === '/' || dossierTarget !== null
  const { reportUnknownPath, clearUnknownPath, sessionEpoch } = session

  useEffect(() => {
    if (isKnownRoute) {
      clearUnknownPath()
      return
    }

    reportUnknownPath(pathname)
    // A boot that finishes resets the log (and the de-dup ref), so re-assert
    // the route error afterwards: the unknown path is still the current state.
  }, [clearUnknownPath, isKnownRoute, pathname, reportUnknownPath, sessionEpoch])

  const { noteDossierClosed } = session
  const previousDossier = useRef<DossierTarget | null>(null)

  // Reconcile the log whenever a dossier leaves the route, including browser
  // back/forward, not only the explicit close button.
  useEffect(() => {
    const previous = previousDossier.current
    previousDossier.current = dossierTarget

    if (previous && !dossierTarget) {
      noteDossierClosed(previous)
    }
  }, [dossierTarget, noteDossierClosed])

  const handleCloseDossier = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <BootGate replayToken={bootToken} onFinish={session.reset}>
      <Workstation session={session} dossierOpen={dossierTarget !== null} />

      {dossierTarget ? (
        <DossierDialog target={dossierTarget} onClose={handleCloseDossier} />
      ) : null}

      <div className="crt-scanlines" aria-hidden="true" />
      <div className="crt-grain" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
      <CrtOverlay />
    </BootGate>
  )
}
