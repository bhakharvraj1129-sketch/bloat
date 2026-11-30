# Bloat Buddy complete prototype (30 Nov 2026)

A connected, clickable prototype of every agreed screen, built for the owner's visual approval before the look is
integrated into the tested app. It is **not** the app and not published to the shared preview.

- Private review page: https://claude.ai/artifact/7irPi2Z796VmTpFPWmqqSP (DECISIONS.md D43).
- Scope matrix: `../SCOPE.md`. References: `../REFERENCES.md`.

## What it covers

One made-up account (Alex, India) with the same 40-day diary used in every earlier comparison, today Monday
30 November at 2:35 pm. Review controls switch: the account (Alex, two weeks in, a new invitation), the release
(what this beta has switched on, or the later release with AI, experiments, Learn and cards), today's bloating
state (nothing logged, no bloating so far, ongoing, strength changed, ended, review due), the first save's outcome
(works, fails, connection lost after or before saving), the AI result (suggestions, two dishes, fails, times out,
paused, spending limit), the camera (allowed, denied), theme, phone or computer, Reduce motion and Hide charts.
Simulated services are labelled; emails appear in a simulated mailbox; nothing is sent anywhere.

Screens: start page, help, how it works, privacy and terms placeholders, not available; sign in, invitation, check
your email, expired links, forgot and reset password, password changed, expired session, signed out; setup (9
steps, resumable); Today with profile; Log bloating, change strength or end, still happening, add meal (by hand,
typed with AI, photo with dish check), edit and delete a meal, habit, bowel movement, exercise; review yesterday;
History (chart, calendar, list) and day detail; Possible triggers with Balloons, Your journey, Weekly report;
doctor report with preview, download, share link and revoke; export; experiments with the swap safety check;
Learn, articles and today's card; You, appearance, logging, privacy and consents, account, health background,
delete account.

## Build and check

From the repository root:

```bash
node docs/review/2026-11-30-complete/proto/build.mjs
```

Serve a folder holding `dist/index.html` (and the `shots/` and `vid/` files for the review sections), then:

```bash
node docs/review/2026-11-30-complete/proto/scripts/walk.cjs http://127.0.0.1:3800/
```

`scripts/shots.cjs` takes screenshots (`--desktop`, `--dark`); `scripts/compose.py` makes the side-by-side images;
`scripts/current-app.cjs` captures the current app with the same diary on the local stack (one disposable
synthetic account; local only). Third-party reference images are not in the repository.

## Results (30 Nov 2026)

48 of 48 prototype interaction checks pass; typecheck and lint clean. Prototype checks only: they are not app tests.
