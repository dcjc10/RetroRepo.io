# One screen, one terminal

Design and build spec for the single-viewport portfolio. This document is the
source of truth for the rework: if code and this file disagree, the file wins
until it is deliberately revised.

## 1. The contract

- **One viewport, no page scroll.** The document never scrolls: `html`, `body`
  and the app root are exactly `100dvh` with `overflow: hidden`. There is no
  vertical or horizontal page overflow at any supported size, in any state,
  including the boot overlay, every command view and every dossier page.
- **One terminal.** The visitor sees a single workstation console. Commands
  change what is on the screen; the console chrome never leaves.
- **Click-first.** Every command is a real button in the deck. Typing is a
  bonus, never required.
- **Depth lives in a dossier window.** Long prose is not squeezed into the log
  and is not behind page scroll: it opens in a framed window over the console,
  split into tabs and auto-paginated pages that each fit the frame.
- **Everything reachable in one screen.** Identity, bio, two projects, stack,
  timeline, contact, colophon. Nothing is dropped from the old site.
- The design language stays: charcoal `#252525`, deep `#101010`, paper
  `#e8e5dc`, signal orange `#f07832`, JetBrains Mono + IBM Plex Mono, 1px
  hairlines, square corners, CRT texture. No new palette, no rounded corners,
  no drop shadows.

Supported sizes: 360×640 up to 1920×1080, and landscape phones ≥ 640×360.
Below 360px width is not a target.

## 2. Screen anatomy

Desktop (≥ 900px wide):

```text
┌────────────────────────────────────────────────────────────────────────┐ 20px inset
│ ▪ ▪ ▪   dcjc10@retrorepo:~          RR-0414 // CRT-01   ● ONLINE 14:32 │ rail 34px
├────────────────────────────────────────────────────────────────────────┤
│ session.log                                             clear  boot ▸   │ title 30px
│ ────────────────────────────────────────────────────────────────────── │
│ ❯ whoami                                                               │
│                                                                        │
│ JAYCEE DELA CRUZ                                        [ ONLINE ]     │  ← current
│ IT student · full-stack development                                    │    entry
│ Pampanga State University                                              │    flex:1
│                                                                        │
│ status   CapMatch thesis in progress                                   │
│          this portfolio, rebuilt as a workstation                     │
│                                                                        │
│ 02 projects · 06 skill groups · 03 milestones                          │
│                                                                        │
│ → read bio   → projects   → stack   → contact                          │
│ ────────────────────────────────────────────────────────────────────── │
│ ❯ projects             2 records · click to reopen                     │  ≤2 rows
│ ❯ help                 8 commands                                      │
│ ────────────────────────────────────────────────────────────────────── │
│ ❯ whoami▌                                       ↑ history  ctrl+L clear│ prompt 34px
│ [WHOAMI] [PROJECTS] [STACK] [TIMELINE] [CONTACT] [HELP]                │ deck 44px
└────────────────────────────────────────────────────────────────────────┘
```

Mobile (≤ 640px): rail 28px (`dcjc10@retrorepo` + clock), title bar hidden,
prompt 34px, deck as a 2-row grid of 6 keycaps (one row of three chips at very
short heights). Same vertical order. All type drops one step: body 12px,
labels 9px, identity name 20px.

Layout is one grid: `grid-template-rows: auto auto minmax(0, 1fr) auto auto auto`,
with the log entry area as the only flexible row. Every child gets
`min-height: 0` where needed. No element inside the console may create a
scroll container; `overflow: hidden` is the fallback, never a scrollbar.

**The log.** The newest entry is expanded and fills the entry area. Earlier
entries collapse to single clickable rows showing the command and a one-line
summary (`2 records`, `8 commands`, `3 milestones`, `dossier closed`). At most
2 collapsed rows on tall screens, 1 on short screens; the rest become
`… 3 earlier · clear`. Clicking a collapsed row re-runs that command and
expands it. There is no log scrolling and no auto-scroll.

**The deck.** Six keycaps, always visible:
`whoami`, `projects`, `stack`, `timeline`, `contact`, `help`. Each is a
`<button>` with `data-cmd`. The active view's cap is highlighted (orange
border/text). Captions use uppercase 10px tracking .14em.

