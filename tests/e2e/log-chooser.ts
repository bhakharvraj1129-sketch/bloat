import type { Page } from "@playwright/test";

export async function chooseLog(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name: "Log something", exact: true }).click();
  await page.getByRole("dialog", { name: "What do you want to log?" })
    .getByRole("button", { name, exact: typeof name === "string" }).click();
}
