# Food logging V1: applying and undoing the database change

Written on 24 December 2026, revised on 26 December after the security review and on 29 December after a rehearsal on PostgreSQL 17. **A plan. No migration file exists, and no database was changed.** The full SQL is in
[DATABASE.md](DATABASE.md). Applying it to `bloat-test` needs a separate yes from the founder.

## 1. Three migrations

| | First: people and meals | Second: foods, permissions and limits | Third: the clock |
|---|---|---|---|
| Sections of [DATABASE.md](DATABASE.md), in this order | **9, then 10** | 3, 4, 5, 6, 7 | 8 |
| Adds | Own foods, favorites, saved meals, and one table for FatSecret's facts. Optional columns on `meals`, `meal_items` and `command_log`. One more allowed value on `meal_ingredients`. The rule "one food for each place" is checked at the end of a save. A guard against older versions | The closed area `catalogue`, permissions and their history, ten private tables, thirteen functions, a guard for the end of a licence, one trigger on `profiles` for a change of the country. Both services off | The hourly clean-up, started by the database itself (`pg_cron`) |
| Touches existing tables | Yes, only by adding | Only the trigger on `profiles`. It changes nothing there | No |
| Holds personal data | Yes | Yes: permissions, one person's own lists, times of searches | No |
| Needs | | `pg_trgm` | `pg_cron`, and its own yes (FL-34) |

They are separate, so the later ones can be removed, or built again, without touching a meal. **Without the third, no outside request is possible:** the database refuses to send if there was no clean-up for 48 hours.

### Why it is safe for what exists

- Every new column is optional or has an empty default. **No existing row is rewritten, matched or changed.**
- No column, table, function or permission of today is removed or renamed. One existing rule, `meal_items_meal_id_position_key`, is replaced by the same rule with a later check.
- The app of today keeps working on the new database: old-style saves were tested after the change.
- The first waits at most 5 seconds for a busy table. Then it stops, and nothing is applied.

## 2. Before applying it anywhere

| Step | Where | Done when |
|---|---|---|
| 1. Write the three files with the next free time stamps, exactly as in DATABASE.md | Branch | The files match DATABASE.md |
| 2. `pnpm db:reset`, then all existing tests with the switch off | Local | Every test passes, unchanged. The export keeps its version until milestone 8 |
| 3. A comparison like `scripts/migration-compat.sh`: old data, checksums, change, checksums, old app's tests | Local | Checksums equal. The old app passes on the new database |
| 4. The undo script on that copy | Local | The database matches step 1 again |
| 5. The new database tests, with many connections at once | Local | [QA-GATE.md](QA-GATE.md) sections 5, 6, 15 and 19 |
| 6. Review by the coordinator and the security agent | | Both agree in writing |

## 3. Applying it to `bloat-test`

**Only after the founder's separate yes.** One person does it, and writes down each result.