**The prompt.** A real single-line `<input>` (11px→13px mono) with the accent
`❯`, placeholder `type a command…`, `aria-label="Terminal command"`,
`data-testid="prompt-input"`. Enter runs, Esc clears (or closes a dossier),
ArrowUp/ArrowDown recall history, Tab moves focus normally. Typing any
printable character while focus is on the page body focuses the input and
appends the character. The one exception is `1`–`6`: those always run the deck,
from the page or the focused prompt, and a half-typed prompt is cleared when a
hotkey wins. Do not autofocus on load (mobile keyboards).

## 2b. Composition (added after first visual review)

The first shell pass was geometrically correct but composed like a webpage:
output printed at the top and the lower half of the console sat empty. The
console is a stage; every view has to own its pane.

- **Frame.** The console is `max-width: 1440px` and centred; on wider windows
  the charcoal bezel is visible at the sides. Its height is the viewport minus
  the inset.
- **Measure.** Inside the console, content columns cap at `128ch`; a view never
  stretches a table or a sentence across 1400px. Emphasis comes from structure,
  not width.
- **Three-zone stage.** The expanded entry is laid out as header / body /
  footer. When the entry area is at least 420px tall, the zones use
  `justify-content: space-between` and the footer sits on a hairline at the
  bottom of the pane; below that height it collapses to a normal top-aligned
  stack. No view may leave the bottom 40% of a ≥800px-tall screen empty.
- **Identity is the hero.** `whoami` is the one unmissable moment: the name in
  the display face at `clamp(1.75rem, 4.2vw, 3.5rem)`, uppercase, tight
  tracking, a short accent rule under it. Everything else stays small. The
  status facts sit in a second zone; metrics and actions form the footer strip.
- **Right rail** (≥1180px): 236px, separated by a vertical hairline, always
  visible, no scrolling. Blocks, top to bottom: `SESSION` (user, shell, tty,
  live local time, entry count, current view), `KEYMAP` (1–6 run from anywhere
  including the prompt, ↵ run, ↑↓ history, esc clear/close, ctrl+L clear log),
  `BUILD` (React 19 · Vite,
  static, no tracking), and a bottom serial strip `RR-0414 / CRT-01`. Labels
  9px uppercase muted, values 10–11px. Hidden below 1180px; the layout must be
  identical in spirit without it.
- **Chrome** shows the literal shell prompt `dcjc10@retrorepo:~$` in lowercase
  monospace (not the uppercase label style); badges (`RR-0414 // CRT-01`,
  `ONLINE`) stay uppercase. Title-bar actions read `clear ⌃L` and `reboot`.
- **Row affordance.** Clickable rows get a real hover state (panel fill +
  2px accent left bar) and a trailing `›`; external links use `↗`.
- **Deck.** Six keycaps, equal columns, ≥44px tall on touch; desktop shows the
  hotkey number (`1`–`6`) at the left of each cap.

Acceptance for this section is visual: at 1440×900 the `whoami`, `projects` and
`help` screens must look composed to the bottom of the console, with no dead
band larger than roughly a third of the entry area; at 390×844 the same views
stay dense and readable with no clipping.

## 3. Command table

| Command | Aliases | What it shows |
| --- | --- | --- |
| `whoami` | `about` | Identity view |
| `projects` | `ls`, `ls projects` | Project table (2 rows) |
| `stack` | `skills`, `cat stack` | Six skill groups, one line each |
| `timeline` | — | Three milestones, one line each |
| `contact` | `connect` | Email / GitHub / CapMatch live |
| `help` | `?` | Command index |
| `open <project>` | — | Opens a project dossier (valid ids: `capmatch`, `retrorepo`) |
| `clear` | `cls` | Resets the log to a single `whoami` entry |
| `boot` | — | Replays the boot overlay |
| `date` | — | Live local date/time |
| `pwd` | — | `~/portfolio (one screen, no scroll)` |
| `sudo` | — | Egg: `dcjc10 is not in the sudoers file. This incident will be reported.` |
| `rm` | — | Egg: `rm: operation not permitted: this workstation is read-only` |
| `exit` | — | Egg: `there is no exit. only whoami.` |
| `cd` | — | Egg: `already at ~. the whole portfolio fits on one screen.` |

