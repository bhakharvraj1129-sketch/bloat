# Chart previews (synthetic data only)

Local previews of the chart system proposed on 29 Nov 2026 for History, Your journey, a day and the weekly
report. Every number comes from `fixtures.ts`, which is made up: no real person's records, no accounts, no keys.
This branch (`chart-previews`) is never published: the Preview workflow only runs for
`claude/bloat-software-build-uxzoru`, and Vercel's Git deploys are off (`vercel.json`).

The owner approved these designs on 29 Nov 2026; they are being built into the app on `patterns-charts`.
This branch keeps the previews as they were reviewed.

## See them

```bash
pnpm install
pnpm exec next build
pnpm exec next start -p 3300
```

Then open, for example:

- http://127.0.0.1:3300/chart-lab?s=history
- http://127.0.0.1:3300/chart-lab?s=journey&t=dark
- http://127.0.0.1:3300/chart-lab?s=day
- http://127.0.0.1:3300/chart-lab?s=report

`s` picks the screen (history, journey, day, report) and `t=dark` the dark theme. The page needs no sign-in
and no Supabase; it only renders the components with the fixtures.

## Screenshots and checks

```bash
node src/chart-lab/shots.cjs /tmp/shots history:390:light,history:390:dark,journey:320:light,report:390:zoom,day:1280:light
```

Each item is `screen:width:mode`, where mode is `light`, `dark` or `zoom` (200% text: half the width).
It saves full-page screenshots, reports sideways scrolling and page errors, and on History at 390 px checks
that the chosen day shows without hovering, that "Previous day" moves it, and that the switch shows the
calendar.
