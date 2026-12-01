import { z } from "zod";
import { ApiError, errorResponse } from "@/server/http";
import { srv, tx } from "@/server/db";
import { staffCheck } from "@/server/staff";

// Founder tools. Off unless BLOAT_STAFF_EMAILS is set. Entry needs a staff account that has passed
// a second sign-in step (plan B03); see src/server/staff.ts. There is no health-record browser
// here: only spending, alerts, flags, event counts and the review queue (kind and reference only).
// Every read and change is written to the audit log as metadata only.
async function gate(req: Request, id: string): Promise<string | Response> {
  const who = await staffCheck(req);
  if (who.state === "ok") return who.userId;
  if (who.state === "mfa_required") return errorResponse(new ApiError(403, "MFA_REQUIRED", "A second sign-in step is needed."), id);
  return errorResponse(new ApiError(404, "NOT_FOUND", "Not found."), id); // never says whether founder tools exist
}
const audit = (userId: string, action: string, meta: Record<string, unknown>) =>
  tx(userId, [{ op: "insert", table: "audit_log", row: { action, meta } }]);

export async function GET(req: Request) {
  const id = crypto.randomUUID();
  const who = await gate(req, id);
  if (typeof who !== "string") return who;
  if (new URL(req.url).searchParams.get("report") === "beta-country-metrics") {
    await audit(who, "admin_read_beta_country_metrics", {});
    return Response.json(await srv("srv_beta_country_metrics", {}), { headers: { "cache-control": "no-store" } });
  }
  await audit(who, "admin_read", {});
  return Response.json(await srv("srv_founder_read", {}), { headers: { "cache-control": "no-store" } });
}

const body = z.discriminatedUnion("what", [
  z.strictObject({ what: z.literal("monthly_limit_usd"), value: z.number().min(0).max(10000) }),
  z.strictObject({ what: z.literal("capability"), country: z.enum(["US", "CA", "IN"]), feature: z.enum(["recording", "payments"]), status: z.enum(["not_reviewed", "review_in_progress", "ready", "suspended", "retired"]) }),
  z.strictObject({ what: z.literal("flag"), key: z.enum(["ai_enabled", "checkout_enabled"]), enabled: z.boolean() }),
  z.strictObject({ what: z.literal("review_queue_item"), id: z.uuid() }),
]);

export async function POST(req: Request) {
  const id = crypto.randomUUID();
  const who = await gate(req, id);
  if (typeof who !== "string") return who;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errorResponse(new ApiError(422, "VALIDATION", "Not valid."), id);
  const b = parsed.data;
  if (b.what === "flag" && b.key === "checkout_enabled" && b.enabled) {
    return errorResponse(new ApiError(403, "CAPABILITY_OFF", "Checkout cannot be switched on before Gate 2."), id);
  }
  const done = await srv<boolean>("srv_founder_action", { p_staff: who, p_input: b });
  if (!done) return errorResponse(new ApiError(404, "NOT_FOUND", "That review item is no longer available."), id);
  return Response.json({ ok: true });
}
