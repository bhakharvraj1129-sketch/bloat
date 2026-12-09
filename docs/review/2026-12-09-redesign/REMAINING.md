# What remains after the full redesign (9 Dec 2026)

A short report for the owner. It covers what is live now, what needs your answer, the design work still to do, and
the product and launch work. Status words: **Done**, **Awaiting you** (only you can decide or supply it), **Not
started**, **Deferred** (on purpose, until later).

Sources: `REVIEW.md` in this folder, `DECISIONS.md` ("Open decisions"), `PROGRESS.md` ("What remains") and
`docs/beta/owner-setup-2026-11-30.md`.

## Summary

- **Live:** the full redesign is on the test preview, https://bloat-preview.vercel.app.
  - Commit `4bc29c7`, published by [Preview run 71](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48251090035)
    on 9 Dec 2026 as deployment `dpl_CqwhawehhVUBmaJpePsJidKWSu59`.
  - If anything is wrong, the previous build can be restored: `dpl_D2hwnxojijjp2QfdzuyeproEsyHg` (`ce9dca4`).
  - The three main addresses still show the older build `83fe4da`, as you decided on 24 Nov.
- **Checks:** every check passed before publishing.
  - In the workflow: 140 rule tests, 192 API tests (10 skipped), 373 browser tests (12 skipped), and 10 + 62 checks
    with the beta settings. "Skipped" means the test needs the beta settings; each one ran and passed on the second
    server, where no skip is allowed.
  - On the live preview: 6 of 6 hosted checks passed, both before and after the switch.
- **Your answers needed now:** 3 questions from this pass (section 1).
- **Design work left:** 6 items (section 2). The biggest is a sidebar layout for computers.
- **Product and launch work left:** email, AI, backups, legal text, company details, payments, and tests on real
  phones (section 3). None of it changed in this pass.
- **Recommended next steps:** section 4.

## 1. Questions from this pass

| # | Question | What the app does now | Status |
|---|---|---|---|
| 1 | **Charts on Free, and "Hide charts".** Your change of 4 Dec (`78964d9`) shows charts on Free and ignores a saved "Hide charts". The project rules (CLAUDE.md, DECISIONS.md choice 36) still say charts are Pro only and "Hide charts" hides them all. Which is right? | Follows your 4 Dec change | Awaiting you |
| 2 | **A sidebar on computers.** The approved design (D43) has a sidebar on wide screens. Should it be built next? | Computers use the same floating bottom bar as phones | Awaiting you |
| 3 | **Three settings forms keep the older Save button:** preferred name, health details and setup's last step. Should they move to the new button? Health details saves in three steps, so the new button would need a change to say "Saved" only after the last step. | Older button. It has the same Saving, Retry and "Check save status" states | Awaiting you |

## 2. Remaining design work

| Item | Where | Why it matters | Size | Status |
|---|---|---|---|---|
| Sidebar layout for computers | Every signed-in screen, wide screens | Matches the approved design; uses the space on a computer | Medium | Awaiting you (question 2) |
| Patterns switch placement on computers | Patterns | On a computer, the Patterns / Your journey / Reports switch sits above the title (as before this pass) | Small | Not started |
| Food comparison starts on Alcohol | Patterns, food comparison | With AI off, food groups come only from entries made by hand, so a new diary can open on "Not enough records yet". Correct, but starting on a group with records would be friendlier | Small | Not started |
| Focus ring on two date fields | Doctor report | Keyboard focus on the calendar button shows the browser's thin black ring, not the app's green one. It is visible, but it does not match | Small | Not started |
| Older Save button on three forms | Preferred name, health details, setup | See question 3 | Small | Awaiting you (question 3) |
| Bottom bar on real phones | Every signed-in screen | Checked only on emulated screens (a computer imitating a phone). A real phone's home bar and browser toolbar may sit differently | Needs a phone | Not started |

## 3. Product and launch work

### 3a. Needed before the features named can be switched on

| # | What | Now | Status |
|---|---|---|---|
| D44 | Preferred name on the hosted database (one optional column) | Works on the local database only; the preview greets people with "Hey there" | Awaiting your approval |
| D45 | An email sender for invitations, email checks and password reset. SMTP is the standard way one service hands email to another | Built and tested with a local mail catcher only; switched off. You create accounts by hand | Awaiting your choice of sending service and from-address |
| D46 | An AI key and a monthly spending limit (typed meal check and photo check) | AI is off; food groups are entered by hand and still feed Possible triggers | Awaiting your key (added by you in Vercel, never in chat) and limit |
| — | AI accuracy test | 0 of 300 reference dishes and 0 of 100 reference photos measured (needs D46 first) | Not started |
| D3 | When to alert about AI failures | Failures are counted, no alert | Awaiting you (only matters once AI is on) |

### 3b. Before anyone enters real health data

