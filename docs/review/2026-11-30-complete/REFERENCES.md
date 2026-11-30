# References for the complete prototype (30 Nov 2026)

Screens and pages actually opened in this round, or reused from the earlier board (`../2026-11-29-references/README.md`).
Third-party screenshots appear only on the private review page, never in the repository. Nothing was bought.

| Area | Source (what was opened) | Adopted | Not adopted |
|---|---|---|---|
| Today | Bevel Journal (Mobbin public screen, reused `m-bevel-cal.jpg`) | Header with date and week strip; separate rows with coloured category glyphs; small square actions | Calories, rings, Bevel's own wording |
| Today | Oura Today (App Store screen, reused `oura-home.jpg`); support article "How to Use the Oura App" (text opened 30 Nov; its images are on a blocked host) | One contextual summary first, then details; a calm time-of-day header; "not enough data" wording for early days; the shortcut row idea (the Log tiles) | Readiness scores, photography, the ring |
| History, reports | Apple Health Summary, Heart, Sleep, bar chart (reused); apple.com/in/health (opened 30 Nov) | Period control (W, M, All), the selected value above the chart, white cards on grey, detail panel beside the chart on a computer | Apple's colours per category, their trends wording |
| Logging | Ultrahuman food flow, stoic. answer tiles (Mobbin public flows, reused) | Day and time pills, one large field, recent dishes as tiles, two-column answer tiles, filled when chosen | Calories, food scores, mood words |
| AI meal review | Cronometer "Mobile – Photo-Logging" (support article and its 17 screenshots, opened 30 Nov) | Capture or upload → "Matching foods…" with no percentage → matched list → a separate "Did you also have…?" list for foods usually in the dish but not seen → swap, delete, add → explicit save; retake or upload from the same header | Serving sizes, energy summary, macros, recipes |
| AI and manual | Lifesum "AI Tracking – How does it work?" (help article, text only: it has no flow screenshots) | Switching between AI and manual entry at any time; AI can be turned off; editing a saved meal reopens the same tools | Chat interface, voice, barcode, calories, Premium wording |
| Sign-in | shadcn/ui blocks login-01 to login-05 (ui.shadcn.com/blocks/login opened 30 Nov; login-02 code fetched with the shadcn CLI) | One card, email then password with "Forgot password?" beside its label, one main button, a two-column layout with a side panel on computers | Social buttons (no approved decision), "Sign up" links (invite-only) |
| Sign-in | Supabase "Password-based Auth" docs (opened 30 Nov) | PKCE reset flow: `resetPasswordForEmail` → email link with `token_hash` → `/auth/confirm` → `updateUser`; never revealing whether an address has an account | Implicit flow |
| Sign-in | Mobbin and Refero sign-in flows | Not used: both show these flows only to signed-in members, and their public search returned unrelated screens (recorded honestly; no account was created or bought) | |
| Setup, settings | stoic. focused question flow and Clearful settings (reused) | One focused question per step with a progress bar; grouped settings with plain section labels | Mood check-ins, journalling prompts |
| Learn | Headspace "content" library (opened 30 Nov; its images did not load for automated browsers) | Category bands and filters, cards with a coloured top, a calm reading page | Their content, illustrations and claims |
| Computer | Apple Health on iPad, Clearful, Sunsama (reused) | Sidebar navigation, a reading column, a detail panel to the right, side sheets instead of bottom sheets | |
| Motion | motion.dev examples (shared layout, exit animation, tabs) and the accessibility page (opened 30 Nov) | A sliding segment for tabs and periods, slide-and-fade for the balloon deck, list rows that arrive with layout animation, `MotionConfig` driven by the app's own reduce setting | Springs with overshoot, anything over 400 ms |

## Code used in the prototype (all already installed in the app)

| Piece | Source | Licence |
|---|---|---|
| Drawer, Toggle, Toggle Group, Tabs, Item, Button, Separator | shadcn/ui registry, style radix-nova (vendored in the earlier sample, import paths only changed) | MIT |
| Field, Input, Label, Switch, Avatar | shadcn/ui registry, fetched 30 Nov with the shadcn CLI | MIT |
| Sheets | vaul 1.1.2 | MIT |
| Charts | recharts 3.11 (bars, line with gaps, doughnut); SVG for the day ribbon, calendar and Balloons | MIT |
| Motion | motion 14.14 | MIT |
| Toasts | sonner 2.0.8 | MIT |
| Icons | lucide-react 1.73 | ISC |
| Type | Inter (optical sizes) and Plus Jakarta Sans, bundled | OFL 1.1 |
| Rules and wording | `src/lib/registry.ts`, `src/lib/wording.ts`, `src/lib/balloons.ts`, `src/lib/domain/experiments.ts`, `src/lib/domain/report-privacy.ts`, `content/` | this project |
