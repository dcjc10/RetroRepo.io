# RetroRepo.io

Personal developer portfolio for **Jaycee Dela Cruz** (`dcjc10`), built as an
industrial-retro developer workstation. It is one fixed screen with one
terminal: the document never scrolls, commands change the console, and long
prose opens in a framed dossier window.

Live URL (once GitHub Pages is switched to GitHub Actions):
<https://dcjc10.github.io/RetroRepo.io/>

## Stack

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 through `@tailwindcss/vite` (no PostCSS config)
- `react-router-dom` for the console/dossier deep links
- Self-hosted fonts: `@fontsource-variable/jetbrains-mono` and
  `@fontsource/ibm-plex-mono` (400/500/600/700). No external runtime font, CDN,
  analytics, or API request.

## How the console works

`html`, `body` and the app root are fixed to `100dvh` with `overflow: hidden`.
Every supported size, command view, dossier page and boot state fits without a
page scrollbar.

- **Session log.** The newest result is expanded and fills the log pane. Earlier
  entries collapse to one-line rows (`2 records`, `dossier closed`, …) that
  re-run their command when clicked. At most two collapsed rows show on tall
  screens and one on short screens; older history becomes `… n earlier · clear`.
- **Command deck.** Six keycaps — `whoami`, `projects`, `stack`, `timeline`,
  `contact`, `help` — are always visible and clickable. On desktop the keys
  `1`–`6` run the same commands from anywhere, including after clicking a deck
  button and while the prompt is focused. Digits are reserved for the deck.
- **Prompt.** A real single-line input, with `Enter` to run, `Esc` to clear,
  `ArrowUp`/`ArrowDown` for history, and `Ctrl+L` to reset the session. Typing a
  printable character while focus is on the page body moves focus to the prompt
  and appends it; `1`–`6` are the exception and always run the deck. There is
  no autofocus.
- **Commands and eggs.** Input is trimmed, case-insensitive and argv-split on
  whitespace. Unknown input becomes a `command not found` entry with a
  `try: help` hint and, when a command is within edit distance 2, a
  `did you mean …?` suggestion. The four shell eggs (`sudo`, `rm`, `exit`, `cd`)
  answer with their in-character refusals rather than doing anything.
- **Boot.** A 1.45s POST plays once per browser tab (`sessionStorage`). It is
  skipped immediately by any key, any click, the `skip [esc]` button or Escape,
  and the dismissing input cannot also run a command. However a boot ends —
  natural completion or a skip — the console resets to a clean `whoami`
  session. `?boot=1` replays it without persisting; the `boot` command replays
  it in-session.
- **Dossiers.** `about` opens the About dossier; `open capmatch` or
  `open retrorepo` opens a project dossier, as does clicking a project row.
  The dossier is a modal window over the console with focus trapped inside.
  Tabs are listed on the left (a horizontal rail on mobile) and content is
  measured and split into pages that each fit the frame. `prev`/`next`, the
  arrow keys, and Home/End page; `Esc`, the close button, or a backdrop click
  closes and restores focus.

## Commands

| Command | Aliases | What it shows |
| --- | --- | --- |
| `whoami` | `about` | Identity view |
| `projects` | `ls`, `ls projects` | Project table (2 rows) |
| `stack` | `skills`, `cat stack` | Six skill groups, one line each |
| `timeline` | — | Three milestones, one line each |
| `contact` | `connect` | Email / GitHub / CapMatch live |
| `help` | `?` | Command index |
| `open <project>` | — | Project dossier (`capmatch`, `retrorepo`) |
| `clear` | `cls` | Resets to `whoami` |
| `boot` | — | Replays the boot sequence |
| `date` | — | Live local date/time |
| `pwd` | — | `~/portfolio (one screen, no scroll)` |
| `sudo` | — | Egg: not in the sudoers file |
| `rm` | — | Egg: the workstation is read-only |
| `exit` | — | Egg: there is no exit, only whoami |
| `cd` | — | Egg: already at `~`, it all fits on one screen |

## Deep links

