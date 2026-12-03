# Diary redesign review

The publishing branch and live version matched `8d38f1f539b28ffb8e5fa7ef0c04ad864af748b3` before this redesign. Chart-review and public-launch branches were inspected and their divergent work was left in place. Publication uses the existing gated Preview workflow and test database.

## References

- Figma's [UI kit catalog](https://help.figma.com/hc/en-us/articles/24037724065943-Start-designing-with-UI-kits) identifies Material 3 by Google, Simple Design System by Figma, and the iOS and iPadOS kit by Apple. Community file access was blocked. Figma's public [Simple Design System source](https://github.com/figma/sds) shows how to separate tokens from component styles.
- Google's [Material 3 navigation bar](https://m3.material.io/components/navigation-bar/guidelines) and [bottom sheets](https://m3.material.io/components/bottom-sheets/guidelines), and Apple's [tab bar](https://developer.apple.com/design/human-interface-guidelines/tab-bars) and [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) informed persistent destinations, selection markers, dismissal and sticky form actions. The calendar, date rail, empty states and buttons are Bloat Buddy components. No kit assets, design files or code were imported.
- The repo already uses [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md), [Recharts](https://github.com/recharts/recharts/blob/main/LICENSE) and [Motion](https://github.com/motiondivision/motion/blob/main/LICENSE.md), each MIT-licensed. [Chart examples](https://ui.shadcn.com/docs/components/radix/chart) and [Recharts accessibility](https://github.com/recharts/recharts/wiki/Recharts-and-accessibility) informed axes and selectable points. [W3C complex image guidance](https://www.w3.org/WAI/tutorials/images/complex/) informed summaries, tables and comparison lists. [Motion accessibility](https://motion.dev/docs/react-accessibility) informed reduced motion and still marks.

## Control inventory

The accompanying JSON audit lists names, control kinds, link targets and disabled states by signed-in and signed-out route and Log sheet. It uses fictional accounts and records. Regression journeys verify interactions that a control inventory alone cannot verify.

| Area | Controls and behavior | Redesign and gates |
|---|---|---|
| Opening, sign-in and setup | Start, country, medical information, sign-in, password visibility, invitation and expired links, setup Back/Continue and consent | One form per screen with invite-only password sign-in and existing session redirects. Live email, public signup and test login gates stay in place. |
| Today | Date rail, previous/next, return to Today, latest rating, Log and edit diary | Put the static rating and Log in one panel. Day entries follow in divided rows. The Log chooser states that new entries default to today while browsing earlier dates. |
| Logging | Bloating, typed or manual meals, saved recipes, activities, exercise, bowel movements and optional periods. Save, close, recovery and retry. | Shared sheet header and action area. Keep existing time precision, dirty confirmation and retry protections. Real AI stays off. Photo shows a status label. |
| History | Chart, calendar or list, range and date picker, selected day and diary detail with Edit | Place the diary workspace before statistics. Use unconnected dated dots on the existing scale. Return from the diary to the month and date selected in History. |
| Patterns | Result deck, table, view evidence, meal timing filters and contributing days | Lead with an observation and show both comparison groups. Keep original balloon detail, counts, limitations and current engine thresholds. Empty states explain what records would help. |
| Periods and actions | Calendar, start and end dates, observations, historical corrections, compare windows, edit and delete actions or follow-ups | Separate date selection from records. Show comparison coverage and outcome counts. Keep uncertainty, pending follow-ups, privacy and existing thresholds. |
| You and Profile | Edit name and supported region, sign out, open preferences, tracking, plan, privacy and help | Group personal information, account access and sign-in actions. Keep API rules and saved values. |
| Reports and privacy | Choose reports, edit included fields and dates, share, revoke, export and delete with confirmation | Keep routes, permission checks and confirmation behavior. |
| Gated screens | Learn, daily cards, experiments, capture, AI and Admin | Keep feature and account restrictions. Non-admin access receives a 404. A fictional share token opens the expired-link screen. |
