/**
 * About prose for the dossier window.
 *
 * Copied verbatim from the terminal biography's `aboutProse` so the dossier
 * does not depend on the legacy `sections/` tree, which is scheduled for
 * removal. The section keeps its own copy until it is deleted.
 */
export const aboutProse = {
  thesis:
    "I'm studying at Pampanga State University, where my thesis became CapMatch. It started with a real problem in the department: capstone groups had no repeatable way to find an adviser, and advisers had no clear view of their own load.",
  craft:
    'I work in TypeScript across the client and a typed backend, and I care most about the unglamorous parts — permissions enforced where the data lives, tests around the scoring maths, and screens that explain their own numbers.',
  ai: 'CapMatch and this site were built with opencode in the loop: I direct it, review what it writes, and test the result.',
} as const
