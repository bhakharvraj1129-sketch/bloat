# Reference board, 29 Nov 2026

The owner did not approve the integrated candidate's appearance (its functions and fixes stay). They asked for
reference-led design: study real apps first, show a board of references and one recommended direction, and
build nothing new until they approve it.

- **The board (private page, with images and motion recordings):** https://claude.ai/artifact/HujPPzUgKfpfM4Vu3fqjh7
- **Status:** waiting for the owner's approval (DECISIONS.md, open decision D42). No screen has been designed or
  built from it. The candidate stays on `patterns-charts` (tested commit `04c3fa7`), unchanged.
- **Not stored here:** the screenshots and recordings belong to their makers, so this repository keeps only
  their addresses, the notes below and the scripts that fetched them.

## The recommended direction: "Summary first"

A calm, light diary. Each screen leads with one summary, then the detail (Oura's order of importance, Apple
Health's light readability). Bloat Buddy keeps its own teal, fonts, score colours and Balloons.

- **Typography:** Inter for nearly everything. Plus Jakarta Sans only for page titles and the one big number,
  bold rather than extra-bold. Card labels in sentence case. Large numbers with a small unit beside them,
  even-width digits.
- **Surfaces:** white cards on a slightly deeper cool grey, no outlines, no shadows. Related items share one card
  as rows with thin dividers.
- **Spacing:** 8-point rhythm; 16 px phone margins, 12 px between cards, 32 px between sections; section titles
  outside cards. On a computer: sidebar, a reading column of about 680 px, a detail panel for History and Today.
- **Accent:** the same Sea glass teal, used for less (the one main action, the selected option, card labels).
  Logged week days get a light teal fill. Score colours and the warning red unchanged.
- **Interaction:** a tap answers within 150 ms; the selected pill slides; sheets rise in 250 ms and close with a
  swipe; list rows grow into place; loading fades to content; no bounce; Reduce motion turns movement into fades.

Rule changes the direction needs (owner's approval required): sentence-case labels instead of capitals; no card
outlines with the page background one step deeper (#f6f8f8 to about #f1f4f4, dark surfaces lifted the same way);
headings bold instead of extra-bold, Plus Jakarta Sans only for titles and the main number; logged week days in a
light teal fill. Unchanged: colours, score ramp, fonts, no shadows, motion timings, Reduce motion, Balloons, fixed
scales, Hide charts, table views, all safety wording and its placement.

## The twelve references

| # | Source and screen inspected | Useful for Bloat Buddy | Not adopting |
|---|---|---|---|
| 1 | **Oura**: App Store listing apps.apple.com/us/app/oura/id1043837948 ("Home view, Morning", "Vitals, Activity", "Sleep details"); help text support.ouraring.com/hc/en-us/articles/360058599753-How-to-Use-the-Oura-App (updated 7 Oct 2026) | One hero number with one sentence; a short row of shortcuts; Vitals shows a value per card and the detail screen the chart; Today "surfaces the most important information" with "Recent events" lower down | Dark photographic look, serif headline, scores, ratings and health claims |
| 2 | **Apple Health**: App Store listing apps.apple.com/us/app/apple-health/id1242545199 (screens 1 and 2); apple.com/in/health ("Sleep like a dream"); support.apple.com/guide/iphone/view-your-health-data-iphe3d379c32/ios | One card anatomy (coloured label, time, big number, small unit, chevron); light grey page with white cards and no outlines; a detail screen that explains the number with labelled rows, then "Show in Charts" | Gradient header, a colour per category, rings and donuts, iOS-only gestures |
| 3 | **Bevel** Journal, via Mobbin: mobbin.com/explore/screens/f52a263a-b830-4983-8a14-8951e5388cce | Light diary: seven-day strip with logged days marked, then today's entries as one list of rows | Emoji icons; tick-and-cross for yes and no (unknown must stay unknown); floating tab bar |
| 4 | **Apple Health** Steps chart (mobbin.com/explore/screens/92cf868c-3d1c-434b-aba1-ea52a196e03a), **Oura** sleep stages (mobbin.com/explore/screens/1b4bcdbd-1143-4fd7-ad7f-ee0a07c84909), Apple Health App Store screen 3 | For History: quiet period control, the summary in words with one big number and its dates above the chart, a sentence above each chart, labelled values, Highlights with "Show all" | Single bright series colour (score ramp stays), goal language, comparisons Bloat Buddy cannot make honestly |
| 5 | **Ultrahuman** "Logging food", 9-screen flow via Mobbin: mobbin.com/explore/flows/e49b76e5-175e-4874-b86d-0e591e6a8617 | For Add meal: date and time as two prefilled chips at the top of the sheet; each food becomes a removable chip; the saved meal appears in the timeline at once | Calories and macros, all-dark styling, Save only at the top |
| 6 | **Apple Health** Cycle Tracking (App Store screen 4); **Withings** "Pick another date" sheet via Mobbin: mobbin.com/explore/screens/f88de6bd-22d6-4a00-aba2-7aba2e92b8e9 | Day strip on top with a Log list below; picking an earlier day in a bottom sheet with one Continue button | Coloured flow circles; Withings' black button |
| 7 | **stoic.** "Logging a mood check-in", 11-screen flow via Mobbin: mobbin.com/explore/flows/76793f73-e2a2-4d7c-a972-b8fcb498ddb1 | A light, nearly monochrome form: one question per step, two-column chips, choice filled in ink, Skip always offered, a progress line | Face scale, praise screens, extra steps after saving |
| 8 | **Clearful** web (Home and Appearance settings), Refero public previews (searches "journal insights", "settings appearance theme") | Desktop: light sidebar with one "New entry" button and one reading column; Appearance as Automatic, Light, Dark with a tick | Bright blue, colour themes, streaks |
| 9 | **Apple Health on iPad** (App Store iPad screens 1 and 2); **Sunsama** month view, Refero public preview ("calendar month view") | Same card language with more room; History on a computer as chart or calendar on the left and the chosen day on the right | Long category sidebar; task colours and dense grid |
| 10 | **shadcn/ui**: ui.shadcn.com/blocks, ui.shadcn.com/docs/components/drawer; registry searched with the shadcn command-line tool | Parts for the prototype: Sidebar, Calendar, Drawer, Tabs, Toggle Group, dressed in Bloat Buddy's tokens | Default dashboard look; the new Base UI drawer (Bloat Buddy keeps its tested Vaul sheets) |
| 11 | **Yazio** empty state (mobbin.com/explore/screens/8a97aa6a-2f03-4ece-8152-1656d093d1f8), **Ultrahuman** "Tag added" (…/9287c4cd-f806-4156-9a67-82f8a3b4a4cd), **stoic.** emotion breakdown (…/2c77b339-15cd-43ed-bc3f-2a7d1fc137e6) | Empty states in two lines (what appears, what to do); confirmations that name what was saved and when; a compact "This week" switcher | Illustrations and full-screen confirmations (Bloat Buddy keeps its toast with a tick) |
| 12 | **Motion** examples (recordings): react-tab-select, react-sheet-modal, react-notifications-list, react-carousel-pagination-arrows (Motion+ public previews), react-skeleton-shimmer and react-gestures (free, recorded live); guide motion.dev/docs/react-accessibility | Sliding selected pill; sheet with handle and swipe to close; rows that grow into place; skeleton fading to content; press shrink; arrows and position for Balloons | Spring overshoot, shimmer loop, hover growth, autoplay; Motion's own reduced-motion hook (it ignores the app setting) |

## What could and could not be opened

- The session's network blocked these sites at first. With the owner's approval, 14 hosts were added to the
  "bloat" environment: support.ouraring.com, is1-ssl.mzstatic.com, www.apple.com, support.apple.com,
  help.apple.com, mobbin.com, refero.design, motion.dev, bytescale.mobbin.com, api.refero.design,
  images.refero.design, examples.motion.dev, images.motion.dev, api.motion.dev.
- Oura's help-article images (ouraringhelp.zendesk.com) and Apple's support-guide images (ipcdn-web.apple.com)
  stayed blocked; their text was read and the App Store screenshots of the same screens were used instead.
- Mobbin: search and app pages need an account; only public Explore pages were used. No public Oura or Apple
  Health flow sequences were found, only single screens. Mobbin's MCP (paid plans) was not used.
- Refero: six results per search without an account; full-size images are members-only (403), so only the public
  800 px previews were used. Its health searches returned mostly marketing quizzes.
- Motion: most examples are Motion+ (paid). Six free examples were recorded live while being used; 14 public
  preview recordings were downloaded. Nothing was bought or unlocked.
- shadcn: its MCP server is not connected in this session (not in `.mcp.json`; adding it needs a restart). Its
  command-line tool searched the same registry.
- Figma: the connection failed in this session (proxy refusal), so it was not used.

## Scripts (in `scripts/`, run from an empty folder with Chromium from Playwright and the hosts above allowed)

- `shot.cjs <url> <out.png> [phone|desktop] [full]`, `probe.cjs <url> <out.png>`: screenshot a page and list
  blocked hosts.
- `malts.cjs <explore path>…`: list the apps on public Mobbin Explore pages. `mflow.cjs <flow path> <slug>`: save
  every screen of a public Mobbin flow. `mscreen.cjs <slug>=<screen id>…`: save single public Mobbin screens.
- `refero-dl.cjs <slug> <query>`: save the public previews of a Refero search.
- `mcheck.cjs <example>…`: which Motion examples are free. `mstage.cjs <example>…`: download the public preview
  recordings. `mlive.cjs <example>…`: record free examples while interacting with them.
- `strip.py out.jpg <height> <images…>`: put screenshots side by side.
