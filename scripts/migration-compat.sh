#!/usr/bin/env bash
# Migration compatibility check for 20261209120000_functional_upgrade (owner's brief of 10 Dec 2026, D48).
# LOCAL ONLY: it rebuilds the local Supabase database several times. It never touches bloat-test.
#
#   OLD_WT=/path/to/worktree-of-0c1e378 ./scripts/migration-compat.sh > migration-compat.log
#
# 1. Local database as bloat-test is now: migrations up to 20261203043000, without preferred_name.
# 2. The deployed app (0c1e378, built in OLD_WT) runs its own API tests: baseline, and data to keep.
# 3. Row counts and checksums of every column that already existed are taken.
# 4. The pending migrations are applied with psql in one transaction each, as on bloat-test.
# 5. Counts and checksums again: existing records must be unchanged.
# 6. The deployed app runs its API tests again, now on the upgraded schema.
# 7. Rollback: stops while new-only records exist, runs with bloat.allow_data_loss = on, and the
#    schema then matches step 1 exactly (pg_dump), with existing records unchanged.
# 8. The migrations are applied again, then the normal local database is restored (pnpm db:reset).
set -euo pipefail
cd "$(dirname "$0")/.."
: "${OLD_WT:?set OLD_WT to a built worktree of the deployed commit}"
PSQL=(docker exec -i supabase_db_bloat psql -U postgres -v ON_ERROR_STOP=1 -X -q)
# stdin from /dev/null: psql must never read the list that a calling loop is reading.
q() { "${PSQL[@]}" -tA -c "$1" < /dev/null; }
step() { printf '\n== %s\n' "$*"; }
# pg_dump 17.6 and later prints a random \restrict key on two lines of every dump; it is not schema.
dump_schema() { docker exec supabase_db_bloat pg_dump -U postgres --schema-only --schema=public postgres | sed '/^\\\(un\)\{0,1\}restrict /d' > "$1"; }
OUT=$(mktemp -d)

stop_app() { pkill -f "next start -p 3100" 2>/dev/null || true; sleep 2; }
start_app() { (cd "$1" && nohup pnpm exec next start -p 3100 > "$OUT/next-$(basename "$1").log" 2>&1 &); for _ in $(seq 1 40); do curl -s -o /dev/null http://127.0.0.1:3100/ && return 0; sleep 1; done; echo "app did not start"; exit 1; }
old_tests() { # the deployed app's own API tests; the full output is kept, failures are listed by name
  local log="$OUT/old-tests-$1.log"
  (cd "$OLD_WT" && pnpm exec vitest run --project api < /dev/null > "$log" 2>&1) || true
  grep -E "Test Files|Tests " "$log" || true
  grep -E "^ *(FAIL|×) " "$log" | sed 's/^ */  failed: /' | sort -u || true
}

snapshot() { # counts and checksums over the columns listed in $OUT/columns.txt
  while IFS='|' read -r table cols; do
    printf '%s|%s\n' "$table" "$(q "select count(*) || '|' || coalesce(md5(string_agg(r, E'\\n' order by r)), '-') from (select ($cols)::text as r from public.\"$table\" t) s")"
  done < "$OUT/columns.txt"
}

step "1. Local database as bloat-test is now"
stop_app
pnpm exec supabase db reset --version 20261203043000 > "$OUT/reset.log" 2>&1
q "alter table public.profiles drop column preferred_name" >/dev/null
echo "applied: $(q "select string_agg(version, ' ' order by version) from supabase_migrations.schema_migrations") (preferred_name column removed, as on bloat-test)"
dump_schema "$OUT/schema-before.sql"

step "2. Deployed app ($(git -C "$OLD_WT" rev-parse --short HEAD)) on the current schema: its own API tests"
start_app "$OLD_WT"; old_tests before; stop_app

step "3. Counts and checksums of existing columns"
q "select table_name || '|' || string_agg('t.' || quote_ident(column_name), ', ' order by ordinal_position) from information_schema.columns where table_schema = 'public' and table_name in (select tablename from pg_tables where schemaname = 'public') group by table_name order by table_name" > "$OUT/columns.txt"
snapshot > "$OUT/before.txt"
echo "$(wc -l < "$OUT/before.txt") tables, $(awk -F'|' '{s+=$2} END {print s}' "$OUT/before.txt") rows"

step "4. Apply the pending migrations, one transaction each"
for m in 20261130120000_preferred_name 20261209120000_functional_upgrade; do
  "${PSQL[@]}" -1 < "supabase/migrations/$m.sql" && echo "applied $m"
done

step "5. Existing records after the migration"
snapshot > "$OUT/after.txt"
if diff -q "$OUT/before.txt" "$OUT/after.txt" >/dev/null; then echo "unchanged: every count and checksum matches"; else echo "CHANGED:"; diff "$OUT/before.txt" "$OUT/after.txt" || true; fi

step "6. Deployed app on the upgraded schema: its own API tests"
start_app "$OLD_WT"; old_tests after; stop_app

step "7. Rollback"
snapshot > "$OUT/pre-rollback.txt"
first=$(q "select id from auth.users order by created_at limit 1")
q "insert into public.sleep_records (user_id, date, sleep_quality) values ('$first', '2026-11-10', 'fair')" >/dev/null
if "${PSQL[@]}" -1 < supabase/rollback/20261209120000_functional_upgrade.down.sql 2> "$OUT/refused.txt"; then echo "NOT STOPPED (unexpected)"; else echo "stopped as expected: $(grep -o 'Rollback stopped[^.]*' "$OUT/refused.txt")"; fi
echo "sleep record still there: $(q "select count(*) from public.sleep_records")"
{ echo "set bloat.allow_data_loss = 'on';"; cat supabase/rollback/20261209120000_functional_upgrade.down.sql supabase/rollback/20261130120000_preferred_name.down.sql; } | "${PSQL[@]}" -1 && echo "rollback ran with bloat.allow_data_loss = on"
dump_schema "$OUT/schema-rolled-back.sql"
if diff -q "$OUT/schema-before.sql" "$OUT/schema-rolled-back.sql" >/dev/null; then echo "schema matches step 1 exactly"; else echo "SCHEMA DIFFERS:"; { diff "$OUT/schema-before.sql" "$OUT/schema-rolled-back.sql" || true; } | head -40; fi
snapshot > "$OUT/post-rollback.txt"
if diff -q "$OUT/pre-rollback.txt" "$OUT/post-rollback.txt" >/dev/null; then echo "existing records unchanged by the rollback"; else echo "CHANGED:"; diff "$OUT/pre-rollback.txt" "$OUT/post-rollback.txt" || true; fi

step "8. Apply again, then restore the normal local database"
for m in 20261130120000_preferred_name 20261209120000_functional_upgrade; do "${PSQL[@]}" -1 < "supabase/migrations/$m.sql" && echo "applied $m again"; done
pnpm db:reset > "$OUT/final-reset.log" 2>&1 && echo "local database restored with all migrations"
echo "work files: $OUT"
