# Maintenance notes for this companion page

The original build project (markdown sources + build.js) was lost when its cloud workspace was reset on 10/29/2026.
Since then the page itself is the source of truth: its data lives in the `<script id="guide-data">` JSON block.

- `render.js` re-implements the old build's markdown conventions (containers, math spans, heading ids,
  acronym expansion, practice/cards/vocab objects). It was checked against the live data: re-rendering the
  recovered Chapter 5b source reproduced the published HTML exactly (except three legacy practice ids), and on 12/3
  re-rendering and merging `07-ds-ch7.md` reproduced the published Chapter 7 section byte for byte.
  It needs `marked@12`, `js-yaml` and `highlight.js`.
- `acronyms.yaml` is the acronym dictionary used for first-use expansions. Overrides per section: `ds-ch5b` (CS),
  since 12/3 `ds-ch9` (TP = true positive, SIEM, PBFT; the course-wide TP means transaction processing), and since
  12/5 `ds-fin` (PEKS).
- `05-ch5b.md` is the full source of the Chapter 5 Part 2 page as of the 10/29 sync.
- `06-w6.md` is the Math Week 6 teaching page. Its body, overview, pitfalls, connections and vocabulary
  re-render exactly, but it does NOT contain that page's reference sheet or its 14 older flashcards and
  17 older practice items; those exist only in the live JSON (they come first in the lists).
- `05-w5.md` is the Math Week 5 teaching page (rewritten 11/9) and is complete on its own: it includes the
  reference sheet and every older flashcard and practice item with its original id, and re-rendering it
  reproduces those older items exactly. The four figures are inline SVG produced by `w5-figs.py`
  (`w6-figs.py` for Week 6); rerun the script and paste a figure's line back in to change one.
- `07-w7.md` is the Math Week 7 teaching page (rewritten 11/9) and is complete on its own: overview, body,
  reference sheet, all 14 older flashcards and 17 older practice items with their original ids, plus the new
  ones. Its three figures are inline SVG from `w7-figs.py`; Figure 3 is the exact bootstrap distribution of
  lesson 7.4's toy sample (all 3,125 resamples enumerated), not a simulation.
- `06-ds-ch6.md` is the CS 450 Chapter 6 (Naming) teaching page (`ds-ch6`, rewritten 11/25 from the textbook
  and checked the same day against CS450-Ch06.pdf on Canvas). Like `06-w6.md` it does NOT contain the 25 older flashcards and
  11 older practice items or the 112 older vocabulary terms; those exist only in the live JSON (cards and practice
  come first in their lists; vocabulary is merged and re-sorted). Its body, overview, sheet, pitfalls, connections
  and new items re-render from it. The eight figures are inline SVG from `ch6-figs.txt` (a Python script; this upload tool only accepts .txt, so rename it to .py to run it): it writes `ch6-figs.out`,
  one `key<TAB>figure` per line; paste a line back in to change a figure. Keep acronyms (ID, DNS…) out of SVG
  `<text>`: the acronym pass would wrap them in `<abbr>`, which SVG doesn't render.
- `07-ds-ch7.md` is the CS 450 Chapter 7 (Consistency & replication) teaching page (`ds-ch7`, rewritten 11/25 from
  the textbook and checked the same day against CS450-Ch07.pdf on Canvas). Same arrangement as `06-ds-ch6.md`: the 27 older
  flashcards, 12 older practice items and 74 older vocabulary terms exist only in the live JSON. Its figures
  come from `ch7-figs.txt` (eleven figures since the slide check; a Python script saved as .txt; it writes `ch7-figs.out` the same way as `ch6-figs.txt`).
  12/3: added the section "What the Quiz 7 answer key adds" (from the instructor's answer key posted 11/29, including the
  signature-definition errata), four practice items (`t-q7-*`), a corrected `Latency` vocabulary example, and removed the
  Lab 2 performance report from the lab box (the report was dropped in the 11/26 announcement).
