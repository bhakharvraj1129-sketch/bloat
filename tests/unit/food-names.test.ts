import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import data from "@content/food-names/fdc-names.json";
import { catalogueMatches, DISH_CATALOGUE_VERSION, plainText } from "@/lib/dish-catalogue";
import { FDC_ATTRIBUTION, FDC_KEY_PREFIX, FDC_NAMES_VERSION, fdcQueryOk, nameKey, suggestionGroups } from "@/lib/food-names";
import { recentFoods } from "@/lib/domain/recent-foods";
import { BANNED_PHRASES } from "@/lib/wording";
import { catalogueEntry, FDC_META, foodName, searchFoodNames } from "@/server/food-names";

// D56 (owner, 10 Dec 2026): USDA FoodData Central names, names only, with attribution and dataset
// version, in a local indexed list. Direct tests for provenance, autocomplete, cuisine ordering and
// recent food selection.
const ROOT = path.resolve(__dirname, "../..");
const names = data.names as Array<[number, string, string]>;

describe("D56 provenance: what the FoodData Central list holds and where it came from", () => {
  it("names the source, licence, citation and both dataset releases with their file checksums", () => {
    expect(FDC_META.version).toBe(FDC_NAMES_VERSION);
    expect(FDC_META.source).toBe("USDA FoodData Central");
    expect(FDC_META.licence).toBe("CC0 1.0 Universal (public domain)");
    expect(FDC_META.citation).toContain("Agricultural Research Service. FoodData Central");
    expect(FDC_META.sources.map((s) => [s.code, s.dataset, s.release])).toEqual([
      ["S", "Survey Foods (FNDDS 2021-2023)", "2024-10-31"],
      ["F", "Foundation Foods", "2026-10-29"],
    ]);
    for (const s of FDC_META.sources) {
      expect(s.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(s.kept).toBeGreaterThan(0);
      expect(s.kept).toBeLessThanOrEqual(s.published_count);
    }
    // Every kept or left-out entry is accounted for.
    const leftOut = Object.values(FDC_META.left_out).reduce((a, b) => a + b, 0);
    expect(FDC_META.sources.reduce((a, s) => a + s.kept, 0)).toBe(names.length);
    expect(FDC_META.sources.reduce((a, s) => a + s.published_count, 0)).toBe(names.length + leftOut);
    expect(FDC_ATTRIBUTION).toBe("Food names from USDA FoodData Central, public domain (CC0 1.0).");
  });

  it("holds names and ids only: no nutrient, portion, ingredient or category value", () => {
    expect(Object.keys(data).sort()).toEqual(["meta", "names"]);
    for (const entry of names) {
      expect(entry).toHaveLength(3);
      const [id, name, dataset] = entry;
      expect(Number.isInteger(id)).toBe(true);
      expect(typeof name).toBe("string");
      expect(["S", "F"]).toContain(dataset);
    }
    const raw = readFileSync(path.join(ROOT, "content/food-names/fdc-names.json"), "utf8");
    expect(raw).not.toMatch(/"(foodNutrients|nutrient|amount|unitName|foodPortions|inputFoods|ingredients|wweiaFoodCategory|foodCategory)"/);
  });

  it("each name is there once, and none is left in a form the rules leave out", () => {
    const keys = names.map(([, name]) => plainText(name));
    expect(new Set(keys).size).toBe(keys.length);
    const ids = names.map(([id]) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, name] of names) {
      expect(name, name).not.toMatch(/NS as to|\bNFS\b/); // unspecified-detail entries left out; ", NFS" removed
      expect(name, name).not.toMatch(/\([^)]*[A-Z][^)]*\)/); // product or brand names in brackets left out
      expect(name, name).not.toMatch(/^(Infant formula|Baby food|Milk, human)/i); // infant foods left out: an adult diary
      expect(name, name).not.toMatch(/as ingredient\b|for use with vegetables/); // recipe parts (the FNDDS group "Not included in a food category") left out
      expect(name, name).not.toMatch(/\bcalories?\b|\bkcal\b/i); // energy wording left out (Q104)
      for (const phrase of [...BANNED_PHRASES, "clinically", "validated"]) {
        expect(new RegExp(`\\b${phrase}\\b`, "i").test(name), `${name}: ${phrase}`).toBe(false);
      }
    }
  });

  it("the build script records the same version, and the app never downloads the list", () => {
    expect(readFileSync(path.join(ROOT, "scripts/build-fdc-names.py"), "utf8")).toContain('VERSION = f"fdc-survey-{SURVEY[\'release\']}+foundation-{FOUNDATION[\'release\']}"');
    expect(FDC_NAMES_VERSION).toBe("fdc-survey-2024-10-31+foundation-2026-10-29");
    // Only server code reads the list; the client file knows the version and attribution, not the names.
    expect(readFileSync(path.join(ROOT, "src/lib/food-names.ts"), "utf8")).not.toMatch(/from "[^"]*fdc-names/);
    expect(readFileSync(path.join(ROOT, "src/components/today/meal.tsx"), "utf8")).not.toMatch(/from "[^"]*(fdc-names|@\/server\/)/);
    expect(readFileSync(path.join(ROOT, "src/server/food-names.ts"), "utf8")).toMatch(/^import "server-only";/);
  });

  it("a chosen name is found again by its key, with the version stored beside it", () => {
    const lentil = searchFoodNames("lentil curry")[0]!;
    expect(lentil).toEqual({ key: "fdc-2707431", name: "Lentil curry" });
    expect(catalogueEntry(lentil.key)).toEqual({ key: "fdc-2707431", name: "Lentil curry", version: FDC_NAMES_VERSION });
    expect(foodName("fdc-2707431")?.fdcId).toBe(2707431);
    expect(catalogueEntry("dal-chawal")).toEqual({ key: "dal-chawal", name: "Dal chawal", version: DISH_CATALOGUE_VERSION });
    expect(catalogueEntry("fdc-1")).toBeUndefined();
    expect(catalogueEntry("not-a-dish")).toBeUndefined();
    expect(lentil.key.startsWith(FDC_KEY_PREFIX)).toBe(true);
    expect(lentil.key.length).toBeLessThanOrEqual(60); // the API's limit for catalogue_key
  });
});

