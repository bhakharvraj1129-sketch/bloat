import { expect, type Page } from "@playwright/test";

/**
 * Closing a sheet removes its history entry with history.back() a moment later (src/lib/client/nav.ts). A page
 * load started before that step has finished is cancelled by it (net::ERR_ABORTED; reproduced 29 Nov 2026:
 * 4 of 20 loads with the old "dialog gone + network idle" wait, 0 of 20 with this one). Wait, with a time
 * limit, until no sheet is open and the sheet's entry is gone, as the app itself does (sheetsSettled()).
 */
export async function sheetHistorySettled(page: Page) {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.waitForFunction(() => !(history.state && (history.state as Record<string, unknown>).bloatSheet), null, { timeout: 5_000 });
}