Unknown input → error entry: `command not found: <x>` plus `try: help` and, when
a command is within edit distance 2, `did you mean <cmd>?`. Empty input does
nothing. Commands are case-insensitive, trimmed, argv-split on whitespace.

## 4. View copy

Keep every fact from `src/data/*`; do not invent new claims. Views are short by
design and must fit the entry area at 360×640 without clipping.

### whoami

```text
JAYCEE DELA CRUZ                                     [ ONLINE ]
IT student · full-stack development
Pampanga State University

status   CapMatch thesis in progress
         this portfolio, rebuilt as a workstation

02 projects · 06 skill groups · 03 milestones

→ read bio   → projects   → stack   → contact
```

`read bio` opens the About dossier on its `bio` tab. The other three run their
commands. The name uses the display font at `clamp(1.25rem, 3.4vw, 2.25rem)`;
the rest is mono. No giant type: this is a console, not a hero.

### projects

```text
CODE   PROJECT          CATEGORY                            STATUS
02.1   CapMatch         Thesis · Adviser Matching           in progress   ↗
02.2   RetroRepo.io     Portfolio · Developer Workstation   in progress   ↗
```

Header row + two rows, 1px hairline separators, hover row = panel fill and a
2px accent left bar. Clicking a row (or Enter on it) opens that dossier. On
mobile each row becomes two lines: name + status, then category in muted 11px.
Caption above: `2 records · click a row to open`.

### stack

```text
LANGUAGES   TypeScript · JavaScript · HTML5 · CSS3
FRONTEND    React 19 · TanStack Router · Tailwind CSS · vanilla JS
BACKEND     Convex functions · Clerk · matching algorithms
DATA        Convex schema & query design
CLOUD       Vercel · GitHub Pages · Git & GitHub
TOOLS       Vitest · Git · DevTools · opencode · AI-assisted practice
```

Six rows, label column 10ch. Whole-row click opens the About dossier `stack`
tab, which carries the evidence lines from `src/data/skills.ts`. On mobile the
list wraps to two lines per row and the label sits above.

### timeline

```text
PRESENT   Information Technology            Pampanga State University
IN PROG   CapMatch — Thesis                 CapMatch
2026      RetroRepo.io — This Portfolio    Personal project
```

Click opens the About dossier `timeline` tab with each entry's `detail`.
Caption: `3 milestones · click for detail`.

### contact

```text
email     delacruzjaycee28@gmail.com                       [ copy ]
github    github.com/dcjc10                                [ open ]
live      capmatch-self.vercel.app                        [ open ]
```

`copy` writes the email to the clipboard and flips its own label to `copied`
for 2s (with an `aria-live` confirmation). Email itself is a `mailto:` link.
GitHub and CapMatch open in a new tab with `rel="noreferrer"`. Under the rows:
`Best way to reach me: email.`

### help

Two columns of `command — description` rows, 8 rows, plus a footer line:
`type a command · tab to the deck · esc clears · ctrl+L clears the log`.
`clear`/`boot`/`date`/`pwd` live in the second column.

## 5. Dossier window

A framed window over a dimmed console (backdrop `rgb(16 16 16 / 0.72)` + CRT
layers still visible). `role="dialog" aria-modal="true"`, focus trapped, Esc /
close button / backdrop click close it, focus returns to whatever opened it.
`data-testid="dossier"`.

Desktop: `width: min(960px, calc(100vw - 48px))`,
`height: min(760px, calc(100dvh - 48px))`, centred. Layout:
header (project code, name, status, links, close) → left tab rail 168px +
content column. Mobile and ≤ 768px: full-bleed `inset: 0`, header 44px,
horizontal tab rail 34px, content, pager footer.

Header: `02.1 / CapMatch` in display font, `Thesis · Adviser Matching` muted,
status chip, and text links `live ↗` / `source ↗` when the project has them.
Close button labelled `close [esc]`.

### Tabs