| Step | Check |
|---|---|
| 1. Look only: the applied migrations, the free space, whether `pg_trgm` and `pg_cron` are available, and the log settings of [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 6 | As expected. If something is missing: stop and ask |
| 2. Save a full copy of the data. The Free plan has no backups | The copy can be opened |
| 3. Count rows and take checksums of `meals`, `meal_items` and `meal_ingredients` | Written down |
| 4. Apply the first migration in one step | Success |
| 5. Checksums again | Equal |
| 6. The preview of today still saves, edits and deletes a made-up meal | Works |
| 7. Apply the second migration | Success. Both services read off |
| 7b. Apply the third migration. Wait for one hour | One good clean-up is written down |
| 8. As a signed-in and a signed-out browser: read and write each new table | Refused, as in DATABASE.md |
| 9. Load the small everyday list (its own yes) | About 5,400 foods, one current release |

The feature stays switched off through all of this.

## 4. Undoing it

Use the smallest step that solves the problem.

| Level | What | When | What people lose |
|---|---|---|---|
| 0 | `srv_food_provider_set`: one service off, in the database | Trouble with that service, or any privacy doubt | Only searches at that service. At once, without a release |
| 1 | Switch `BLOAT_FOOD_LOGGING` off | A problem in the feature | Nothing. Meals keep their names, portions and answers. Hidden details come back later |
| 2 | Delete all search lists | Wrong food data | People search again |
| 3 | Remove the third and second migrations | Food search is dropped | Permissions and lists. Meals keep their own copies |
| | `srv_food_licence_end` is **not** an undo step | Only when a licence has really ended | See [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 5 |
| 4 | Remove both, with the undo script | Before real use only | It **refuses to run** while anyone has a new-style record |

**The undo script protects itself.** It stops with `NEW_RECORDS_EXIST` if any own food, favorite, saved meal, permission or new detail exists. The
founder would have to allow the loss on purpose, after an export. This follows the project's earlier migrations.

### After restoring a backup

A backup is older than the last withdrawals. So nothing may be sent until this is done:

1. Set `BLOAT_FOOD_LOGGING`, `BLOAT_USDA_LIVE` and `BLOAT_FATSECRET` to off, before the restored database is connected.
2. Run this, in one step, as the owner of the database. **It ends every permission. All people are asked again.**

```sql
begin;
-- 1. Food logging and both services are off, whatever the backup says.
update private.food_providers set enabled = false, config_revision = config_revision + 1 where enabled;
-- 2. Every permission that is still open ends. Withdrawn and ended ones stay exactly as they are.
update public.food_permissions set ended_at = clock_timestamp(), ended_reason = 'restored' where ended_at is null and withdrawn_at is null;
-- 3. Working data of the time before the backup goes.
delete from private.food_search_lists;
delete from private.food_open_sends;
-- 4. Must be 0. If not, nothing may be switched on.
select count(*) as still_open from public.food_permissions where ended_at is null and withdrawn_at is null;
commit;
```

3. The last line must say 0. Otherwise: stop, and switch nothing on.
4. Run the clean-up, and check that nothing ended is left.
5. If a licence has ended since: run `srv_food_licence_end` again.
6. Change the server secret and the signing keys.
7. Write down who did it and when. Only then switch the services on.

**Tried on 29 December** with the services on and off, with permissions in four states, and with 40,000 rows (1.2 seconds): every open one ended, withdrawn and ended ones stayed as they were, nothing came back, a second run changed nothing, and withdrawing went on working. The independent
review had found that the plain form failed with the SQL of before. The Free plan has no backups. This has to be tried once on a hosted project before a plan with backups is used.

### Do not go back by publishing an old build

An older build does not know the new columns. If a person then changes the items of a new-style meal, that build deletes the
items and writes them again without the new details. **Since 29 December the database stops that:** for foods with a source, an amount, a group or a note, nothing is saved and nothing is lost, and the person sees "Something went wrong". Other changes work,
and FatSecret's names are neutral there. **Use the switch instead:** the current build with the switch off keeps and shows everything.

## 5. Tested so far

On 29 December 2026, on a throwaway PostgreSQL 17.12, after the app's 12 real migrations. Details: [LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md).

| Check | Result |
|---|---|
| Applied to 50,000 meals and 150,000 foods | 0.4 to 0.7 seconds. A reader waited half a second at most |
| Applied while the meal table is in use | Gives up after 5 seconds. Nothing has changed |
| Records saved before the change | Identical after it |
| Old-style saves after the change | Work |
| Undo while new-style records exist | Refused, and nothing changed |
| Undo without them | The whole schema is the same as before, line by line, except that `pg_trgm` stays installed. It is left there on purpose, because it may have been there before |
| Applied again after the undo | Works |
| Deleting all lists, or closing a service | Saved meals unchanged |
| "End every permission" after a restored backup | Works with the services on and off |

**Not tested:** `pg_cron` itself (a stand-in accepted the third migration), the hosted database, real locks of the hosted project under load, and how long the change takes there. The tables on `bloat-test` are small, so
it should take seconds. That is an expectation, not a measurement.