| Path | Result |
| --- | --- |
| `/` | The console |
| `/about` | About dossier on its `bio` tab |
| `/projects/capmatch` | CapMatch dossier on its `overview` tab |
| `/projects/retrorepo` | RetroRepo.io dossier on its `overview` tab |
| any other path | Console with a `no module mounted at <path>` entry and a `return home` action |

Opening a dossier pushes the route; closing it returns to `/`. The default
build uses `BrowserRouter` with the Vite base as its basename. A nested
deployment that cannot own a root `404.html` can opt into `HashRouter` with
`VITE_ROUTER=hash`.

## Accessibility and motion

- Visible 2px orange focus rings (the prompt input is the exception: it has no
  focus ring or focus line, and the caret is the cue while it is active), one
  `<main>`, a labelled console region, a labelled `role="log"`, and a
  visually-hidden live status line.
- The console is fully keyboard operable; the dossier traps Tab, handles
  Left/Right/Home/End paging, and restores focus on close.
- Motion is intentional and always plays, even when the OS reports
  `prefers-reduced-motion: reduce`. Nothing is gated behind animation: boot can
  be skipped at any time and command output appears immediately.
- Every command is a visible button, so nothing requires typing.

## Architecture

```text
src/
  App.tsx                    routes, boot gate, dossier overlay, CRT layers
  session/                   entries, commands, aliases, history, live status
  workstation/               console shell, chrome, log, prompt, deck, views
  dossier/                   data -> tabs -> measured blocks -> paginated pages
  data/                      typed, verified content
  components/effects/        BootGate, BootOverlay, boot script, CRT overlay
  components/ui/             StatusDot (the only remaining UI primitive)
  hooks/                     focus trap, escape key, body scroll lock, media query
  styles/                    tokens, global base, workstation and dossier CSS, CRT
scripts/qa.mjs               layout/keyboard QA harness
```

## Scripts

```sh
npm run dev        # Vite dev server
npm run build      # tsc -b && vite build, then copies index.html to 404.html
npm run preview    # serve the built site locally
npm run lint       # ESLint flat config
npm run typecheck  # tsc --noEmit -p tsconfig.app.json
npm run qa         # build, serve dist, drive Chrome, write qa/out/report.json
```

`npm run qa` runs the harness in `scripts/qa.mjs`. It checks nine viewports
from 360×640 to 1920×1080, including landscape 640×360: the page and every
`[data-scroll-guard]` element must not overflow in any state. It exercises the
initial view, every deck command, an unknown command, `clear`, both dossiers on
every tab and page, the 404 route, boot dismissal (including a key press), and
the keyboard flow (typing, Enter, history, Escape, dossier Tab trap).
Screenshots and `report.json` land in `qa/out/`. It uses `puppeteer-core`, so
Chrome must be installed or `CHROME_PATH` must point to it. The QA harness is
not part of the app.

## Deployment

`.github/workflows/deploy.yml` runs `npm ci`, lint, typecheck and build on pull
requests, and on pushes to `main` (or manual dispatch) uploads `dist` through the
official Pages actions. Pull requests never deploy. Set **Settings → Pages →
Source** to **GitHub Actions** once.

`postbuild` copies `dist/index.html` to `dist/404.html`; GitHub Pages serves that
file for unknown paths so `/projects/capmatch` and `/about` boot the SPA.

The default build is a project site at `/RetroRepo.io/` (`vite.config.ts` sets
the base; the router basename strips the trailing slash). For the nested preview
under another repository, build with hash routing so no server rewrite is
needed:

```sh
VITE_ROUTER=hash npm run build -- --base="/JayceeDelaCruz.io/Experimental%20Portfolio/"
```

## Content policy

All copy and facts live in typed files under `src/data/`. Unknown values stay
`null` (CapMatch's year, the LinkedIn URL, the avatar) and private sources stay
private; screenshots stay empty until real captures exist, and ASCII diagrams
are labelled schematics. There is no analytics, tracking script, CMS, or
external runtime request; fonts are bundled by Vite.
