import { foldSpelling, plainText } from "./dish-catalogue";

// Food names from USDA FoodData Central (D56, owner's decision of 10 Dec 2026). Client-safe part: the
// version, the attribution and the rule that puts the suggestion groups together. The list itself is
// server only (src/server/food-names.ts reads content/food-names/fdc-names.json), so it never enters
// the app's download.
//
// Names only. A name never fills in ingredients, food groups, portions or nutrients, and it never
// decides anything about a meal: food groups still come only from the ingredients the person records.

/** Stored with each meal or item that used one of these names (dish_catalogue_version / catalogue_version). */
export const FDC_NAMES_VERSION = "fdc-survey-2024-10-31+foundation-2026-10-29";
export const FDC_KEY_PREFIX = "fdc-";
export const FDC_ATTRIBUTION = "Food names from USDA FoodData Central, public domain (CC0 1.0).";
export const FDC_URL = "https://fdc.nal.usda.gov/";

export type FoodName = { key: string; name: string };

/** One way of writing a name, so that the same name from two lists is shown once. */
export const nameKey = (name: string) => foldSpelling(name);

/**
 * The suggestion groups under the meal name, in order:
 * 1. Bloat Buddy's own dish names (already ordered by match, then the person's country or cuisine), up to 4.
 * 2. FoodData Central names, up to 4, leaving out any name already shown above or among the person's
 *    recent and saved foods, which stay as quick picks of their own.
 */
export function suggestionGroups(input: { project: readonly FoodName[]; fdc: readonly FoodName[]; shown: readonly string[] }, limit = 4) {
  const seen = new Set(input.shown.map(nameKey));
  const project: FoodName[] = [];
  for (const dish of input.project) {
    if (project.length >= limit || seen.has(nameKey(dish.name))) continue;
    seen.add(nameKey(dish.name));
    project.push(dish);
  }
  const fdc: FoodName[] = [];
  for (const food of input.fdc) {
    if (fdc.length >= limit || seen.has(nameKey(food.name))) continue;
    seen.add(nameKey(food.name));
    fdc.push(food);
  }
  return { project, fdc };
}

/** Whether a typed text is long enough to look up. Shorter text shows no FoodData Central names. */
export const fdcQueryOk = (text: string) => plainText(text).length >= 2 && text.trim().length <= 120;