- `08-ds-ch8.md` is the CS 450 Chapter 8 (Fault tolerance) teaching page (`ds-ch8`, rewritten 12/3 and checked the same day
  against CS450-Ch08-short.pdf (72 slides), the 11/23 CS450-Ch08.05.2PC.pdf and the module objectives). It replaces three
  older cards by id (Paxos, pessimistic vs optimistic logging, orphans); the other 28 older cards, 12 older practice items and
  older vocabulary exist only in the live JSON. It keeps the `twopc` tool slot. Figures: `ch8-figs.txt` (six figures). In the
  Raft figure the servers are A–E, not S1–S5: "S3" is an acronym (Amazon S3) in the dictionary.
- `09-ds-ch9.md` is the CS 450 Chapter 9 (Security) teaching page (`ds-ch9`, rewritten 12/3 and checked the same day against
  CS450-Ch09.pdf (59 slides, posted 12/2) and the module objectives). It switches the notation to the slides' PK/SK and p, g, and
  replaces six older cards and three older practice items by id; the rest of the older items exist only in the live JSON. It
  includes the slides' correction of the book's Kerberos ticket, K_B,TGS(A, K_A,B). Figures: `ch9-figs.txt` (nine figures);
  it breaks acronyms inside SVG text with a zero-width space (`NOABBR`), so labels like K_A,KDC survive the acronym pass.
- `ds-ch10` (Advanced topics) has no source. On 12/3 its metadata, overview and sheet note were edited in the JSON: no
  advanced-topics lecture took place (Wed 12/2 was Chapter 9), CAP and Raft/Paxos are covered in Chapter 8, and the section
  was taken out of the "After the midterm" and "Final" reference presets.
- `ex2.md` is the Math 270 Exam 2 review page (`st-ex2`, built 11/9 from the Canvas Exam 2 page, lessons
  5.1–7.5 and Homework 5–7) and is complete on its own: sheet, flashcards, practice and vocabulary all
  come from it. Its two figures are inline SVG from `ex2-figs.py`. It sits after `st-w7` in the sections
  list; the course meta has matching "Exam 2 (Weeks 5–7)" and "Exam 2 sheet only" reference presets.

To update a page: read the artifact, parse guide-data, render the markdown with `render.js`
(`parseFile(src, 'st')` for a whole section), replace that section keeping the live key order and every
existing item id, and re-embed the JSON exactly as `JSON.stringify(data)` with each `<` written as `<`
(that reproduces the published block byte for byte). The saved copy of the page starts with the
`<!doctype html>…<body>` skeleton the host adds at publish time; strip it (and the closing
`</body></html>`) before republishing so the page isn't wrapped twice. Republish to the same URL.

Merging a teaching page back in (11/25): items rendered from the source replace their live copies by id (cards,
practice) or by term (vocabulary); live items the source doesn't contain are kept, first, in their original order.
That makes re-running a merge after editing a source safe. The section's `text` (search index) is the source's own
`text` followed by the plain term and definition of every kept older vocabulary entry, in live order (confirmed 12/3).

Schedule data checked against Canvas on 11/25 (course 2732453): Ch 6 lecture Wed 11/4, Ch 7 lecture Wed 11/18,
Quiz 6 due 11/17, Quiz 7 due 11/24, written exercise = logical clocks (11/6), CP3 11/20, CP4 11/25, CP5 and Lab 2
12/2 (all 11:59 pm). Chapters 8 and 9 had no Canvas module yet; the 11/23 lab session covered 2PC (CS450-Ch08.05.2PC.pdf).

CS 450 checked again on 12/3: Ch 8 slides (CS450-Ch08-short.pdf) were posted Wed 11/25 and Ch 9 slides (CS450-Ch09.pdf) Wed 12/2,
so those were the lecture days (the Canvas module subheadings still say 11/18 and 11/25). Quiz 8 was due Tue 12/1 and
Quiz 9 is due Sun 12/6 (11:59 pm). The 11/26 announcement dropped the Lab 2 performance report (nothing due 12/4) and added
a 35-point course-evaluation bonus in the Lab assignments group. The 11/30 lab slides give the end of term: practice exam
released 12/3, reviewed Mon 12/7, open office hours Tue 12/8, final Wed 12/9 11:30–1:20 in B262 (no devices, 2 sheets of
notes). The instructor posted a Quiz 7 answer key on 11/29. The CS 450 meta's intro, weeks 10–12 and due list were updated
to match.

