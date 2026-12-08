# Today pass: visual review (8 Dec 2026)

Local only. Nothing here is published; publishing waits for separate approval.

- **Branch:** `claude/bloat-today-pass`.
- **Starting point:** `ce9dca4`, the head of the tested publishing branch `claude/bloat-software-build-uxzoru`.
- **Code commits:** `42330f5` (the card) and `75e5f91` (two small fixes, below). The final code is `75e5f91`; the notes commits after it change no code.

## What was done, in order

### 1. Redesign brought onto the tested baseline (`9568cc4`)

`claude/bloat-21st-redesign` was merged onto `ce9dca4`:

- **Save feedback.** The Save button (adapted from 21st.dev) and its quiet save status, on Log bloating, Bloating ongoing and Add meal.
- **History controls.** The baseline's History stays as it is. History had been rebuilt on the publishing branch, so the redesign's History card and segmented control were left out. This keeps the working History controls.
- **Balloons.** Untouched.
- **Quarterly snapshot test (Q53/Q177).** The fix in `tests/api/slice-bd-pro.test.ts` is identical to `ce9dca4`.

### 2. One Today card (`42330f5`, then `75e5f91`)

The first screen on a phone answers three questions, in this order:

| Question | Where it is | What it shows |
|---|---|---|
| What is happening now? | Top of the card | During an episode: **Strength now** as a large number (7 / 10), with "Started 13:40" and "Last reading 14:20" beside it. After an episode: "Ended at 15:10". On an empty day: "No bloating entry yet." |
| What has changed today? | Centre of the card | The day ribbon ("Today so far"). Underneath, in words: "2 meals, 1 activity, Strength 5 → 7", and "Show as a table". |
| What can I do next? | Bottom of the card | During an episode: **Change strength** and **It's gone**. After one: I feel bloated again and Add meal. On an empty day, the actions come first, before the day: Log bloating, Add meal, Add activity, No bloating so far. |

Supporting line, small and muted: "Highest today **7**" and "Bloat Score: set tomorrow". So when the day's highest equals the current strength, it does not get the same weight. Today's entries follow the card.

`75e5f91` fixed two things seen on a computer screen and in the video:

- With only one reading, the card said "Started 13:40" and "Last reading 13:40". "Last reading" now shows only when its time differs from the start.
- On a wide screen, Change strength and It's gone no longer stretch across half the card each.

## Screens

All screens use the same synthetic diary ("Alex", India, the same data as earlier reviews). They were made through the real API on the local stack with a fixed clock, at 390 × 844 in light mode.

- `compare-today.png`: the same diary at 2:35 pm (bloating ongoing), before and after, side by side.
- `compare-states.png`: the first screen in three states (ongoing, ended, empty day), before and after.
- `compare-states-end.png`: the same three states scrolled to the end, which shows what the bottom bar leaves in view.
- `after-checks.png`: the after build at 200% text (first screen and the whole card), and in dark mode.
- `after/ongoing-desktop.png`: a computer screen (1280 × 800), checked for layout only.
- `before/` and `after/`: the single screenshots. `facts.json` holds the figures the server returned for each shot (for example ongoing: current 7, highest 7, 4 entries).
- `video/today-change-strength.mp4` (15 s):
  1. Open the sheet from the card's Change strength.
  2. Choose 7 and save.
  3. The sheet closes, then the number and the ribbon change once the server has confirmed (5 → 7).
  4. The same again with the phone's reduce motion setting on (7 → 4): no fades and no drawing; everything appears at once.

## Actions checked against the real local API and Supabase

New file: `tests/e2e/today-pass.spec.ts`. It has 9 checks.

How the failures were tested: failures and lost replies are simulated in the browser (Playwright routes), so they never touch the server's data. Everything else is real: the API's reply, the database row, and a page refresh.

