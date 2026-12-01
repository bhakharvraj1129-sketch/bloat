// Preferred name for the greeting on Today (owner's 30 Nov 2026 message). Needs the local migration
// 20261130120000_preferred_name.sql; not yet applied to bloat-test.
import { describe, expect, it } from "vitest";
import { asUser, call, onboarded } from "./helpers";

describe("Preferred name", () => {
  it("is saved, shown in state, cleared with an empty value, and validated", async () => {
    const u = await onboarded();
    expect((await call(u, "PATCH", "/v1/me/profile", { preferred_name: "  Alex " })).status).toBe(200);
    expect((await call(u, "GET", "/v1/me/state")).body.profile.preferred_name).toBe("Alex");
    expect((await call(u, "PATCH", "/v1/me/profile", { preferred_name: "x".repeat(41) })).status).toBe(422);
    expect((await call(u, "PATCH", "/v1/me/profile", { preferred_name: "Al\u0007ex" })).status).toBe(422);
    expect((await call(u, "GET", "/v1/me/state")).body.profile.preferred_name).toBe("Alex");
    expect((await call(u, "PATCH", "/v1/me/profile", { preferred_name: "" })).status).toBe(200);
    expect((await call(u, "GET", "/v1/me/state")).body.profile.preferred_name).toBeNull();
  });

  it("shows only the authenticated account email in You", async () => {
    const first = await onboarded();
    const second = await onboarded();
    expect((await call(first, "GET", "/v1/me/profile")).body).toEqual({ email: first.email });
    expect((await call(second, "GET", `/v1/me/profile?user_id=${first.id}`)).body).toEqual({ email: second.email });
    expect((await call(null, "GET", "/v1/me/profile")).status).toBe(401);
  });

  it("is private: another person cannot read it, and nobody can write it directly", async () => {
    const u = await onboarded();
    const other = await onboarded();
    await call(u, "PATCH", "/v1/me/profile", { preferred_name: "Sam" });
    const { data } = await asUser(other).from("profiles").select("preferred_name").eq("user_id", u.id);
    expect(data ?? []).toHaveLength(0);
    const direct = await asUser(u).from("profiles").update({ preferred_name: "Hacked" }).eq("user_id", u.id).select();
    expect(direct.error !== null || (direct.data ?? []).length === 0).toBe(true);
    expect((await call(u, "GET", "/v1/me/state")).body.profile.preferred_name).toBe("Sam");
  });
});