Math 270 Weeks 8–10 (12/3): `08-w8.md`, `09-w9.md` and `10-w10.md` are the rewritten teaching pages (`st-w8`, `st-w9`,
`st-w10`), built from lessons 8.1–10.3, Homework 8–10, the Homework 9 solutions and the Final Exam Information page
on Canvas (course 2737084). Their eight figures are inline SVG from `w8-10-figs.py` (writes `w8-10-figs.out`, one
`key<TAB>figure` per line, same convention as `ch6-figs.txt`). Like `06-w6.md`, these sources do NOT contain the older
flashcards and practice items written ahead of the lessons in October; those live only in the JSON and come first in
their lists. Exceptions: older items whose text changed (Week 9's MLE cards and the Bayes card; Week 10's five
notation cards, now A and v_n as in the lessons, plus the PageRank and MCMC cards) are in the sources under their
original ids, so a merge replaces them in place. `ANOVA` was added to `acronyms.yaml`.
The same pass updated the course meta: final exam details in `intro`, `refIntro` and `printNote`; notes for Weeks
8–12; due dates (Homework 8 Wed 11/18, Homework 9 Tue 11/24, Homework 10 Sun 12/6, course-evaluation extra credit
Mon 12/7, all 11:59 pm; final Thu 12/10 2:30–4:20 in B204); and Weeks 8–10 conventions in `genRules`.
Flagged on Canvas as of 12/3: lesson 9.3's second solution (posterior should be 60θ³(1−θ)², not 35θ³(1−θ)²); the
Final page's 40-hour battery solution picks a one-sided test the question doesn't state (two-sided p ≈ 0.057);
the Week 10 To-Do page is a stale copy of Week 5's; the Final page's Week 10 practice problems are "To Be Added";
no Homework 8 solutions page is visible to students.

Math 270 final review (12/4): `fin.md` is the `st-fin` section ("Final exam review", mark Fin, week 12, order 10.5),
complete on its own (no older items). Built from the Final Exam Information page (last updated 11/29; its Week 10
problems still said "To Be Added" on 12/4) and checked against every posted Week 8–9 solution. Its Week 10 set and
eight-question mock final are original, with numbers different from Homework 10.
**It is not in `#guide-data`.** The live index.html had grown past the 4 MiB limit for reading it back whole, so the
section lives in `data/st-fin.js`, which index.html loads just before `#guide-data`. Right after
`const DATA = JSON.parse(...)` the app runs every `window.__guideExtra` function on DATA (each in its own try/catch),
before anything is indexed or rendered. `st-fin.js` inserts the section after `st-w10`, adds the reference preset
"Final sheets (4 sides)" = `st-ex1`, `st-ex2`, `st-fin`, adds `st-fin` to the week 11 and finals-week section lists,
and appends a Final review link to the end of the course intro's grading paragraph. To change the page: edit `fin.md`,
render it with `parseFile(src, 'st')`, and replace the `SEC` object in `data/st-fin.js`. If you need to add another large
section while index.html is over 4 MiB, the same hook takes more files. index.html itself was changed only by two
edit_version replacements (the script tag and the hook line).

