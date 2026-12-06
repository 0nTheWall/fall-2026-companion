# Working on the companion

This repo is the source of truth for a "CS 450 + Math 270 Companion" artifact: the original, or a fork's own copy.
Which artifact this clone publishes to is in `artifact.local.json` (git-ignored; see below). Read `README.md` for the layout and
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

## Where the course material lives

- **CS 450 Canvas:** https://bc.instructure.com/courses/2732453/modules (course 2732453): slides, quizzes, announcements,
  the practice exam.
- **Math 270 Canvas:** https://bc.instructure.com/courses/2737084/modules (course 2737084): lessons, homework, solutions,
  the Final Exam Information page (`/pages/final-exam-information`).
- Canvas needs a signed-in browser. A plain web fetch only gets the login page, so read it through Claude in Chrome (the
  user's signed-in Chrome), or ask the user to download the file.
- **CS 450 lab handouts:** the instructor's lab READMEs are in the user's clone of the lab repo
  (the original owner's is `~/CS450/cs450-fall26-labs`; upstream `torsten-grabs-bc/cs450-fall26-labs`): `lab0/`, `lab1/`, `lab2/README.md` and
  the `DEBUGGING.md` files. The meta calls the lab README the authoritative handout. Never put lab solutions in the page.

## Dates that matter

- CS 450 final: Wed 12/9, 11:30–1:20, B262, two double-sided sheets of notes, no devices.
- Math 270 final: Thu 12/10, 2:30–4:20, B204, two handwritten sheets (both sides), no calculator.

## Before publishing

1. Read `artifact.local.json`. Publish only to the slug it names. If it's missing, stop and ask: in a fork, follow
   "Make your own copy" in `README.md` to create the fork's own artifact; never publish to the original's.
2. `npm run build` must succeed.
3. Compare the artifact's current `list_files` checksums with `git show <last_published.commit>:dist.sha256`. Other
   chats may edit the artifact directly; import their changes before overwriting anything.
4. Publish only changed files, commit with the new version id, then update `last_published` in `artifact.local.json`.
