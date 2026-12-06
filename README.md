# CS 450 + Math 270 Companion (Fall 2026)

Source for the study-companion artifact. The original is at https://claude.ai/artifact/92UsvXHGrxjG1nbHuBD2AX.
Want your own copy, with its own artifact? Fork this repo: see [Make your own copy](#make-your-own-copy).

The repo was split from the live page on 12/4 and checked file by file: `npm run build` reproduces all 33 files of
artifact version `1796434451-ac23` byte for byte (see `dist.sha256`).

## Quick start

```bash
npm install          # marked 12.0.2, js-yaml 5.5.0, highlight.js 11.12.0 (pinned: render output depends on them)
npm run build        # -> dist/ (what the artifact serves) + dist.sha256
```

Open `dist/index.html` in a browser to check it locally. KaTeX and the fonts load from CDNs, so you need a network
connection for math to render.

## Layout

| Path | What it is |
|---|---|
| `site/index.template.html` | The page shell, with four markers the build fills in |
| `site/styles.css` | The app's stylesheet |
| `site/katex-fonts.css` | KaTeX fonts, inlined as base64 (367 KB; never edit by hand) |
| `site/app.js` | The whole app: routing, rendering, search, practice, flashcards, tools |
| `site/files/data/*.js` | Side files served next to `index.html` (see "Side files" below) |
| `content/data/order.json` | Which sections and appendices exist, in what order, plus the `built` stamp |
| `content/data/<course>/meta.json` | Course metadata: intro, exam presets (`scopes`), weeks, due dates. `ds` = CS 450, `st` = Math 270 |
| `content/data/<course>/sections/*.json` | One file per chapter / week page |
| `content/data/<course>/appendices/*.json` | Lab guide, conventions, Python, calculator, tables |
| `content/sources/` | Markdown sources, figure scripts, `render.js`, `acronyms.yaml`, and the historical notes in `README.md`. Published as `src/` |
| `artifact.example.json` | Template for `artifact.local.json` (git-ignored): which artifact this copy publishes to |
| `tools/` | `build.js`, `render-section.js`, `merge.js`, `split.js`, `host.js`; `import/` is the one-time 12/4 import record |

## Everyday edits

**Change a teaching page that has a source** (CS 450 Ch 5b–9; Math Weeks 5–10, Exam 2):

```bash
# edit content/sources/08-ds-ch8.md, then
npm run render -- content/sources/08-ds-ch8.md   # renders and merges into content/data/ds/sections/ds-ch8.json
npm run build
```

`render` prints what changed. Re-rendering an unchanged source is a no-op for every source except `05-ch5b.md`, which
still differs from the published Chapter 5b in three legacy practice ids and its sheet text (known since 11/25). Don't
re-render it unless you mean to replace those.

**Change something with no source** (CS 450 Ch 1–5a, midterm page, Ch 10; course meta; appendices): edit the JSON file
directly. Strings are HTML; keep `<abbr title="...">` expansions consistent with `acronyms.yaml`.

**Change the app or styles:** edit `site/app.js` or `site/styles.css`.

### Side files

Some sections are not in `content/data` but in JavaScript files the page loads before the app starts, because the
artifact's `index.html` had grown past the 4 MiB limit for reading it back:

- `site/files/data/st-fin.js`: the Math 270 final review page (`st-fin`) plus its presets and links.
- `site/files/data/ds-fin.js`: the CS 450 final review page (`ds-fin`) plus its preset and links. Generated: edit
  `content/sources/ds-fin.md`, then run `node tools/render-ds-fin.js`.
- `site/files/data/st-w1-4.js`: the rewritten Math Weeks 1–4 (`st-w1`…`st-w4`); it replaces the older copies that are still
  in `content/data/st/sections/` (unused).

To change one: edit its source (`fin.md`, `01-w1.md`…), render it with `parseFile(src, 'st')` from
`content/sources/render.js`, and replace that object inside the side file (every `<` written as `<`).
`npm run render` refuses these on purpose. Folding them back into `content/data` is a sensible clean-up now that the
repo, not a download, is the working copy, but do it after the finals: it changes how the page boots.

## Exporting the question log

Questions asked through "Ask Claude" are saved in the artifact's database (for the owner, the document
`progress/qlog`), not in the repo. To get them as Markdown, one file per chapter, ask Claude (a session with the
artifact tools) to read that document with `db_get`, save its data to a file, and run:

```bash
node tools/export-qlog.js path/to/qlog.json   # -> questions/<chapter id>.md + questions/qlog.json
```

`questions/` is git-ignored on purpose: the repo and the artifact's `src/` are public. Each export merges into
`questions/qlog.json` by id, so questions the page has dropped (it keeps the latest 200) stay in the export.

## Make your own copy

Your copy gets its own artifact, so anything the page stores (such as a question log, if it ever gets one) stays
separate from everyone else's.

1. On GitHub, click **Fork**. A fork of a public repo is public, so don't commit anything personal to it.
2. Clone your fork, then `npm install` and `npm run build`.
3. Ask Claude (a session with the artifact tools) to publish `dist/` as a **new** artifact with `publish_files`: all
   files, no slug. It starts private to you.
4. `cp artifact.example.json artifact.local.json` and fill in the new artifact's slug, URL and version, plus the
   commit you built from. Git ignores this file, so it never conflicts with updates and never points anyone else at
   your artifact. It is also how Claude knows where to publish: never publish to an artifact that isn't the one named
   there.

## Getting updates (forks)

Your fork doesn't update itself. Once, add the original as `upstream`:

```bash
git remote add upstream https://github.com/0nTheWall/fall-2026-companion.git
```

Then, whenever you want the latest (or click **Sync fork** on GitHub and `git pull`):

```bash
git add -A && git commit -m "work in progress"   # if you have changes
git pull --no-rebase upstream main
npm run build
```

Then publish to your artifact as below. Pulling changes only the repo; your artifact stays as it was until you
republish.

A conflict happens only where you and the original edited the same file. If it's `dist.sha256`, don't resolve it by
hand: finish the merge with either version, run `npm run build`, and commit the file it writes.

## Publishing to the artifact

Publishing needs the artifact tools, which a claude.ai chat has; check whether your Claude Code session has them.
Everything about the target comes from `artifact.local.json`; if it's missing, see
[Make your own copy](#make-your-own-copy) (or, for the original, ask its owner for the slug). Steps:

1. `npm run build`.
2. Make sure nobody changed the artifact outside the repo: compare the artifact's `list_files` checksums with
   `git show <last_published.commit>:dist.sha256`. If they differ, bring those changes into the repo first
   (other chats were editing the original directly as late as 12/4).
3. Publish only the changed files from `dist/` with `publish_files` (patch mode): `slug` from the config,
   `base_version` = the artifact's current version, and, if its `read` is not `owner`, `shared_live` = that value
   (with `artifact_title` = its title when it's `public`).
4. Commit, noting the new version id in the commit message, then update `last_published` in `artifact.local.json`
   to that version and commit.

The host wraps `index.html` in its own `<!doctype html>…<body>` skeleton plus `\n</body></html>`; `tools/host.js`
handles that, and `dist.sha256` lists the checksums as served.

## Content rules

See `CLAUDE.md`.
