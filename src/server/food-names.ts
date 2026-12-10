import "server-only";
import data from "@content/food-names/fdc-names.json";
import { foldSpelling, plainText, catalogueDish, DISH_CATALOGUE_VERSION } from "@/lib/dish-catalogue";
import { FDC_KEY_PREFIX, FDC_NAMES_VERSION, type FoodName } from "@/lib/food-names";

// The local, indexed list of USDA FoodData Central food names (D56). Built by scripts/build-fdc-names.py
// from the two published datasets named in its meta block; names and ids only. See
// docs/upgrade-2026-12/food-catalogue.md for the rules and what was left out.

type Entry = { key: string; fdcId: number; name: string; dataset: string; plain: string; words: string[]; folded: string[] };
type Index = { entries: Entry[]; byKey: Map<string, Entry>; byStart: Map<string, Set<number>> };

export const FDC_META = data.meta;
let built: Index | null = null;

/** Every word's first two letters, plain and folded, point to the entries that have it. Built once per server. */
function index(): Index {
  if (built) return built;
  const entries: Entry[] = [];
  const byKey = new Map<string, Entry>();
  const byStart = new Map<string, Set<number>>();
  for (const [fdcId, name, dataset] of data.names as Array<[number, string, string]>) {
    const plain = plainText(name);
    const entry: Entry = { key: `${FDC_KEY_PREFIX}${fdcId}`, fdcId, name, dataset, plain, words: plain.split(" "), folded: foldSpelling(name).split(" ") };
    const at = entries.push(entry) - 1;
    byKey.set(entry.key, entry);
    for (const word of [...entry.words, ...entry.folded]) {
      const start = word.slice(0, 2);
      if (!byStart.has(start)) byStart.set(start, new Set());
      byStart.get(start)!.add(at);
    }
  }
  built = { entries, byKey, byStart };
  return built;
}

/**
 * Names that contain every typed word at the start of one of their words, in any order ("white rice"
 * finds "Rice, white, cooked"). Spelling folding as for the dish names ("daal" finds "Dal"). Ranked:
 * the whole name, then a name that starts with the text, then one whose first word starts with the
 * first typed word, then the rest; shorter names first, then alphabetical.
 */
export function searchFoodNames(text: string, limit = 4): FoodName[] {
  const typed = plainText(text).split(" ").filter(Boolean);
  const folded = foldSpelling(text).split(" ").filter(Boolean);
  if (!typed.length || typed.join(" ").length < 2) return [];
  const { entries, byStart } = index();
  const candidates = new Set<number>([...(byStart.get(typed[0]!.slice(0, 2)) ?? []), ...(byStart.get((folded[0] ?? "").slice(0, 2)) ?? [])]);
  const query = typed.join(" ");
  const foldedQuery = folded.join(" ");
  const found: Array<{ entry: Entry; rank: number }> = [];
  for (const at of candidates) {
    const entry = entries[at]!;
    const every = typed.every((word, i) => entry.words.some((w) => w.startsWith(word)) || entry.folded.some((w) => w.startsWith(folded[i] ?? word)));
    if (!every) continue;
    const joinedFolded = entry.folded.join(" ");
    const rank = entry.plain === query || joinedFolded === foldedQuery ? 4
      : entry.plain.startsWith(query) || joinedFolded.startsWith(foldedQuery) ? 3
      : entry.words[0]!.startsWith(typed[0]!) || entry.folded[0]!.startsWith(folded[0] ?? "") ? 2 : 1;
    found.push({ entry, rank });
  }
  return found
    .sort((a, b) => b.rank - a.rank || a.entry.name.length - b.entry.name.length || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit)
    .map(({ entry }) => ({ key: entry.key, name: entry.name }));
}

export function foodName(key: string) {
  return key.startsWith(FDC_KEY_PREFIX) ? index().byKey.get(key) : undefined;
}

/**
 * A chosen name from either list, with the version stored alongside it. Bloat Buddy's own dish names
 * keep their keys and version; FoodData Central names are "fdc-" and the FoodData Central id.
 */
export function catalogueEntry(key: string): { key: string; name: string; version: string } | undefined {
  const dish = catalogueDish(key);
  if (dish) return { key: dish.key, name: dish.name, version: DISH_CATALOGUE_VERSION };
  const food = foodName(key);
  if (food) return { key: food.key, name: food.name, version: FDC_NAMES_VERSION };
  return undefined;
}
