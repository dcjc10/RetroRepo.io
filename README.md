# RetroRepo.io

Personal developer portfolio for **Jaycee Dela Cruz** (`dcjc10`), built as an
industrial-retro developer workstation: dark charcoal panels, monospace
typography, signal orange, hairline borders, CRT scanlines, and sharp corners.

This branch is the foundation unit: toolchain, design tokens, verified content
records, and GitHub Pages deployment. The page currently rendered is a
deliberately plain placeholder panel; the workstation UI is built in later units.

Live URL (once Pages is enabled): <https://dcjc10.github.io/RetroRepo.io/>

## Stack

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 through `@tailwindcss/vite` (no PostCSS config)
- `motion` (imported from `motion/react`), `lucide-react`, `react-router-dom`
- Self-hosted fonts: `@fontsource-variable/jetbrains-mono` and
  `@fontsource/ibm-plex-mono` (weights 400/500/600/700). No external runtime
  font or CDN requests.

## Local development

Node 24 is expected (`.nvmrc` pins `24`). npm 11 is used locally.

```sh
npm install
npm run dev
```

## Build, preview, checks

```sh
npm run lint       # ESLint flat config
npm run typecheck  # tsc --noEmit -p tsconfig.app.json
npm run build      # tsc -b && vite build, then copies dist/index.html to dist/404.html
npm run preview    # serve the built site locally
```

`postbuild` copies `dist/index.html` to `dist/404.html`. GitHub Pages serves that
file for unknown paths, so deep links boot the SPA instead of returning a bare
404.

## Base path

The site is a GitHub Pages **project site**, served from:

```text
/RetroRepo.io/
```

`vite.config.ts` sets `base: '/RetroRepo.io/'`. The router basename strips the
trailing slash because React Router expects `/RetroRepo.io`:

```ts
import.meta.env.BASE_URL.replace(/\/$/, '')
```

If the repository is ever renamed or moved to a user site, update the Vite base
and the router basename together. The canonical URL in `index.html` must change
at the same time.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main` and on manual
`workflow_dispatch`. It runs `npm ci`, lint, typecheck, and build, uploads
`dist`, and deploys with the official GitHub Pages actions.

**Owner action required:** in the repository, open **Settings → Pages → Build
and deployment** and set **Source** to **GitHub Actions**. Without that setting,
the workflow has nothing to deploy into.

No secrets are required. The site is fully static.

## Content authoring

All copy and project facts live in typed files under `src/data/`:

- `profile.ts` — name, handle, role, focus, school, contact links. `location`,
  `linkedin`, and `avatar` are `null` because they are unknown or unpublished.
  The UI must render a "not published" state for LinkedIn, never a guessed URL.
- `skills.ts` — six categories, each item carrying `evidence` and a `source` of
  `capmatch`, `portfolio`, or `studying`. SQL is intentionally omitted: there is
  no evidence for it.
- `projects.ts` — CapMatch and RetroRepo.io, including objectives, features,
  challenges, architecture notes, external links, and schematic ASCII diagrams.
  `screenshots` is empty until real captures exist; never substitute fake
  images. CapMatch's year is `null` because it is unconfirmed. CapMatch source is
  private; RetroRepo.io has `live: null` and `livePending: true` until Pages is
  enabled.
- `timeline.ts` — three milestones.
- `site.ts` — navigation, footer colophon, and copyright metadata.
- `types.ts` — shared content types.

**Do not embellish.** Facts were carried over from the previous portfolio
(JayceeDelaCruz.io) and the verified project brief. Unknown values stay `null`,
and no employer, location, metric, or screenshot should be invented.

## Design system

- `src/styles/tokens.css` — Tailwind v4 `@theme` tokens for colors, fonts, type
  scale, spacing, radii, and easing, plus plain `:root` measures, z-index,
  border widths, and motion durations.
- `src/styles/global.css` — preflight/base, focus rings, CRT and grid textures,
  panel/label/caret/status utilities, scrollbars, reduced motion, and print.

Palette contrast is verified for body text on the `#252525` page background:

| Text token | Hex       | Contrast on `#252525` |
| ---------- | --------- | --------------------- |
| `paper`    | `#E8E5DC` | 12.17:1               |
| `muted`    | `#A8A49A` | 6.16:1                |

Both clear WCAG AA (4.5:1) for body text. Re-measure after changing either color.

## Accessibility and motion policy

- Visible focus is mandatory: `:focus-visible` gets a 2px orange outline with a
  2px offset. No global outline removal.
- The native cursor is preserved; no custom cursor image is installed.
- Textures are decorative and `pointer-events: none`. They stay at or below 5%
  opacity.
- `prefers-reduced-motion: reduce` collapses non-essential animation and
  transition durations to `0.01ms`; the caret becomes a static solid block and
  scanline flicker stops. Content remains fully readable.
- Print styles render white background and black text and hide all textures.
- The site makes no analytics calls and no third-party runtime requests.

## Repository layout

```text
src/
  App.tsx                 placeholder foundation panel
  main.tsx                React root, BrowserRouter basename, font imports
  data/                   typed, verified content
  styles/                 tokens + global workstation styles
.github/workflows/        GitHub Pages build and deploy
```
