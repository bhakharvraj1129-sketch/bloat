// Password recovery by email, end to end with local mail capture (Mailpit in the local Supabase stack).
// Needs a server with BLOAT_SIGN_IN_METHOD=password and BLOAT_PASSWORD_RESET=1 (E2E_PASSWORD_RESET=1).
// Real delivery from a configured sender is a separate, hosted check that has not been done.
import { expect, test } from "@playwright/test";
import { onboarded } from "../api/helpers";

const MAIL = process.env.E2E_MAIL_URL ?? "http://127.0.0.1:54324";
const ON = process.env.E2E_PASSWORD_RESET === "1";

async function latestLink(to: string, since: number): Promise<string | null> {
  for (let i = 0; i < 30; i++) {
    const list = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json().catch(() => null);
    const msg = (list?.messages ?? []).find((m: { Created: string }) => Date.parse(m.Created) >= since - 1000);
    if (msg) {
      const full = await (await fetch(`${MAIL}/api/v1/message/${msg.ID}`)).json();
      const href = /href="([^"]*\/auth\/confirm[^"]*)"/.exec(full.HTML ?? "")?.[1];
      if (href) return href.replace(/&amp;/g, "&");
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

test.describe("Password recovery (local mail capture)", () => {
  test.skip(!ON, "needs a server with BLOAT_PASSWORD_RESET=1 and password sign-in");

  test("reset link → new password → sign in with it; the link works once; unknown addresses get the same answer", async ({ page, baseURL }) => {
    const u = await onboarded();
    const since = Date.now();
    await page.goto("/sign-in");
    await page.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await page.getByLabel("Email").fill(u.email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/a link to choose a new password is on its way/)).toBeVisible();
    const link = await latestLink(u.email, since);
    expect(link, "reset email captured").toBeTruthy();
    const local = new URL(link!); const target = `${baseURL}${local.pathname}${local.search}`;
    await page.goto(target);
    await expect(page).toHaveURL(/\/sign-in\/reset$/);
    await expect(page.getByLabel("Email")).toHaveValue(u.email);
    await page.locator('input[autocomplete="new-password"]').nth(0).fill("short");
    await page.locator('input[autocomplete="new-password"]').nth(1).fill("short");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page.locator("#np-msg")).not.toBeEmpty();
    await page.locator('input[autocomplete="new-password"]').nth(0).fill("a-brand-new-password");
    await page.locator('input[autocomplete="new-password"]').nth(1).fill("a-brand-new-password");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page.getByText("Password saved. You're signed in on this device.")).toBeVisible();

    await page.context().clearCookies();
    await page.goto(target);
    await expect(page).toHaveURL(/\/sign-in\/link-expired\?type=recovery/);
    await expect(page.getByRole("heading", { name: "This link has expired or was already used" })).toBeVisible();

    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(u.email);
    await page.getByLabel("Password", { exact: true }).fill("a-brand-new-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/(today|setup)/, { timeout: 20000 });

    const nobody = `nobody-${Date.now()}@example.com`;
    await page.context().clearCookies();
    await page.goto("/sign-in/forgot");
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await page.getByLabel("Email").fill(nobody);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/a link to choose a new password is on its way/)).toBeVisible();
    expect(await latestLink(nobody, Date.now() - 5000)).toBeNull();
  });
});
