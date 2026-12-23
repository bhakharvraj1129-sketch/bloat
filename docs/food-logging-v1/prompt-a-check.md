# Prompt A: check of the existing work

Done on 23 December 2026. It compares commit `b7e8d5d`, written before the handoff arrived, with Prompt A in the handoff.

## Result

The facts in the earlier work hold up. Its file names, its decision numbers and some missing topics did not match, and
are now fixed. **One step is still open: the push** (see the last row).

## Step by step

| Prompt A step | Result | Evidence or fix |
|---|---|---|
| Read the project files | Done, with a limit | `CLAUDE.md` and `food-catalogue.md` in full. In the very long `PROGRESS.md`, `DECISIONS.md`, `TEST_RESULTS.md`, `DEPLOYMENT.md` and the two PDFs: the latest entries and the parts on food, meals and publishing |
| Correct repository, clean tree | Done | Fresh copy from GitHub, nothing uncommitted |
| Baseline is `6a06657` | Done | `claude/bloat-software-build-uxzoru` still points at `6a06657be5e1ae3be35084a671b4e89b11853f19` |
| Branch made from the baseline | Done earlier | `feature/food-logging-v1` is on GitHub at `b7e8d5d`, one commit after the baseline |
| A push cannot publish | Done | [deploy-safety.md](deploy-safety.md), now with proof from the first push |
| Only new Markdown in this folder | Done | Compared with the baseline, every change is an added `.md` file here |
| Copy the handoff and tracker into `PLAN.md` and `TRACKER.md` | **Was missing**, now done | The originals are also here, byte for byte |
| Decision register with the scope freeze and the D56 conflict | **Was partly there**, now done | [DECISIONS.md](DECISIONS.md) replaces `owner-decisions.md` |
| `PROVIDERS.md` | Was named `data-sources.md`, now renamed | Findings unchanged, apart from an added comparison with the handoff |
| `UX.md`, `API-CONTRACT.md`, `QA-GATE.md` | Not started, on purpose | Prompt A says "as appropriate". Prompt C produces them (tasks P12 to P14) |
| Root progress and decision files left alone | Done | Not changed |
| Commit, push and read back | **Commit made; push blocked** | A test push at 03:38 Central was refused: "Permission denied", error 403. The GitHub account saved on the computer used cannot write to this repository. No way around it was tried |

If you are reading this on GitHub, the push has since gone through.

## Facts checked again

| Claim in the earlier work | Check | Result |
|---|---|---|
| 5,212 USDA names and 30 written names | Counted in the files | Correct |
| No Chobani, Lay's, Doritos, McDonald's, Big Mac, Burger King or Taco Bell | Searched the list | Correct: none found |
| 106 names mention fast food | Counted | Correct |
| At most four search results, up to 12 items in a meal | Search code and `food-catalogue.md` | Correct |
| Meals can have a count and unit; items cannot | Meal route and first migration | Correct |
| Camera allowed for this site, no barcode code | `next.config.ts` | Correct |
| Tests Q23, Q24, Q68, Q104 and Q149 | `Bloat_Acceptance_v4.3.json` | Correct |
| Master Plan C26, C33, C34 and "Later" for label scanning | PDF text | Correct |

"Chipotle" appears three times in the USDA names, always for chipotle dip, not the restaurant. Provider claims were not
read again today. Prompt B does that.

## What the handoff asks for that the earlier work missed

- Optional Breakfast, Lunch, Dinner and Snacks or drinks labels. Meals have none today.
- Favorites. There are none today, only recent and frequent foods.
- 20 results a page. Today it is four.
- The UK, then continental Europe, after the US.
- A 100-query test with at least 15 restaurant chains. **0 of 100 are done.** The product counts in
  [PROVIDERS.md](PROVIDERS.md) are not test results.

These are now in [current-state.md](current-state.md), [DECISIONS.md](DECISIONS.md) or [TRACKER.md](TRACKER.md).

## What the handoff itself does not cover

- The feature freeze of 10 Dec 2026, and label scanning being "Later" (FL-13).
- Which rule its optional grams would change: Master Plan C33, everyday units (FL-07). It only notes that the app has no
  gram portions today.
- A USDA key or an approved download, which the 100-query test needs (FL-14).
- Its text says the branch does not exist yet. It does.