About dossier: `bio`, `stack`, `timeline`, `colophon`.
Project dossier: `overview`, `stack`, `build`, `problems`, `diagram`.

Tab rail entries are buttons with `aria-selected` and `data-testid="dossier-tab"`.
Mobile keeps all five project tabs on one row at 10px with tight tracking; if a
label cannot fit, it compresses; it must not scroll horizontally. Vertical rail
on desktop: left-aligned, active tab gets an accent left border and paper text.

### Pagination

Every tab is content blocks (`p`, `bullets`, `pairs`, `challenges`, `pre`,
`tags`, `heading`) rendered by a paginator that measures block heights in an
invisible clone layer and splits the blocks into pages that each fit the
content box exactly. Pages are shown one at a time; footer:
`‹ prev   02 / 07   next ›` with buttons `data-testid="dossier-prev|next"`,
page indicator `data-testid="dossier-page"`, and `esc close` hint. Arrow keys
Left/Right page while focus is inside the dialog; Home/End jump.

Hard rules: the content box never scrolls; page 1 of every tab must fit at
390×844 and 360×640; a single block taller than the box is rendered alone on
its page and scaled down (minimum 0.78) until it fits; if it still cannot fit,
it is clipped by `overflow: hidden` — but the QA gate must report zero clipped
blocks at supported sizes.

Content derivation:
- About `bio`: the three paragraphs in `aboutProse` (`thesis`, `craft`, `ai`)
  verbatim, with a `heading` for each (`Thesis`, `Craft`, `Working with AI`).
- About `stack`: one `heading` + one `bullets` block per skill category, items
  as `name — evidence` from `src/data/skills.ts`.
- About `timeline`: `pairs` blocks, one per timeline entry, with period, title,
  org and detail.
- About `colophon`: `footerColophon` pairs + source repo link + "no analytics".
- Project `overview`: summary paragraph, objectives bullets, code/year/status pairs.
- Project `stack`: stack tags, then architecture notes bullets.
- Project `build`: features bullets, split by the paginator.
- Project `problems`: one `challenges` block per challenge/solution pair.
- Project `diagram`: the ASCII diagram in a `pre` block, scaled to fit the
  width (`font-size: min(11px, calc(100cqw / 42))` inside a
  `container-type: inline-size` wrapper), plus a one-line caption
  `Schematic, not a photograph.`

## 6. Deep links

Keep the existing URL shapes: `/` is the console, `/projects/:id` opens that
dossier over the console (overview tab), `/about` opens the About dossier
(`bio` tab). Unknown path → console with an `error` entry:
`no module mounted at <path>` and a `return home` action. Opening a dossier
pushes the route; closing pops to `/`. Both routers (BrowserRouter with base,
HashRouter via `VITE_ROUTER=hash`) must work, so use react-router hooks, never
hand-edited `location`.

## 7. Boot and CRT

- Total boot: **1450ms** (power 120, five POST lines from 140ms at 60ms each,
  progress 6 steps at 35ms from 900ms, ready at 1180, collapse at 1300 for 150).
  Any key, click or the `skip [esc]` button ends it immediately. `?boot=1` replays without persisting; otherwise once per
  tab via `sessionStorage` as today. However a boot ends — natural completion,
  key, click or skip — the console resets to a clean `whoami` session; a
  dossier that is open stays open while only the log behind it resets.
- Boot overlay keeps the current look but must itself fit without scroll:
  its console block is centred with `max-height: 100%` and the log is capped to
  five lines; on screens shorter than 520px, the overlay header/footer drop to
  a single line.
- CRT: keep scanlines (3%), grain (3%), vignette, scan band and route sweep.
  Reduce the scan band and flicker amplitude slightly so long reading in the
  dossier stays comfortable. The sweep plays on dossier open, not on every
  command.

## 8. Accessibility and motion

- Visible focus everywhere: the existing 2px accent outline with 2px offset.
  The prompt input is the one exception: it has no focus ring or focus line at
  all (neither orange nor light), so the row never changes when clicked. The
  blinking caret is the cue while it is active.
- Landmarks: one `<main>`, the console is a labelled region, the dossier is a
  dialog. The log container is `role="log"` with `aria-live="off"`; a
  visually-hidden `role="status"` line announces `Ran whoami` / `Opened
  CapMatch dossier` / `Copied email`.
