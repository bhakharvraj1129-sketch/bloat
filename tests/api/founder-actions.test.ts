import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";
import { newUser, srvRpc } from "./helpers";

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
