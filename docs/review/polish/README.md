# D43 staging polish

This pass starts with repository revision `78ca916`, the D43 prototype, Master Plan v4.5, and the previously verified protected staging build. The plan still governs scoring, eligible logging dates, free and Pro access, and account data. See the [D43 completion matrix](../2026-11-30-complete/SCOPE.md), [public launch report](../../public-launch-readiness.md), and [release test notes](../../../TEST_RESULTS.md).

## Historical protected staging review

The protected review build served `81dffcbe4f5959496940546ab050c326849bf9c2` from Vercel deployment `dpl_7Cmy7E9oWmQ48TiyLLEp5axV3GaD`. [Staging inventory and retirement](../../ops/staging-retirement.md)

The build run passed typecheck, lint, the production build, and all repository test gates. Its initial hosted attempt exited without naming a failed check. The first smoke-only retry received a non-JSON response. A follow-up made failures explicit and retried the private API response before failing. The next smoke-only run passed on the original deployment and SHA, including Vercel Authentication, email-code form rendering, and signed-out API denial. Independent requests agreed with the run. [Build run](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46774400822) · [Passing hosted smoke](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46779894364)

## Interaction references

- Apple keeps primary destinations labeled and stable. Motion should clarify a change or make feedback easier to follow. Today keeps its D43 tab bar and dates. Its status and Patterns selection honor Reduce Motion. [Apple tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [Apple motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- WCAG calls for keyboard operation, visible focus, and alternatives to dragging. The date strip uses 44 CSS-pixel controls, native horizontal movement, tap targets, previous and next buttons, and a keyboard path. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Day One pairs calendar marks with entries for the chosen date. Apple Journal uses a calendar to retrieve entries for a specific day. Bearable separates quick symptom logging from reports. Bloat Buddy uses those interaction ideas with its own colors, date marks, labels, and content. [Day One calendar](https://dayoneapp.com/features/calendar-view/) · [Apple Journal](https://support.apple.com/guide/iphone/iph6257be047/ios) · [Bearable](https://bearable.app/)
- You uses the D43 profile card and section names to put identity, preferences, and privacy first. Exports and account deletion share a section. The profile shows the signed-in account email and uses the optional name for the greeting.

## Defects reproduced and fixed

| Screen | How to reproduce before the fix | Result of the change |
|---|---|---|
| Today date strip | Open Today on a phone-sized viewport. Drag the dates. The fixed grid has no scrolling area or date controls. Tap yesterday. The app leaves Today. | Native horizontal scrolling, direct taps, previous and next controls, arrow-key focus and Enter, and Back to Today. The date stays in the address and browser history. |
| Selected day | Tap two past dates quickly while the older request is delayed. A date change needs its own loading and empty state. The first inline candidate also loaded the date module before requesting data. | Each date owns its loading state. Older responses cannot replace the current date. The date request and editor code now load in parallel. The day API reads a bounded window for bowel and exercise data. |
| Today empty states | Open a Pro account without entries. The Bloating chip, the body text, and the empty timeline repeat the same status. | A single short empty message remains. The timeline appears when there are entries. |
| You profile | Open You. The plan details come before the profile. Force a preferred-name save to fail. Feedback appears away from the field. Clearing the name requires deleting the text. | Profile, Preferences, and Privacy & data are directly reachable. The name form keeps the draft, handles retry in place, and offers Clear name. |
| Motion | Change Today’s status or switch Patterns with Reduce Motion enabled. These transitions used fixed durations. | Reduced motion also applies to status changes and Patterns selection. |

## Before and after

Production-mode Chromium captures with the same fictional account and fixed time. [Today before](today-before.png) · [Today after](today-after.png) · [You before](me-before.png) · [You after](me-after.png)

The five-run Pixel 7 Chromium benchmark used the same 120 ms synthetic API delay on both builds. The date comparison measures the time from selecting an older date to seeing its diary state. The old build opened Day detail. The new build shows that detail inside Today.

| Action | Before median, ms | After median, ms | Repeat after median, ms |
|---|---:|---:|---:|
| Today | 621 | 420 | 402 |
| Select older date | 491 | 213 | 207 |
| Open Log | 113 | 108 | 113 |
| Save a manual meal | 230 | 228 | 218 |
| History | 224 | 476 | 215 |
| Patterns | 221 | 247 | 214 |

The first inline version took 812 ms to switch dates. The trace and source showed that the Day-detail JavaScript loaded before its API request. Parallel loading removed that dependency. History and Patterns varied between samples and showed no consistent speed change. These measurements describe Chromium with fixture responses.

## Verification scope

- Chromium fixture checks passed at 320, 390, and 1280 CSS pixels, in light and dark themes and with both motion settings. They covered keyboard navigation, horizontal wheel and emulated touch input, 200% text sizing, month-boundary selection, stale responses, and a failed name save followed by a retry.
- WebKit with iPhone 13 emulation passed date taps, selected-date visibility, both themes and motion modes, and a failed name save followed by a retry. Separate Chromium fixtures with a UTC browser verified account-local dates and greetings for New York, Kolkata, and Auckland at the same instant, plus past-date deep links and browser Back.
- The photo picker and capture input passed Chromium and WebKit emulation at 320 and 390 CSS pixels. The check exercised choosing a file, capture, retake, removal, invalid-file rejection, upload failure, manual food-group save, and an activity edit.
- Two disposable accounts against the separate hosted Supabase staging database passed the profile and preference reads and writes, sign-in and session renewal, account isolation, report and export isolation, photo access and deletion, and revocation of report shares on account deletion. The app server in this integration check ran locally in production mode.
- The hosted smoke checked account-free requests on Vercel. The browser runner reached Vercel sign-in when it tried deployment-scoped test access, so signed-in Vercel journeys remain open. The temporary share was revoked and this attempt created no accounts.
- Physical iOS Safari and Android Chrome camera and gesture checks, a screen-reader pass, and email-code delivery require separate verification. Protected staging keeps the AI provider off, which also hides Pro photo checks. The photo interaction checks use synthetic files and fixture responses.

See the separate [hosted inventory](hosted-inventory.md) for alias targets, rollback references, and the results for bloat-zlrr.
