# Preview review for episode actions and typed meal ingredients

The starting preview was `c590fd8afa062e17f03f6942b877a5e74beb6d38`. The implementation follows the Master Plan v4.5 spending controls and the [v5 food and cycle spec](food-cycle-engine-v5-spec.md).

- Episode actions and check-ins are optional, private, editable, exportable, and deleted with the episode or account. Similar history starts with up to 20 earlier episodes sharing a recorded feeling. If no feeling was recorded, it shows earlier episodes as diary history. The summary uses the latest follow-up per action, needs three clear follow-ups, and counts pending, uncertain and overlapping observations separately. It makes no recommendation.
- Typed review presents ordinary ingredients and reviewed food associations separately from the user’s answers. The reviewed names and alias list is deliberately small and cites the existing food-group sources. The AI alias resolver receives only the added name, and a single high-confidence match still needs an exact match in that reference. The review presents no personal association unless there is separate evidence, and this screen currently displays general reference notes only.
- The `ingredients-v2` prompt and its mock can be evaluated with `BLOAT_AI_PROVIDER=mock node --import tsx scripts/ai-eval.mts docs/eval/v5-pilot.json --typed-review`. The 12-case pilot measures plumbing only. The mock missed 4 of 27 expected group occurrences, returned 11 unexpected groups out of 34, and abstained on both unclear cases. Cost was $0. The real launch still needs the human-reviewed v4.5 benchmark, alias/abstention review, founder approval of the approved model and budget, and a server-only key.

## Preview settings

`BLOAT_TYPED_MEAL_REVIEW=1` selects the new review when typed checks are available. Keep `meal_photos` in `BLOAT_OFF_FEATURES` whenever using a provider on a type-only environment. The Preview workflow tests this combination on its local mock server. The hosted S1 preview can run the episode features with `BLOAT_AI_PROVIDER=off` and its existing kill switch disabled. This also keeps capture disabled. Real v2 requires the documented gates and `BLOAT_TYPED_AI_APPROVED=ingredients-v2:<approved model>`.

Use the existing gated Preview workflow. The new action tables are additive. For a rollback, point the preview alias back to the previous healthy deployment using [the documented procedure](../DEPLOYMENT.md) and keep the new tables and records.
