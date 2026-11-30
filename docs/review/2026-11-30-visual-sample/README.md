# Visual sample after the design correction, 30 Nov 2026

The owner rejected the "Summary first" prototype (`../2026-11-30-prototype/`) because it still looked like the old
Bloat interface. They asked for a small sample built from the actual reference images: Today after Bevel's Journal,
Possible triggers with Balloons, and a working Add meal sheet. This folder holds that sample. It is **not** the app, not
approved, and not published. The tested candidate (`patterns-charts`), the backend, the shared preview, participant
accounts and bloat-tester are unchanged.

- **Private review page (runs the sample):** https://claude.ai/artifact/CifxJG2qM5qeDnAus7fwta
- **Status:** waiting for the owner's visual approval. History, the computer layout, dark mode and the other screens
  wait for that approval.

## What it covers

- **Today**, composed like Bevel's Journal: a white header band (title, date, a Patterns pill and a calendar button),
  a week strip between full-width hairlines with today in a raised capsule, then separate white rows on grey with
  coloured glyphs and small square buttons. A floating pill bar at the bottom.
- **Possible triggers** with the balloon card first: arrows, swipe, arrow keys, dots and "1 of 3"; the list of groups
  worth watching; the fold for groups without enough data; the waiting balloon two weeks in.
- **Add meal**, a shadcn Drawer (Vaul): day and time pills, one large field, recent dishes, answers as two-column
  tiles that fill in ink when chosen, and an ink Save. Four pretend server answers: saves; connection lost but saved;
  connection lost and not saved; fails. Unsaved typing is protected on swipe, Escape and a tap outside.
- **Settings in You** as switches on the review page: Hide charts and Reduce motion. Three made-up diaries: full,
  two weeks in, and a new account.
- The review page shows each screen beside its reference at the same size, the rejected prototype beside the sample
  with the same made-up data, six feedback and empty states, a 43-second recording, the code used, what changed and
  the proposed tokens.

## Reusable code actually used

Everything was found first and adapted. All of it is open source and already installed in the app. No code, logos,
artwork, product wording or branding from Bevel, Apple, Oura, Ultrahuman or stoic. is used; their layouts were rebuilt
with these parts.