describe("D56 autocomplete over the FoodData Central names", () => {
  const found = (q: string) => searchFoodNames(q).map((f) => f.name);

  it("the whole name first, then names that start with the text; at most four", () => {
    expect(found("lentil curry")).toEqual(["Lentil curry", "Lentil curry with rice"]);
    expect(found("chicken curry")[0]).toBe("Chicken curry");
    expect(found("pancake")[0]).toBe("Pancakes");
    expect(found("ch")).toHaveLength(4);
    expect(searchFoodNames("ch", 2)).toHaveLength(2);
  });

  it("typed words match in any order at the start of a word", () => {
    expect(found("rice white").every((n) => /\brice\b/i.test(n) && /\bwhite\b/i.test(n))).toBe(true);
    expect(found("white rice").every((n) => /\bwhite\b/i.test(n) && /\brice\b/i.test(n))).toBe(true);
    expect(found("roti")[0]).toBe("Bread, chappatti or roti");
  });

  it("spelling folding works as for the dish names: daal finds Dal", () => {
    expect(found("dal")).toEqual(["Dal"]);
    expect(found("daal")).toEqual(["Dal"]);
    expect(found("Palak")).toEqual(["Palak Paneer"]);
  });

  it("too little text, or nothing that matches, gives nothing; no claim of complete Indian coverage", () => {
    expect(searchFoodNames("")).toEqual([]);
    expect(searchFoodNames("d")).toEqual([]);
    expect(searchFoodNames("zzzz")).toEqual([]);
    expect(fdcQueryOk("d")).toBe(false);
    expect(fdcQueryOk("da")).toBe(true);
    expect(fdcQueryOk("x".repeat(121))).toBe(false);
    // Not every Indian dish is in the US list; Bloat Buddy's own names and the person's typing cover the rest.
    expect(searchFoodNames("masala dosa")).toEqual([]);
    expect(catalogueMatches("masala dosa", "IN").map((d) => d.key)).toContain("masala-dosa");
  });
});