- The console is fully keyboard operable: Tab reaches deck, prompt, view
  actions and dossier; the dossier traps focus and restores it on close.
- Motion always plays (the project deliberately ignores
  `prefers-reduced-motion`); boot remains skippable and no animation blocks
  input. Command output appears within 200ms.
- Text alternatives: no content is gated behind typing. Every command is a
  visible button; the dossier carries the same text the old sections had.
- Document title updates per dossier (`CapMatch — Jaycee Dela Cruz`), meta
  description and OG tags stay as they are.

## 9. File plan

Delete the old multi-section shell; do not leave unreachable components.

```text
src/App.tsx                       routes: console + dossier overlays
src/session/types.ts              Entry, View, CommandSpec
src/session/commands.ts           registry, aliases, summaries, egg output
src/session/useSession.ts         entries, run, clear, history, active view
src/workstation/Workstation.tsx   console shell and grid
src/workstation/ChromeBar.tsx
src/workstation/SessionWindow.tsx title bar + log + prompt
src/workstation/CommandPrompt.tsx
src/workstation/CommandDeck.tsx
src/workstation/LogEntry.tsx
src/workstation/views/*.tsx       identity, projects, stack, timeline, contact,
                                  help, output/error
src/dossier/DossierDialog.tsx
src/dossier/docModel.ts           data -> tabs -> blocks
src/dossier/blocks.tsx            block renderers
src/dossier/usePagination.ts      measurement + page math
src/styles/workstation.css        only what utilities cannot express
```

Reuse: `src/lib/cn.ts`, `src/hooks/useFocusTrap`, `useBodyScrollLock`,
`useEscapeKey`, `components/effects/*` (boot, CRT), `src/data/*`, tokens.
Remove: `sections/home|about|projects|skills|contact`, `SiteHeader`,
`SiteFooter`, `MobileNav`, `ProjectExplorer`, `ProjectDocsView` and its docs/
children, `Lightbox`, `useScrollSpy`, `TerminalBiography` command machinery,
section CSS files, unused UI components (keep `MonoButton`, `Tag`, `StatusDot`
only if actually used).

## 10. Test hooks (required)

`data-testid` attributes, stable across the build:

`app`, `chrome`, `console`, `log`, `log-entry`, `log-collapsed`, `prompt-input`,
`deck`, `cmd` (`data-cmd` also carries the command), `boot-skip`, `dossier`,
`dossier-title`, `dossier-tab`, `dossier-body` (the measured content box),
`dossier-page`, `dossier-prev`, `dossier-next`, `dossier-close`,
`status-live`.

Automation hooks: every deck button carries `data-cmd="<command>"`; every
project row carries `data-project="<id>"`; every element that opens a dossier
carries `data-dossier-open="about|capmatch|retrorepo"`; dossier tabs carry
`data-tab="<id>"`; the paginated content box carries `data-scroll-guard` and
`data-testid="dossier-body"`.

Every content box that must not scroll carries `data-scroll-guard`.

## 11. Acceptance gates

1. `npm run build`, `npm run lint`, `npm run typecheck` clean.
2. QA harness at 360×640, 390×844, 430×932, 640×360, 768×1024, 1024×640,
   1280×800, 1440×900, 1920×1080:
   - page never scrolls (`scrollHeight/scrollWidth ≤ viewport + 1`) in every state;
   - every `[data-scroll-guard]` has no overflow;
   - no console errors; no layout shift at boot handoff.
3. States covered: initial, each of the six deck commands, `help`, an unknown
   command, `clear`, both project dossiers on every tab and every page,
   About dossier on every tab, 404 route, boots skipped and replayed.
4. Keyboard: Tab order, Enter on deck, typing a command, ArrowUp history, Esc
   closes dossier and clears prompt, focus restore after close.
5. Screenshots: every command at 1440×900 and 390×844, both dossiers at
   overview + diagram, boot at 1440×900. Reviewed by the orchestrator.
6. Lighthouse/axe (manual spot check): no serious accessibility violations on
   the console and open dossier.