Math 270 Weeks 1–4 (12/4): `01-w1.md`, `02-w2.md`, `03-w3.md` and `04-w4.md` are the rewritten teaching pages
(`st-w1` … `st-w4`), built in the Week 5–10 format from lessons 1.1–4.5 and their practice problems, Homework 1–4 and
their posted solutions, and the Exam 1 and Final Exam Information pages on Canvas (course 2737084), all read 12/4.
**They are not in `#guide-data`** either: they live in `data/st-w1-4.js`, which index.html loads right after
`data/st-fin.js` (one edit_version insertion of its script tag). Its `__guideExtra` function replaces each live section
by id with the README's merge rule, so the older Week 1–4 cards, practice items and vocabulary (only in the live JSON)
are kept, first; the older section bodies are still in `#guide-data` but unused. To change a week: edit its source,
render it with `parseFile(src, 'st')`, and replace that entry of `SECS` in `data/st-w1-4.js` (the JSON there is written
with every `<` as `<`). New item ids all start with `r-` so they can't collide with the older ones.
Fourteen figures are inline SVG from `w1-4-figs.py` (writes `w1-4-figs.out`, one `key<TAB>figure` per line; same
conventions as `w8-10-figs.py`). Headings keep the anchors other pages link to (`t-conditional-probability`,
`t-independence`, `t-law-of-total-probability-and-trees`, `t-bayes-theorem`,
`t-diagnostic-tests-sensitivity-and-specificity`, `t-binomial`, `t-pdf-and-cdf`); the Weeks 2–4 "Before you start"
boxes link into Weeks 1–3 by heading id. `ROC` and `AUC` were added to `acronyms.yaml` (Math).
Flagged on Canvas as of 12/4: lesson 1.2's second posted answer, (A ∪ B) ∩ (A ∪ B)′, is always empty (should be
(A ∪ B) ∩ (A ∩ B)′); lesson 2.1's "describe C using A and B" can't be done exactly (A ∩ Bᶜ also contains (5, 2)), and it
has no posted solution; lesson 2.4's posted solution describes specificity with the false-positive rate's wording (the
730/880 is right); the Homework 2 #5 solution works 53 people while the problem says 36; Homework 3 #6's last part
answers P(sum ≥ 8) instead of P(sum = 8); Homework 4 #4's last line is missing parentheses (0.8125 is right); Homework 4
#5's long image description disagrees with the posted answers in places; Homework 4 #8 has no posted solution.

CS 450 final review (12/5): `ds-fin.md` is the `ds-fin` section ("Final exam review", mark Fin, week 12, order 9.5),
complete on its own (no older items). Checked 12/5 on Canvas (course 2732453, read through the owner's signed-in Chrome)
against the practice exam CS450Fall2026FinalPractice.pdf (11 pages, posted with the Fri 12/4 noon announcement), the
Final exam assignment page, the announcements, CS450-Ch05-Part3.pdf (23 slides, uploaded the evening of Mon 11/2) and
slide 57 of the Chapter 3 slides; the Lab 2 description comes from `lab2/README.md` in the owner's lab-repo clone. The
practice-exam answers are worked on the page, not taken from an instructor key (none was posted as of 12/5); questions
are paraphrased, never copied. The Chapter 5 Part 3 section is the companion's only coverage of event matching and
location systems. The ten-question mock final and its five problems are original and aimed at what the practice exam
leaves out. Three figures are inline SVG from `ds-fin-figs.py` (writes `ds-fin-figs.out`, one `key<TAB>figure` per
line; paste a line over the old `<figure>` line, then delete the .out file). Every `data-focus` link was checked
against the chapter pages' heading ids. In check 1(h) and the at-a-glance table, CAP is written `<abbr>CAP</abbr>` (no
title) so the acronym pass does not print the answer in the question.
**It is not in `#guide-data`** either: it lives in `data/ds-fin.js`, loaded after `data/st-w1-4.js`. That file is
generated: edit `ds-fin.md`, then run `node tools/render-ds-fin.js` and `npm run build`. Its hook inserts the section
after `ds-ch9`, adds `ds-fin` to the "Final (whole course)" preset and the week 11 and finals-week lists, and adds a
Final review link after "open office hours for questions." in the course intro.
Flagged on Canvas as of 12/5: practice-exam Question 4's parts (a)–(c) refer to steps ①–⑧, but the posted figure has no
step markers and no HTTP request (the page gives the numbering that fits); the "Logical Positioning: Vivaldi" slide
writes step 5 as x_i ← x_i + δ·u instead of δ·F_ij (= δ·e·u), which moves a node away from P_j even when it is
already too far. Also found: the Chapter 3 page lacks the four code-mobility paradigms of slide 57 (the final review
covers them for practice 1(a)); the CS 450 meta said the practice exam was due out Thu 12/3 (the 11/30 lab slides'
date), corrected to Fri 12/4; `ds-ch4.json` expanded RDP (relative delay penalty) as Remote Desktop Protocol, now fixed
in that one place (the course dictionary still maps RDP to Remote Desktop Protocol, so write "relative delay penalty"
in full in new CS 450 text).