| Action from the card | API | Database after | After a refresh | When the save goes wrong |
|---|---|---|---|---|
| Change strength (opens straight on the scale) | `POST /v1/episodes/{id}/samples` returns 201 | Readings "5,8" | 8 / 10 and "Strength 5 → 8" | **Server error (simulated):** "Couldn’t save. Try again." appears and the chosen 6 stays selected. Nothing is stored, and the card still shows 4. Retry saves once ("4,6"). **Lost reply (simulated):** Check save status finds the reading, with no second copy ("3,7"). |
| It's gone | `POST /v1/episodes/{id}/end` returns 2xx | Episode has an end time | Ended at …, Highest today 6 | (as before; covered by the existing tests) |
| No bloating so far (empty day) | `POST /v1/days/{date}/no-bloating-so-far` returns 2xx | One `day_marks` row | 0 / 10, and I feel bloated is offered | **Server error (simulated):** the card explains, nothing is marked, and a second tap saves. |
| Log bloating tile | Opens Log bloating | n/a | n/a | Closing it returns focus to the tile |

After a confirmed strength save:

- The toast says "Strength saved." (new sentence).
- The ribbon's words for screen readers gain ", then 8 at …".
- Focus returns to Change strength.

## Room and wrapping

Checked by the tests:

- **Bottom bar.** Every control on Today can be brought fully above the bottom bar, during an episode and on an empty day.
- **First screen order.** On the first screen, the number sits above the ribbon, the ribbon above the actions, and the actions above the bar.
- **200% text on a 320 px screen.** No sideways scrolling, nothing in the card is cut off, and every control can be reached.
- **Reduce motion.** No animation runs on the card.

Two real problems were found this way and fixed:

1. **Controls could stop under the bar.** When the page scrolled a control into view (moving down with a keyboard, for example), it could stop under the fixed bottom bar. The page now keeps that space clear (`scroll-padding-bottom`, the same 5.5rem as the page's bottom padding).
2. **The date covered "Previous day".** At 200% text, the week strip's Previous day arrow was partly covered by the date. Its column was a fixed 44 px; it now grows with the text.

## Seen but not changed (outside this pass)

- **Tab bar labels at 200% text.** On a 390 px screen the bottom tab bar's labels break inside the word ("Tod/ay", "Hist/ory"). They are still reachable and readable, but it is not natural wrapping. This is the shell, so it was left for a separate change.
- **Close marks on the ribbon.** A meal and an activity logged two minutes apart (13:10 and 13:12) draw on top of each other. The words and the table list both.
- **Empty day key.** On an empty day the ribbon's key says "0 meals, 0 activities". This is true, but adds little.
- **"Day details" fold.** It now appears only for Pro and for "keep an eye" mode. What Free saw there (highest strength, the Bloat Score note, the ribbon) is now in the card.
- **Start and reading times at 200% text.** When the times drop below the large number, "Started 13:40" stays right-aligned while "Last reading 14:20" fills the line, so the two lines do not start at the same place. Readable, but untidy. A one-line style change would fix it; it was left so the tested build stays as tested.

## How to repeat

```bash
node docs/review/2026-12-08-today/today-states.cjs http://127.0.0.1:3100 docs/review/2026-12-08-today/after
```

Set `LARGE_TEXT=1` and `DARK=1` on that command for the extra shots.

```bash
node docs/review/2026-12-08-today/today-video.cjs http://127.0.0.1:3100 docs/review/2026-12-08-today/video
```

```bash
python3 docs/review/2026-12-08-today/compose.py
```

The before shots came from the same capture script run against a build of `ce9dca4`.

## Test results on `75e5f91`

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings |
| Rule tests | 140 passed |
| API tests | 192 passed, 10 skipped |
| Phone browser tests | 371 passed, 1 failed, 12 skipped |
| Today pass checks (in the phone browser tests) | 9 of 9 passed |
| Beta-settings gate | API 10 passed; browser 62 passed |
| Password reset | 1 passed |

The failed browser test was "Tracking setup and Preferences show saved choices after refresh": its page reload was cut off right after a save in You. It then passed 5 times out of 5 on its own. No file for You or Preferences changed in this pass. The details and the skipped tests are listed in `TEST_RESULTS.md`.

