import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";
import { newUser, onboarded, srvRpc } from "./helpers";

function sql(query: string) {
  return execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", query], { encoding: "utf8" }).trim();
}

it("a founder review and its audit entry commit together, and retries do not duplicate the audit", async () => {
  const staff = await newUser();
  const subject = await newUser();
  const id = randomUUID();
  sql(`insert into public.review_queue (id,user_id,kind) values ('${id}','${subject.id}','card_worse')`);
  const input = { what: "review_queue_item", id };
  try {
    await expect(srvRpc("srv_founder_action", { p_staff: randomUUID(), p_input: input })).rejects.toThrow("USER_GONE");
    expect(sql(`select (reviewed_at is null)::int from public.review_queue where id = '${id}'`)).toBe("1");

    expect(await srvRpc("srv_founder_action", { p_staff: staff.id, p_input: input })).toBe(true);
    expect(await srvRpc("srv_founder_action", { p_staff: staff.id, p_input: input })).toBe(true);
    expect(sql(`select (reviewed_at is not null)::int from public.review_queue where id = '${id}'`)).toBe("1");
    expect(sql(`select count(*) from public.audit_log where user_id = '${staff.id}' and action = 'admin_review_queue_item' and meta->>'queue_id' = '${id}'`)).toBe("1");
    expect((await srvRpc<{ review_queue: Array<{ id: string }> }>("srv_founder_read", {})).review_queue.some((row) => row.id === id)).toBe(false);
  } finally {
    sql(`delete from public.review_queue where id = '${id}'`);
  }
});

it("reports beta retention by country with only completed periods in the denominator", async () => {
  const us = await onboarded("US");
  const ca = await onboarded("CA");
  const ind = await onboarded("IN");
  const countryReport = async () => (await srvRpc<{
    countries: Array<{ country: string; eligible_5_7: number; retained_5_7: number; eligible_24_30: number; retained_24_30: number }>;
  }>("srv_beta_country_metrics", {})).countries;
  const before = await countryReport();
  try {
    sql(`update public.profiles set onboarding_completed_at = (current_date - 32)::timestamp at time zone 'UTC' where user_id in ('${us.id}','${ca.id}');
         insert into public.product_events (user_id,name,at) values
           ('${us.id}','meal_saved', (current_date - 27)::timestamp at time zone 'UTC'),
           ('${us.id}','morning_review_completed', (current_date - 8)::timestamp at time zone 'UTC'),
           ('${ca.id}','upgrade_tapped', (current_date - 27)::timestamp at time zone 'UTC');`);
    const after = await countryReport();
    const deltas = (country: string) => {
      const old = before.find((row) => row.country === country)!;
      const now = after.find((row) => row.country === country)!;
      return [now.eligible_5_7 - old.eligible_5_7, now.retained_5_7 - old.retained_5_7, now.eligible_24_30 - old.eligible_24_30, now.retained_24_30 - old.retained_24_30];
    };
    expect(deltas("US")).toEqual([1, 1, 1, 1]);
    expect(deltas("CA")).toEqual([1, 0, 1, 0]);
    expect(deltas("IN")).toEqual([0, 0, 0, 0]);
    expect(JSON.stringify(after)).not.toContain(us.id);
  } finally {
    for (const user of [us, ca, ind]) await srvRpc("srv_delete_account", { p_user: user.id });
  }
});
