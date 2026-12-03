# RetroRepo.io

Personal developer portfolio for **Jaycee Dela Cruz** (`dcjc10`), built as an
industrial-retro developer workstation: charcoal panels, monospace typography,
signal orange, hairline borders, CRT texture, sharp corners.

Live URL (once GitHub Pages is switched to GitHub Actions):

<https://dcjc10.github.io/RetroRepo.io/>

## Stack

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 through `@tailwindcss/vite` (no PostCSS config)
- `motion` for the navigation drawer only, `lucide-react` for icons, `react-router-dom`
- Self-hosted fonts: `@fontsource-variable/jetbrains-mono` and
  `@fontsource/ibm-plex-mono` (400/500/600/700). No external runtime font, CDN,
  analytics, or API request.

## Local development

Node 24 is expected (`.nvmrc` pins `24`).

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
file for unknown paths, so deep links such as `/projects/capmatch` boot the SPA
instead of returning a bare 404.

## Routes

| Path                 | View                                                          |
| -------------------- | ------------------------------------------------------------- |
| `/`                  | Terminal introduction, five-panel dashboard, About, Projects, Skills, Contact |
| `/projects/:projectId` | Full-screen engineering documentation (lazy-loaded chunk)   |
| anything else        | Terminal-styled 404 with a route home                         |

The documentation route is code-split, and the mobile navigation (the only
consumer of `motion`) is loaded on demand, so the initial bundle stays small.

## Structure

```text
src/
  App.tsx                     routes, scroll restoration, lazy docs route
  components/
    effects/                  boot sequence (BootGate) and CRT overlay
    layout/                   header, mobile drawer, footer, skip link
    media/                    figure lightbox
    ui/                       panel, terminal window, tags, buttons, rows
  data/                       typed, verified content (see below)
  hooks/                      typewriter, scroll spy, focus trap, media queries
  lib/                        class merge, navigation helpers
  sections/
    home/                     terminal intro + developer dashboard
    about/                    interactive terminal biography + timeline
    projects/                 file explorer + docs/ (sidebar, sections, figures)
    skills/                   evidence inventory
    contact/                  command terminal + contact channels
  styles/                     tokens, global workstation styles, CRT keyframes
```

## Content authoring

All copy and project facts live in typed files under `src/data/`:

- `profile.ts` — name, handle, role, focus, school, contact links. `location`,
  `linkedin`, and `avatar` are `null` because they are unknown or unpublished;
  the UI renders an explicit "not published" row for LinkedIn, never a guessed URL.
- `skills.ts` — six categories, each item carrying `evidence` and a `source` of
  `capmatch`, `portfolio`, or `studying`. SQL is intentionally omitted: there is
  no evidence for it. Counts on the page are derived, not hard-coded.
- `projects.ts` — CapMatch and RetroRepo.io: objectives, features, challenges,
  architecture notes, external links, ASCII diagrams. `screenshots` is empty
  until real captures exist; the figures section uses clearly labelled ASCII
  schematics instead of fake images. CapMatch's year is `null` because it is
  unconfirmed, and its source is private.
- `timeline.ts` — three milestones.
- `site.ts` — navigation, footer colophon, copyright.
- `types.ts` — shared content types.

**Do not embellish.** Facts were carried over from the previous portfolio
(JayceeDelaCruz.io) and the verified project brief. Unknown values stay `null`,
and no employer, location, metric, screenshot, or contact detail should be
invented.

## Design system

- `src/styles/tokens.css` — Tailwind v4 `@theme` tokens for colors, fonts, type
  scale, spacing, radii (0/2px only), easing; `:root` measures, z-index layers,
  border widths, motion durations.
- `src/styles/global.css` — base layer, focus rings, CRT/grid textures,
  `.panel` / `.label` / `.caret` / `.status-dot` utilities, scrollbars, print.
- `src/styles/crt.css` — boot and route-sweep keyframes, prefixed `boot-`/`crt-`.

Contrast on the `#252525` page background:

| Text token | Hex       | Contrast |
| ---------- | --------- | -------- |
| `paper`    | `#E8E5DC` | 12.17:1  |
| `muted`    | `#A8A49A` | 6.16:1   |
| `accent`   | `#F07832` | 5.48:1   |

All clear WCAG AA (4.5:1) for body text. Re-measure after changing a color.

## Boot sequence and motion

Reduced motion is **off by default**: animations always play. The site sets
Motion's `reducedMotion` config to `"never"` and intentionally ignores the OS
`prefers-reduced-motion: reduce` setting, so the boot overlay, CRT layers,
route sweep, and typing all run.

- The boot overlay runs once per browser tab (1.9s timeline, 2.1s to unmount).
  It is skippable with the on-screen control or Escape, never blocks the page
  beneath it, and `?boot=1` replays it for QA without persisting.
- Typing uses one `requestAnimationFrame` accumulator (`useTypewriter`), not a
  timer per character, and always exposes a static text alternative.
- Visible focus is mandatory: a 2px orange outline with 2px offset. The native
  cursor is preserved; textures are decorative and `pointer-events: none`.

## Deployment

`.github/workflows/deploy.yml` runs `npm ci`, lint, typecheck, and build on
every pull request targeting `main`, so a change is checked before it can
deploy. On pushes to `main` and on `workflow_dispatch` it additionally uploads
`dist` and runs the official Pages actions. Pull requests never deploy.

**Owner action required:** in the repository, open **Settings → Pages → Build
and deployment** and set **Source** to **GitHub Actions**. Until then the
workflow builds but has nothing to publish.

## Base path

The site is a GitHub Pages **project site** served from `/RetroRepo.io/`:

- `vite.config.ts` sets `base: '/RetroRepo.io/'`.
- The router basename strips the trailing slash:
  `import.meta.env.BASE_URL.replace(/\/$/, '')`.

If the repository is renamed, update the Vite base, the router basename, and the
canonical/OG URLs in `index.html` together.
