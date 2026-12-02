/**
 * Schematic figure data for the project documentation views.
 *
 * Both projects have an empty `screenshots` array by decision: no real captures
 * exist. These ASCII schematics are clearly labelled as diagrams, never as
 * photographs, and every figure carries a text description for assistive tech.
 */

export type SchematicFigure = {
  id: string
  label: string
  caption: string
  ascii: string
  alt: string
}

export type ProjectWorkflow = {
  caption: string
  ascii: string
}

export const projectFigures: Record<string, readonly SchematicFigure[]> = {
  capmatch: [
    {
      id: 'match-pipeline',
      label: 'MATCH PIPELINE',
      caption:
        'Schematic of the match pipeline from student group to ranked results — not a screenshot.',
      alt: 'Vertical pipeline: student group, skill analysis, cosine similarity, adviser matching, then ranked results.',
      ascii: `[ STUDENT GROUP ]
       |
       v
[ SKILL ANALYSIS ]
       |
       v
[ COSINE SIMILARITY ]
       |
       v
[ ADVISER MATCHING ]
       |
       v
[ RANKED RESULTS ]`,
    },
    {
      id: 'score-composite',
      label: 'SCORE COMPOSITE',
      caption:
        'Schematic of the 70 / 15 / 15 composite that scores eligible advisers — not a screenshot.',
      alt: 'Boxed table listing cosine similarity at 70 percent, GPA fit at 15 percent, remaining capacity at 15 percent, and the 100 percent composite.',
      ascii: `+--------------------+--------+
| SIGNAL             | WEIGHT |
+--------------------+--------+
| COSINE SIMILARITY  |    70% |
| GPA FIT            |    15% |
| REMAINING CAPACITY |    15% |
+--------------------+--------+
| COMPOSITE          |   100% |
+--------------------+--------+`,
    },
  ],
  retrorepo: [
    {
      id: 'build-pipeline',
      label: 'BUILD / DEPLOY',
      caption:
        'Schematic of the build and deployment path from editor to GitHub Pages — not a screenshot.',
      alt: 'Vertical pipeline: editor, Vite build, dist output with 404.html, GitHub Actions, then GitHub Pages.',
      ascii: `[ EDITOR ]
     |
     v
[ VITE BUILD ]
     |
     v
[ dist/ + 404.html ]
     |
     v
[ GITHUB ACTIONS ]
     |
     v
[ GITHUB PAGES ]`,
    },
    {
      id: 'workstation-layers',
      label: 'LAYER STACK',
      caption:
        'Schematic of the workstation layers from chrome to typed data — not a screenshot.',
      alt: 'Three stacked layers: chrome (header, routes, footer, overlays), sections (home, about, projects, skills), and typed data records under src/data.',
      ascii: `+-------------------------------------+
| CHROME                              |
| header / routes / footer / overlays |
+-------------------------------------+
| SECTIONS                            |
| home / about / projects / skills    |
+-------------------------------------+
| DATA                                |
| typed const records under src/data  |
+-------------------------------------+`,
    },
  ],
}

/**
 * Documented workflows, authored per project. CapMatch repeats the flow that is
 * stated in its data record; RetroRepo repeats the build path from the README
 * material carried into this portfolio.
 */
export const projectWorkflows: Record<string, ProjectWorkflow> = {
  capmatch: {
    caption:
      'Documented CapMatch workflow from group formation to first acceptance. Schematic, not a screenshot.',
    ascii: `STUDENT PROFILE
  → GROUP FORMED
  → LEADER CLOSES GROUP
  → ELIGIBILITY GATE
  → 70% COSINE + 15% GPA + 15% CAPACITY
  → RANKED LIST
  → UP TO 5 REQUESTS
  → FIRST ACCEPTANCE WINS`,
  },
  retrorepo: {
    caption:
      'Documented RetroRepo.io build and deployment path. Schematic, not a screenshot.',
    ascii: `EDITOR
  → VITE BUILD
  → dist/ + 404.html
  → GITHUB ACTIONS
  → PAGES`,
  },
}
