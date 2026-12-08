# 21st.dev redesign, first pass: sources (8 Dec 2026)

Branch `claude/bloat-21st-redesign`, started from `2f680cb` (the tested candidate `58eee4b` plus notes).
Code was retrieved through the connected 21st.dev MCP server (`get_component`). The 21st account is on the
**free plan: 2 code retrievals per day, AI generation off.** As asked, the first two retrievals were the History
switch and the Save button.

## Retrieved and reused

| Reference | 21st id | Source and licence | Dependencies | What was reused | What was adapted | Where it landed |
|---|---|---|---|---|---|---|
| [Segmented Control](https://21st.dev/@ddoemonn/components/segmented-control) by ddoemonn | 23552 (316 installs) | github.com/ddoemonn/interior, `components/interior/segmented-control.tsx`; **MIT License, Copyright (c) 2026 ozzy** (read from the repository's `LICENSE` file, 8 Dec) | `motion` (already installed; not needed after adaptation) | One sliding thumb behind equal-width options; radio semantics; roving focus (only the chosen option is in the Tab order) | Design tokens instead of the stone palette, a light thumb (surface + card shadow) instead of a dark one with a text mask; a CSS move on `--dur-base` / `--ease-out` instead of a spring (no overshoot; the global Reduce motion rule switches it off, including the app's own setting); arrow, Home and End keys left to the app's global radio handler so a key never moves twice; wraps when the words don't fit (200% zoom, larger text) | `src/components/segmented-control.tsx`; used by History's view switch (`history-overview.tsx`) and range switch (`charts.tsx`) |
| [Loading Button](https://21st.dev/@ddoemonn/components/loading-button) by ddoemonn | 23536 | Same repository, `components/interior/loading-button.tsx`; **MIT License, Copyright (c) 2026 ozzy** | `motion` (not needed after adaptation) | Faces that change in place (working, done, problem); a ref guard so two taps in one frame send one save; focus kept while working (`aria-busy`, `aria-disabled`, not `disabled`); outcome announced in a live region; "done" shown briefly, then the action again | Driven by the app's `useSave` state, so "Saved" means the server answered; a fifth face for a lost reply, **Check save status**, which asks the server (`/v1/commands/{key}`) instead of saving again; after a failure the button keeps its name, so the same button retries and entered values stay; tokens and the app's icons; no spring or blur | `src/components/save-button.tsx`; used by Log bloating (Save), Bloating ongoing (Save strength), Add meal (Save meal, Save food groups) |

Keyboard behaviour checked: the segmented control has one Tab stop; Left/Right/Up/Down/Home/End move the choice
and focus (tested). The Save button is a native button: Enter and Space work, and focus stays on it while saving.

## Read, not copied

| Reference | Status | Notes |
|---|---|---|
| [shadcn/ui Chart (React Aria)](https://ui.shadcn.com/docs/components/aria/chart) | Docs page read (reachable) | Built on Recharts, composed rather than wrapped, with a config of labels and colours. The app's chart kit already follows the same pattern (Recharts parts plus its own tooltip, legend and table), so nothing was copied in this pass. MIT. |

## Blocked: named so they can be fetched later

| Reference | Why it was not retrieved | What is needed |
|---|---|---|
| [Bottom Nav Bar](https://21st.dev/@arunachalam/components/bottom-nav-bar) by arunachalam | Today's two free retrievals were used on the switch and the Save button. Live previews and pages on `21st.dev` / `cdn.21st.dev` are refused by this environment's network proxy, so they could not be viewed either | Its code via `get_component` (after the quota resets on 9 Dec 00:00 UTC, or on a paid plan), and `cdn.21st.dev` allowed in the environment to see the live preview |
| [Stepper 01](https://21st.dev/@shadcnspace/components/stepper-01) by shadcnspace | Same | Same (needed for setup progress, a later pass) |
| [Donut Chart, Marmo Chart](https://21st.dev/@mahmoudilyan/components/marmo-chart/donut-chart) by mahmoudilyan | Same | Same (needed for Journey's coverage doughnut, a later pass) |

## Licence: checked 8 Dec 2026

- The repository `ddoemonn/interior` was read directly (commit `51e457b`, 6 Dec 2026). Its `LICENSE` file is the
  standard MIT License with the line **Copyright (c) 2026 ozzy**. It was added on 30 Jul 2026, the same day as the
  two component files, so the code has been MIT since it was published there.
- The code 21st.dev served matches the two upstream files (same structure and names, about 92% of lines identical;
  the rest is line formatting and later colour changes upstream). 21st.dev's reply itself carries no licence field.
- The full notice is now in `THIRD_PARTY_NOTICES.md` at the repository root, and both adapted files name the
  copyright holder and point to it.
- Not verified: that the 21st.dev account `ddoemonn` and the GitHub account `ddoemonn` are the same person (the
  matching code makes it very likely), and 21st.dev's own site terms, because 21st.dev pages are blocked by this
  environment's network.
