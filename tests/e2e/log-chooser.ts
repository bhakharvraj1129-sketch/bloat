import { expect, type Page } from "@playwright/test";

/**
 * Opens a log sheet by the name it has in "What do you want to log?".
 *
 * Silver (DECISIONS.md choice 54): where "Log something" (the sidebar on computers) or "Add entry" (History's chosen
 * day and the day page) is on screen, the chooser is used as before. On Today on a phone, logging starts from Today itself: the
 * episode button ("I feel bloated", or "Bloating ongoing" while an episode is open) and the quick tiles.
 */
export async function chooseLog(page: Page, name: string | RegExp) {
  const chooser = page.getByRole("button", { name: "Log something", exact: true }).or(page.getByRole("link", { name: "Add entry", exact: true })).first();
  const episode = page.locator("#episode");
  await expect(chooser.or(episode).first()).toBeVisible();
  if (await chooser.isVisible()) {
    await chooser.click();
    await page.getByRole("dialog", { name: "What do you want to log?" })
      .getByRole("button", { name, exact: typeof name === "string" }).click();
    return;
  }
  const text = typeof name === "string" ? name : name.source;
  const tile = (label: string) => page.locator(".s-quick").getByRole("button", { name: label, exact: true });
  if (/Meal/.test(text)) return tile("Meal").click();
  if (/Activity/.test(text)) return tile("Activity").click();
  if (/Exercise/.test(text)) return tile("Exercise").click();
  if (/Bowel/.test(text)) return tile("Bowel").click();
  if (/Bloating|bloated/.test(text)) return episode.click();
  throw new Error(`chooseLog: no Today control for ${text}`);
}