| Piece | Source | Licence | Depends on | What changed |
|---|---|---|---|---|
| Drawer (Add meal) | shadcn/ui registry `@shadcn/drawer`, style radix-nova, shadcn CLI 4.23.1 | MIT | vaul 1.1.2, cn | Import paths only; the look is set by classes where it is used |
| Toggle Group, Toggle (answer tiles) | `@shadcn/toggle-group`, `@shadcn/toggle` | MIT | radix-ui 1.8.1, class-variance-authority | Import paths only |
| Tabs (Patterns' three screens) | `@shadcn/tabs` | MIT | radix-ui | Import paths only |
| Item, Separator (every row) | `@shadcn/item`, `@shadcn/separator` | MIT | radix-ui | Import paths only |
| Button | `@shadcn/button` | MIT | radix-ui, class-variance-authority | Import paths only |
| Card and list motion | Pattern from motion.dev's free "Shared layout animation" and "Exit animation" examples | Motion is MIT; the examples state no licence, so their code was not copied | motion 14.14.0 | Written here with the Motion API |
| Toasts | sonner 2.0.8 | MIT | none | Custom pill content |
| Icons | lucide-react 1.73.0 | ISC | none | Coloured by kind; Bloat's wave drawn here |
| Type | Inter variable with optical sizes, @fontsource-variable/inter 5.3.0 | OFL 1.1 | none | The optical-size file, bundled |
| Styling | Tailwind CSS 4.3.5 with @tailwindcss/postcss; tw-animate-css 1.4.0 | MIT | postcss | A separate theme in `src/app.css`; the app's `globals.css` is unchanged |
| Bloat's rules | `src/lib/balloons.ts`, `src/lib/wording.ts`, `src/lib/motion.ts`, `docs/data/`, the rejected prototype's made-up diary | this project | | Used unchanged |

The vendored shadcn files are in `src/ui/`, each with a header naming its source, date and licence.

## What changed from the rejected prototype

| Choice | Rejected prototype | This sample |
|---|---|---|
| Overall look | Old Bloat look, teal everywhere | Neutral: white, cool greys, near-black ink; colour kept for the person's data and category glyphs |
| Today | A stack of cards | Bevel's composition: white header band, hairline week strip, rows on grey |
| Rows | One card with divided rows | Separate white rows, 52 px, 15 px corners, soft shadow, coloured glyph, square button |
| Type | Plus Jakarta Sans titles, Inter text | Inter only, display cut for titles (27 px, weight 700) |
| Depth | No shadows | Soft shadows on rows, the balloon card, the capsule and the bar (proposed) |
| Main action and selection | Teal | Ink with white text |
| Navigation | Fixed bar with a teal centre button | Floating white pill with a raised add button |
| Possible triggers | Summary tiles above the card | The balloon card first |
| Add meal | Chips on white | Day and time pills, one large field, two-column answer tiles, ink Save |

Proposed tokens are in the table on the review page. **The Bloat Score colours keep their values and meaning; the
warning red keeps its meaning.** Shadows are a proposed change to the app's "no shadows" rule and need the owner's
approval.

## Folder

- `src/sample/`: the two screens and the sheet (`Today.tsx`, `Patterns.tsx`, `AddMeal.tsx`, `App.tsx`, `parts.tsx`).
- `src/ui/`: the vendored shadcn components.
- `src/review/`: the review page (settings bar, reference column, notes).
- `src/app.css`: the proposed theme. `src/review.css`: the review page only.
- `template.html`, `build.mjs`: build one self-contained page into `dist/index.html`.
- `scripts/walk.cjs`: 35 interaction checks; with `--record` it also records the video.
- `scripts/shots.cjs`: screenshots of the 390 x 844 screen at 2x. `scripts/compose.py`: side-by-side images.
- `review/shots/`: the sample's screens, rejected-versus-sample images and the six states.
  `review/vid/sample-motion.mp4`: the recording (the sample alone).
- **Not in the repository:** the reference crops and the reference-versus-sample images. They are third-party
  screenshots (via Mobbin) shown only on the private review page.

## Make it again

From the repository root:

```bash
node docs/review/2026-11-30-visual-sample/build.mjs
```

To see it with images, put `dist/index.html` in a folder with `review/shots` copied to `shots` and `review/vid` to
`vid`, and serve that folder (for example with `python3 -m http.server 3700`). The reference images will be missing.
Then:

```bash
node docs/review/2026-11-30-visual-sample/scripts/walk.cjs http://127.0.0.1:3700/
```

## Results (30 Nov 2026)

- Interaction checks: 35 of 35 pass (save, pending is not saved, lost connection and Check save status, failed save
  keeps the typing, the unsaved-typing check on swipe, Escape and outside tap, Close without saving, swipe to close an
  empty sheet, balloon arrows, swipe and keys, Hide charts, Reduce motion, two weeks in, new account, no page errors).
- Review page: no sideways scrolling at 1400, 1000, 390 and 320 px.
- `pnpm typecheck` and `pnpm lint`: clean.

## Limits

- Checked in desktop Chromium at phone size. Not checked inside the claude.ai viewer, on a real phone, with a screen
  reader, or in Safari or Firefox.
- Light mode only. Only Today, Possible triggers and Add meal are built; other links show a short note.
- Observation for later, not fixed: Vaul refuses a swipe to close when any scrolled container sits above the sheet,
  unless the sheet itself scrolls. The sample makes the sheet the scroller. The app's own `Sheet` in
  `src/components/ui.tsx` does not, so its swipe to close may not work on a scrolled page in Chrome (Android). Worth
  checking on a phone.
