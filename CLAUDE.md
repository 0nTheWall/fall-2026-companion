# Working on the companion

This repo is the source of truth for the "CS 450 + Math 270 Companion" artifact. Read `README.md` for the layout and
the build; `content/sources/README.md` has the history of every page and what was checked against what.

## Content rules (from the owner)

- Check content against the instructor's slides and lessons (Canvas). Say which file or page you checked and when.
- When a posted solution, answer key or Canvas page is wrong, flag it in the page and in the commit message. Never
  silently "fix" the course material.
- Spell out every acronym on first use; `acronyms.yaml` drives the automatic expansion. Keep acronyms out of SVG
  `<text>` (the acronym pass would wrap them in `<abbr>`).
- No restaurant-style analogy boxes.
- Math 270 exams are no-calculator: practice must be doable by hand, leaving forms like `2Φ(−1.8)` or `e^{-2}`.
- Homework forbids AI answers, so homework guides give approaches only, never worked answers to the assigned problems.
- Teaching-page format: the Week 6 style (what the page connects to from earlier weeks, and how it leads into the next).

## Dates that matter

- CS 450 final: Wed 12/9, 11:30–1:20, B262, two double-sided sheets of notes, no devices.
- Math 270 final: Thu 12/10, 2:30–4:20, B204, two handwritten sheets (both sides), no calculator.

## Before publishing

1. `npm run build` must succeed.
2. Compare the artifact's current `list_files` checksums with `dist.sha256` from the last published commit. Other chats
   may edit the artifact directly; import their changes before overwriting anything.
3. Publish only changed files, then commit with the new version id.