describe("D56 suggestion order: Bloat Buddy's dish names, then FoodData Central names, never repeating a quick pick", () => {
  it("cuisine ordering: the person's country, or an Indian cuisine, puts those dishes first among equal matches", () => {
    const first = (country: string, cuisines: string[] = []) => catalogueMatches("chi", country, cuisines)[0]?.name;
    expect(first("US")).toBe("Chicken noodle soup");
    expect(first("IN")).toBe("Chicken biryani");
    expect(first("US", ["indian"])).toBe("Chicken biryani"); // both get the lift; alphabetical among equals
    expect(first("CA")).toBe("Chicken biryani"); // no lift for either: alphabetical
  });

  it("the dish names come first; a FoodData Central name already shown, or among recent and saved foods, is left out", () => {
    const groups = suggestionGroups({
      project: [{ key: "dal-tadka", name: "Dal tadka" }, { key: "dal-chawal", name: "Dal chawal" }],
      fdc: [{ key: "fdc-1", name: "Dal" }, { key: "fdc-2", name: "Daal tadka" }, { key: "fdc-3", name: "Lentil curry" }],
      shown: ["dal"],
    });
    expect(groups.project.map((d) => d.name)).toEqual(["Dal tadka", "Dal chawal"]);
    // "Dal" is a recent food (a quick pick of its own); "Daal tadka" folds to the same name as "Dal tadka".
    expect(groups.fdc.map((d) => d.name)).toEqual(["Lentil curry"]);
    expect(nameKey("Daal Tadka")).toBe(nameKey("dal tadka"));
  });

  it("each group holds at most four", () => {
    const many = (prefix: string) => Array.from({ length: 9 }, (_, i) => ({ key: `${prefix}${i}`, name: `${prefix} ${i}` }));
    const groups = suggestionGroups({ project: many("dish"), fdc: many("food"), shown: [] });
    expect(groups.project).toHaveLength(4);
    expect(groups.fdc).toHaveLength(4);
  });
});

describe("recent food selection (Add meal quick picks)", () => {
  const NY = [{ effective_from: "2026-01-01", zone: "America/New_York" }];
  const meal = (iso: string, dish_text: string, items: string[] = []) => ({ eaten_at: iso, dish_text, meal_items: items.map((name) => ({ name })) });

  it("only the last 30 days count, newest first, each name once", () => {
    const meals = [
      meal("2026-10-01T16:00:00Z", "Old soup"), // more than 30 days before 10 Nov
      meal("2026-11-01T16:00:00Z", "Rajma chawal"),
      meal("2026-11-05T16:00:00Z", "Poha"),
      meal("2026-11-08T16:00:00Z", "Rajma chawal"),
      meal("2026-11-09T16:00:00Z", "Toast"),
    ];
    const r = recentFoods(meals, "2026-11-10", NY);
    expect(r.latest).toEqual(["Toast", "Rajma chawal", "Poha"]);
    expect(r.frequent).toEqual(["Rajma chawal", "Poha", "Toast"]); // most often first, ties alphabetical
    expect([...r.latest, ...r.frequent]).not.toContain("Old soup");
  });

  it("the day a meal counts for follows the person's time zone at the 30-day edge", () => {
    // 11 Oct 03:30 UTC is still 10 Oct in New York: 31 days before 10 Nov, so it is left out.
    const r = recentFoods([meal("2026-10-11T03:30:00Z", "Late dal"), meal("2026-10-11T05:00:00Z", "Early idli")], "2026-11-10", NY);
    expect(r.latest).toEqual(["Early idli"]);
  });

  it("item names are offered newest first, each once, at most eight; at most five meal names", () => {
    const meals = Array.from({ length: 10 }, (_, i) => meal(`2026-11-0${Math.min(i, 9)}T1${i % 10}:00:00Z`.replace("2026-11-00", "2026-11-01"), `Meal ${i}`, [`Item ${i}`, "Rice"]));
    const r = recentFoods(meals, "2026-11-10", NY);
    expect(r.items).toHaveLength(8);
    expect(r.items[0]).toBe("Item 9");
    expect(r.items.filter((n) => n === "Rice")).toHaveLength(1);
    expect(r.latest).toHaveLength(5);
    expect(r.frequent).toHaveLength(5);
  });

  it("meals given in any order give the same lists", () => {
    const meals = [meal("2026-11-09T16:00:00Z", "B"), meal("2026-11-02T16:00:00Z", "A"), meal("2026-11-05T16:00:00Z", "C")];
    expect(recentFoods(meals, "2026-11-10", NY)).toEqual(recentFoods([...meals].reverse(), "2026-11-10", NY));
    expect(recentFoods(meals, "2026-11-10", NY).latest).toEqual(["B", "C", "A"]);
  });
});
