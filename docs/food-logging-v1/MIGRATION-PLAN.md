# Food logging V1: applying and undoing the database change

Written on 24 December 2026. **A plan. No migration file exists, and no database was changed.** The full SQL is in
[DATABASE.md](DATABASE.md). Applying it to `bloat-test` needs a separate yes from the founder.

## 1. Two migrations

| | First: people and meals | Second: foods, cache and limits |
|---|---|---|
| Adds | Own foods, favorites, saved meals. Optional columns on `meals` and `meal_items`. One more allowed value on `meal_ingredients` | A closed area `catalogue`, three small counters in `private`, nine functions, two switches (both off) |
| Touches existing tables | Yes, only by adding | No |
| Holds personal data | Yes | One search count per person, for at most about a day |
| Needed for | Everything | Food search |

They are separate, so the second can be removed, or built again, without touching a meal.

### Why it is safe for what exists

- Every new column is optional or has an empty default. **No existing row is rewritten, matched or changed.**
- No column, table, function or permission of today is removed or renamed.
- The app of today keeps working on the new database: old-style saves were tested after the change.
- The first waits at most 5 seconds for a busy table. Then it stops, and nothing is applied.

## 2. Before applying it anywhere

| Step | Where | Done when |
|---|---|---|
| 1. Write the two files with the next free time stamps, exactly as in DATABASE.md | Branch | The files match DATABASE.md |
| 2. `pnpm db:reset`, then all existing tests with the switch off | Local | Every test passes, unchanged |
| 3. A comparison like `scripts/migration-compat.sh`: old data, checksums, change, checksums, old app's tests | Local | Checksums equal. The old app passes on the new database |
| 4. The undo script on that copy | Local | The database matches step 1 again |
| 5. The new database tests, with many connections at once | Local | [QA-GATE.md](QA-GATE.md) sections 5, 6 and 15 |
| 6. Review by the coordinator and the security agent | | Both agree in writing |

## 3. Applying it to `bloat-test`

**Only after the founder's separate yes.** One person does it, and writes down each result.

| Step | Check |
|---|---|
| 1. Look only: the applied migrations, the free space, and whether `pg_trgm` is available | As expected. If `pg_trgm` is missing: stop and ask |
| 2. Save a full copy of the data. The Free plan has no backups | The copy can be opened |
| 3. Count rows and take checksums of `meals`, `meal_items` and `meal_ingredients` | Written down |
| 4. Apply the first migration in one step | Success |
| 5. Checksums again | Equal |
| 6. The preview of today still saves, edits and deletes a made-up meal | Works |
| 7. Apply the second migration | Success. Both switches read off |
| 8. As a signed-in and a signed-out browser: read and write each new table | Refused, as in DATABASE.md |
| 9. Load the small everyday list (its own yes) | About 5,400 foods, one current release |

The feature stays switched off through all of this.

## 4. Undoing it

Use the smallest step that solves the problem.

| Level | What | When | What people lose |
|---|---|---|---|
| 0 | Turn `usda_live` or `fatsecret_live` off in the database | Trouble with that service, or any privacy doubt | Only its part of the wider search. At once, without a release |
| 1 | Switch `BLOAT_FOOD_LOGGING` off | A problem in the feature | Nothing. Meals keep their names, portions and answers. Hidden details come back later |
| 2 | Empty the cache with `srv_food_cache_tidy` | Wrong food data | Nothing |
| 3 | Remove the second migration | Food search is dropped | Nothing personal. Meals keep their own copies |
| 4 | Remove both, with the undo script | Before real use only | It **refuses to run** while anyone has a new-style record |

**The undo script protects itself.** It stops with `NEW_RECORDS_EXIST` if any own food, favorite, saved meal or new detail exists. The
founder would have to allow the loss on purpose, after an export. This follows the project's earlier migrations.

### Do not go back by publishing an old build

An older build does not know the new columns. If a person then changes the items of a new-style meal, that build deletes the
items and writes them again without the new details. **Use the switch instead:** the current build with the switch off keeps them.
If an old build must be published, tell people first, and expect some lost details.

## 5. Tested so far

On 24 December 2026, in throwaway in-memory databases, after the app's 12 real migrations:

| Check | Result |
|---|---|
| Records saved before the change | Identical after it |
| Old-style saves after the change | Work |
| Undo while new-style records exist | Refused, and nothing changed |
| Undo without them | Old records identical, old saves work, nothing of the feature left |
| Emptying the whole cache | Saved meals unchanged |

**Not tested:** the hosted database, real locks under load, and how long the change takes there. The tables on `bloat-test` are small, so
it should take seconds. That is an expectation, not a measurement.