| # | What | Now | Status |
|---|---|---|---|
| D27 | Backups for testers' data | `bloat-test` is on Supabase's free plan: no automatic backups, and it pauses after about a week without use. Recommended: Supabase Pro (US$25 a month, daily backups for 7 days, no pausing), or weekly manual backups (`docs/beta/owner-checklist.md`) | Awaiting you |
| D28 | Error alerts | Errors only in Vercel's logs; nothing is emailed. Recommended: check weekly now, connect an alert service before a larger launch | Awaiting you |
| D29 | Leaked-password protection (Supabase refuses passwords known from data leaks) | Off; Supabase lists it as a warning | Awaiting you |
| D11 | Company name and a monitored support address | Left out of About and Contact | Awaiting you |
| D12 | Legal text: Terms and Privacy from a template service | Honest placeholder pages saying this is a preview | Awaiting you |
| — | A real backup restore on `bloat-test` | Restore steps checked locally only | Not started |

### 3c. Decisions about features testers can already use

Each has a recommended default in `DECISIONS.md`. The app works as described until you decide.

| # | What | Who sees it now | Status |
|---|---|---|---|
| D1 | How often "Is it still happening?" asks again | Every signed-in tester | Awaiting you |
| D2 | Countries not yet reviewed, and two "paused" sentences | Every signed-in tester | Awaiting you |
| D18 | Account deletion during a storage outage (a background job later, for the live project) | Every signed-in tester | Awaiting you |
| D23 | A time choice on Add activity | Every signed-in tester | Awaiting you |
| D24 | Editing more than times (strength readings, symptoms, meal portions and more) | Every signed-in tester | Awaiting you |
| D8 | An "English only" note on the help page | Everyone, public pages | Awaiting you |
| D4 | Seven card wording corrections | Pro testers (daily cards are off on the preview) | Awaiting you |
| D7 | Someone to open each card's source link once | Pro testers | Awaiting you |
| D9 | Removing kept meal photos with the meal, or when the switch goes off | Pro testers | Awaiting you |
| D13 | "Worth watching" when bloating is lower with an item | Pro testers | Awaiting you |
| D14 | One conflicting day pauses all comparisons | Pro testers | Awaiting you |
| D15 | A medicine "sensitivity view" line | Pro testers | Awaiting you |
| D16 | Learn articles: sources and approved wording (outlines only until then; Learn is off on the preview) | Pro testers | Awaiting you |

### 3d. Business, payments and the live launch

| # | What | Now | Status |
|---|---|---|---|
| D19 | Business entity and payment provider (Razorpay is set up for later, test mode only) | Payments off; pretend billing on the preview | Deferred |
| — | The live project `bloat-live` (separate from the test database) | Does not exist yet | Not started |
| — | Email-code sign-in with a real sender (password sign-in is for testing only) | Needs D45 | Not started |
| — | Google sign-in | Off in Supabase, button hidden | Deferred |
| — | Founder tools on a hosted site: a staff address and an authenticator app | Off on the preview by design | Not started |
| D10 | Make a founder change and its audit record one step (one small database change) | Founder tools are off | Awaiting you, before founder tools go on |
| — | Founder alert emails (Resend) and error monitoring (Sentry) | Not connected | Not started |
| D5, D6, D17 | Kiwifruit experiment, two cards without a source, custom habits | Paused, unpublished or not built | Deferred |

### 3e. Tests not yet done

| What | Why not yet | Status |
|---|---|---|
| Real phones: iPhone with Safari, Android with Chrome (`docs/beta/real-phone-checklist.md`) | Only emulated phones are available here | Not started |
| Screen readers: VoiceOver, TalkBack, NVDA | Needs real devices | Not started |
| The installed app (added to a phone's home screen) | Needs a real phone | Not started |
| Signed-in screens of the redesign on the live preview | Needs a hosted test account, which needs your separate approval. Checked locally and in the workflow instead | Awaiting you |
| A tester's first sign-in from a real invitation email | Needs D45 | Not started |
| Real AI checks | Needs D46 | Not started |

## 4. Recommended order

1. Answer the three questions in section 1. Question 1 matters most, because the rules and the app now disagree.
2. Go through the main journeys on your own phone with `docs/beta/real-phone-checklist.md`, on
   https://bloat-preview.vercel.app. This is the biggest gap in testing.
3. Before anyone enters real health data: D27 (backups) and D29 (leaked-password protection), then D11 and D12
   (company details, Terms and Privacy).
4. When you want to invite people without creating accounts by hand: D45 (email sender).
5. When you want the meal checks: D46 (AI key and limit), then the accuracy test.
6. Design work next: the computer sidebar (if you say yes), then the small items in section 2.
7. Later: D19 (business and payments) and the live project.

Nothing in this list changes the preview by itself. Each step needs your yes, and publishing still goes only through
the Preview workflow.
