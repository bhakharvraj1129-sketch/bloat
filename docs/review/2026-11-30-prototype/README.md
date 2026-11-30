# "Summary first" interactive prototype, 30 Nov 2026

The owner approved exploring the "Summary first" direction from the reference board
(`docs/review/2026-11-29-references/README.md`, DECISIONS.md D42). This is that exploration: an isolated, interactive
prototype of four connected screens. It is **not** the app, not approved as the final design, and not published. The
tested candidate (`patterns-charts`), the backend, the shared preview, participant accounts and bloat-tester are
unchanged.

- **Private review page (runs the prototype):** https://claude.ai/artifact/PYbm1Vj3H2pXcnWGyiHPtu
- **Status:** rejected by the owner on 30 Nov 2026 as still too like the old interface. Replaced by the visual
  sample in `../2026-11-30-visual-sample/README.md`.

## What it covers

- **Today**, **Possible triggers with Balloons**, **History with a chosen day**, **Add meal** (pending, success,
  connection lost then found saved, connection lost and not saved, failure, unsaved-input guard).
- Phone (390 x 800) and computer (1240 x 800) layouts, light mode only.
- Three made-up data states: Full diary (21 Oct to 29 Nov), Two weeks in (17 to 29 Nov), New account.
- Hide charts and Reduce motion, as the settings in You.
- Beside the prototype, for the screen in view: the reference images it adapts (from the reference board), the
  principles adapted, and what changed from the current screen, with the current screenshot.

## Folder

- `src/`: the prototype (React, Motion, Sonner, Lucide; the same libraries as the app).
  - `data.ts`: one set of made-up daily records; every figure on every screen is worked out from it.
  - `registry-lite.ts`: thresholds, the doctor line, food groups and the meal questions read from `docs/data`.
  - `proto/`: the four screens, the sheet, navigation and shared parts. Wording comes from `src/lib/wording.ts`,
    balloon geometry from `src/lib/balloons.ts`, the "your usual" rule from `src/lib/domain/insights.ts`.
  - `shell/`: the review page around it (settings bar, device frame, panel); `about.ts` holds the panel text.
  - `proto.css`: the app's tokens with each proposed change marked `PROPOSED`. `shell.css`: the review page.
- `template.html`, `build.mjs`: build one self-contained page, `dist/index.html` (no external requests; the app's
  own fonts inlined).
- `review/`: the published comparison images (`shots/`), the current Add meal screenshot (`cur/`) and the recording
  (`vid/prototype-walkthrough.mp4`, 78 seconds). These show Bloat Buddy only.
- `scripts/`: checks, screenshots and the recording.
- Not stored here: the reference images (they belong to their makers). The review page copies them from the
  reference board; locally, thumbnails in the panel are blank without them.

## Make it again

From the repository root:

```bash
node docs/review/2026-11-30-prototype/build.mjs
```

To view it locally, wrap `dist/index.html` in a plain HTML document (the review page adds the `<!doctype>`, `<head>`
and `<body>` when it is published), put it in a folder with `review/shots`, `review/vid` and `review/cur` copied as
`shots/`, `vid/` and `cur/` (and, if available, the reference board's images as `ref/`), and serve that folder:

```bash
python3 -m http.server 3600
```

Checks and media (Chromium from Playwright):

```bash
node docs/review/2026-11-30-prototype/scripts/walk.cjs http://127.0.0.1:3600/
```

45 checks: saving, the three failure paths, the unsaved-input guard (swipe and Escape), locked while saving,
Balloons arrows, swipe, keys and list, History days and calendar, the week strip link, Reduce motion (no transitions,
sheet and cards in place at once), Hide charts, no sideways scrolling on any screen at both sizes, the empty and
not-enough-data states, and no page errors. Add `--record <dir>` to record the walkthrough.

```bash
node docs/review/2026-11-30-prototype/scripts/frames.cjs http://127.0.0.1:3600/ /tmp/shots
```

```bash
python3 docs/review/2026-11-30-prototype/scripts/compose.py <candidate screenshots dir> <current add-meal png> /tmp/shots <out dir>
```

`current-meal.cjs` photographs the current Add meal sheet from the candidate served locally on port 3100 with the
local database and test sign-in (one disposable synthetic account, never a participant).

## Results (30 Nov 2026)

- `walk.cjs`: 45 passed, 0 failed (quick run and recorded run).
- `pnpm typecheck`: passed. ESLint on the prototype: no errors, no warnings (one rule switched off for this folder
  in `eslint.config.mjs`: `@next/next/no-img-element`, because this page is not a Next.js page).
- Checked in desktop Chromium only. Not checked inside the claude.ai viewer itself, on a real phone, with a screen
  reader, or in Safari or Firefox.

## Limits

- The prototype's sheet uses Motion's drag, to show the proposed swipe behaviour (a swipe that would lose input springs
  back and asks). The app's sheet is Vaul; the behaviour would be added there after approval.
- Add meal is shown with the AI check off, as in the invited beta (one Save button, no photo or ingredient step).
- Log bloating, You, Your journey, Weekly report and other links show a short note: only the four screens are built.
- Dark and system themes come after the visual approval.
