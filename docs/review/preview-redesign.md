# Preview redesign review

Baseline `314f2526c3c975ec1424bd1a4b66d6a8a837f3b0` was shared by the publishing branch and the live Preview. The diverged public-launch branches predate the Preview’s latest features and contain separate launch decisions. This redesign builds on the published app.

## References and licensing

- Direct access to the Figma Community file was blocked with HTTP 403. The design uses Bloat Buddy’s own palette, layout and existing icon library. It imports no Community files or assets.
- The [GOV.UK button guidance](https://design-system.service.gov.uk/components/button/) informed the hierarchy and duplicate-submit protection. [GOV.UK Frontend](https://github.com/alphagov/govuk-frontend/blob/main/LICENSE.txt) is MIT. No GOV.UK code, marks or assets were copied.
- The repo already uses shadcn primitives and tokens. [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) is MIT. The app keeps the installed primitives and changes its own React and CSS.
- [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and the [ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed hit areas, scroll behavior, visible focus and keyboard dismissal.

## Audit and changes

A fictional Pro account visited 44 routes on the local production baseline. Its guarded Admin route returned the expected 404. Sign-in and setup returned the already signed-in user to Today. A fictional share token showed the expired-link screen. Reports, History, Patterns, Health, Periods and all You destinations rendered. Direct URLs for Learn, daily cards, experiments and meal recall preserve their feature or entitlement handling. The real typed AI provider and photo capture stay off on the hosted Preview.

| Area | Observed or inspected | Change |
|---|---|---|
| Today | Native touch and keyboard dates worked. The desktop strip had no mouse drag, and the Today pathname hid all Log entry points while browsing another day. | Add mouse dragging to date rails, preserve native touch and keyboard navigation, and show Log for today while browsing another date. Separate the static latest strength and recorded time from the daily summary. Show the timeline beside the rating and Log on wide screens. |
| Opening, controls and logging | Existing opening animation used several stages. Drawers shared their scroll area with swipe-to-close, and save guards depended on a render before a second submission. | Shorten opening and shared transitions, keep Reduce Motion, restrict mobile dismissal gesture to the handle, and guard simultaneous saves synchronously. Use shared button styles for text, icon and destructive actions. |
| History and Patterns | The day finder and report destinations worked. Pattern evidence could sit ahead of the result or fill the page. | Style dates as a diary list with a clear day finder. Put the comparison result before its chart and keep meal-timing sample counts and limitations in a disclosure. |
| You | Account, preference, plan, privacy and support routes already existed. Their overview listed them together. | Group diary preferences and account/support destinations separately and make Edit profile visible. Keep all existing fields and API behavior. |
| Performance | Today loaded the same diary range twice and waited for unrelated reads in sequence. | Reuse the same request-local diary results in Today and its insight bundle. Run independent reads in parallel. Abort superseded browser reads. No cross-user cache was added. |

## Local production timing

Measured `314f252` and `1d69607` against the same local Supabase stack and Preview feature settings, using equally populated fictional diaries. The benchmarks alternated builds in Chromium at each viewport, with seven measured trials per build after a warm-up. Median times are milliseconds. Log time runs from tapping Log to seeing the chooser. Save time runs from clicking Save meal to the successful POST response.

| Viewport | Today ready | Today state request | Log chooser | Meal save |
|---|---:|---:|---:|---:|
| Pixel 7 emulation | 823 → 686 | 423 → 310 | 222 → 242 | 134 → 133 |
| 1440 × 960 desktop | 746 → 669 | 357 → 298 | 305 → 336 | 121 → 121 |

The measurements use local networking and Chromium emulation for mobile. They do not measure hosted or real-device latency.
