import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'

import '@fontsource-variable/jetbrains-mono'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/ibm-plex-mono/latin-700.css'

import './styles/global.css'

import App from '@/App'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

/**
 * GitHub Pages serves a project site from a subdirectory and only honours a
 * single root `404.html`, so a static build placed under a nested path cannot
 * resolve deep links on reload. `VITE_ROUTER=hash` switches the same app to
 * hash routing for such a deployment; the default build keeps clean URLs.
 */
const useHashRouting = import.meta.env.VITE_ROUTER === 'hash'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {useHashRouting ? (
      // HashRouter reads the location from the URL hash, so the subpath the
      // build is served from plays no part and a basename would never match.
      <HashRouter>
        <App />
      </HashRouter>
    ) : (
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>,
)
