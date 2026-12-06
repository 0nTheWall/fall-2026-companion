# CS 450 + Math 270 Companion (Fall 2026)

Source for the study-companion artifact at https://claude.ai/artifact/92UsvXHGrxjG1nbHuBD2AX
(slug `40fe0891-2a24-4313-af46-12911ab9c24c`, shared publicly).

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

## Publishing to the artifact

Publishing needs the artifact tools, which a claude.ai chat has; check whether your Claude Code session has them. Steps:

1. `npm run build`.
2. Make sure nobody changed the artifact outside the repo: compare the artifact's `list_files` checksums with
   `dist.sha256` from the commit you last published. If they differ, bring those changes into the repo first
   (other chats were editing it directly as late as 12/4).
3. Publish only the changed files from `dist/` with `publish_files` (patch mode), `base_version` = the current version,
   `shared_live: "public"`, `artifact_title: "CS 450 + Math 270 Companion"`.
4. Commit, and note the new version id in the commit message.

The host wraps `index.html` in its own `<!doctype html>…<body>` skeleton plus `\n</body></html>`; `tools/host.js`
handles that, and `dist.sha256` lists the checksums as served.

## Content rules

See `CLAUDE.md`.
