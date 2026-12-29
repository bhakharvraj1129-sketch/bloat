# Final acceptance handoff

29 December 2026. Two short lists: one for GPT Astra, one for the independent security agent. **Phase 2 has not started. The founder's separate yes comes after both, and after the technical coordinator.**

## 1. Astra's four blocking issues

| # | Issue | Solution | Where | Evidence |
|---|---|---|---|---|
| **B1** | Withdrawing did not work while food logging was off | Reading and withdrawing always work. Allowing, searching, signing in to a service and repeats do not. `may_withdraw` tells the screen whether to show the choice | [API-CONTRACT.md](API-CONTRACT.md), section 4. [SECURITY-DELTA.md](SECURITY-DELTA.md), section 2 | Samples `permissions-read-feature-off`, `permission-withdraw-feature-off`, `permission-allow-feature-off`. Tried against the database: with food logging off, the service off, and after a move to Canada |
| **B2** | Old screens could show FatSecret's names without a credit, or turn them into plain text | FatSecret's text is in a table of its own. Everything else holds neutral names. A screen gets real names only when it names the contract, on or off | [API-CONTRACT.md](API-CONTRACT.md), section 8. [DATABASE.md](DATABASE.md), section 10 | Samples `today-old-screen`, `day-old-screen`, `day-feature-off`, `old-screen-edits`, `day-editor-feature-off`. A search of every table found the names in one only. The app's own quick-pick function was run on it |
| **B3** | A repeated save returned the present meal, but the shape allowed revision 1 only | Any revision from 1, with `replayed`. A first answer still has revision 1 | [API-CONTRACT.md](API-CONTRACT.md), section 8 | Samples `meal-repeat`, `meal-repeat-after-edit` (revision 3). One save sent 50 times at once gave one meal |
| **B4** | Credits were missing in some answers. Removed records had no rule | Every shape refuses a service's name without its credit: search, detail, home, lists, favorites, saved meals, meals, saves, Today, the day. A removed record shows a fixed name and needs none | [API-CONTRACT.md](API-CONTRACT.md), sections 3 and 4 | 20 answers with a credit taken away are refused. Samples `favorite-add`, `favorite-twice`, `day-licence-ended`, `day-credit-missing`, `credit-changed` |

**Your report itself was not among the files Claude Code could read.** This follows the list in the founder's message of 29 December. If your report says more, please name it.

### The scenarios you asked for

| Scenario | Sample |
|---|---|
| A version that is really not supported | `wrong-contract` (it names `food-9`) |
| Different keys for allowing and withdrawing | `permission-allow`, `permission-withdraw`. No two different requests share a key in any sample now |
| Credited favorites | `favorite-add`, `favorite-twice`, `favorite-own-food` |
| Repeat after a change | `meal-repeat-after-edit` |
| Withdrawing while switched off | `permission-withdraw-feature-off`, `permission-withdraw-nothing`, `permission-allow-repeated` |
| Limited records after switching off | `today-feature-off`, `day-feature-off`, `today-old-screen`, `day-old-screen` |
| Wrong or changed credit | `credit-missing`, `credit-changed`, `day-credit-missing`. **Wrong on purpose** |
| Missing limit | `limit-missing`. **Wrong on purpose** |
| `ROUTE_REQUIRED`, and the exception | `meal-did-it-save-no-route`, `meal-did-it-save-old-screen`, `meal-did-it-save-old-screen-receipt`, `meal-did-it-save-old-screen-two` |

149 samples, 800 of 800 checks passed.

## 2. For GPT Astra: what we need

UI-3 needs no change. Please answer:

| # | Question |
|---:|---|
| 1 | Are B1 to B4 solved for you? Then `food-2` can be frozen together with the coordinator |
| 2 | Do you agree with the list of files in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 5? It adds one that was not on your list: `src/app/(app)/me/me.tsx`, one line, so that withdrawing has a place. It leaves out `hooks.ts` and `recent-foods.ts` |
| 3 | The two neutral names, "Meal with a hidden name" and "Food with a hidden name", are wording. Do they fit? The final words need the founder's yes |

## 3. For the security agent: what we need

1. Accept or refuse the six designs: [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 1.
2. Accept or refuse the changes D1 to D11: [SECURITY-DELTA.md](SECURITY-DELTA.md).
3. Give your view on N1 to N5 there.

**You need not repeat the first audit.** Its register of 18 findings is unchanged, and only you can change it.

## 4. Where every acceptance stands

| Who | What | State |
|---|---|---|
| GPT Astra | UI-3 | Done. Approved by the founder on 26 December |
| GPT Astra | `food-2` | **Accepted with conditions.** The conditions are B1 to B4, answered above. Final yes pending |
| Technical coordinator | Architecture, database, contract, files | Pending |
| Security agent | Six designs and the delta | **Pending. Not available at the moment. This does not remove the condition** |
| FatSecret | Nine questions | Sent by the founder. No answer yet |
| Founder | FL-31 to FL-34, and Phase 2 | Pending |
