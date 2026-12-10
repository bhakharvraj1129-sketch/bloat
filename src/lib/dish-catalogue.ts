import { normalizeRecordedIngredient } from "./food-keywords";

// Dish-name suggestions for typing a meal (v4.6 P1, owner's brief of 9 Dec 2026).
//
// Provenance and licence: every name and alternative spelling below was written for Bloat Buddy by
// the project. Nothing is copied from a food database, a recipe site or a nutrition table, and no
// entry says what a dish contains, how healthy it is or whether it causes bloating. Dish names are
// common words; the list itself is project content. It has not been reviewed by a dietitian. Food
// groups still come only from the ingredients the person records (food-keywords.ts).
//
// Keys never change, so a meal saved with an earlier version still points to the same dish. The
// version is stored with each meal that used a suggestion (dish_catalogue_version).
export const DISH_CATALOGUE_VERSION = "dish-names-v2";
export const DISH_CATALOGUE_PROVENANCE = {
  author: "Bloat Buddy project",
  licence: "Project content. No third-party data.",
  reviewed: false,
  contains: "Dish names and alternative spellings only: no ingredients, nutrition or health claims.",
} as const;

type Dish = { key: string; name: string; aliases: readonly string[]; country: "IN" | "US" | "CA"; added: "v1" | "v2"; hints?: readonly string[] };

// v1 entries keep their hints field as stored; it is not used anywhere (no ingredient is pre-filled).
const dishes: readonly Dish[] = [
  { key: "dal-tadka", name: "Dal tadka", aliases: ["dhal tadka", "tadka dal", "dal tarka", "daal tadka", "dal fry"], country: "IN", added: "v1", hints: ["lentils"] },
  { key: "dal-makhani", name: "Dal makhani", aliases: ["daal makhani", "dal makhni", "maa ki dal"], country: "IN", added: "v1", hints: ["urad dal", "cream"] },
  { key: "chana-masala", name: "Chana masala", aliases: ["chole", "channa masala", "chhole", "chole masala"], country: "IN", added: "v1", hints: ["chickpeas"] },
  { key: "masala-dosa", name: "Masala dosa", aliases: ["dosa", "dosai", "dosay", "masala dosai"], country: "IN", added: "v1", hints: ["rice", "urad dal", "potato"] },
  { key: "jain-pav-bhaji", name: "Jain pav bhaji", aliases: ["pav bhaji jain", "jain pao bhaji"], country: "IN", added: "v1", hints: ["peas", "tomato"] },
  { key: "pav-bhaji", name: "Pav bhaji", aliases: ["pao bhaji", "pau bhaji", "paav bhaji"], country: "IN", added: "v1", hints: ["peas", "garlic", "onion"] },
  { key: "poutine", name: "Poutine", aliases: ["fries and gravy", "poutin"], country: "CA", added: "v1", hints: ["cheese curds", "gravy"] },
  { key: "burrito", name: "Burrito", aliases: ["burrito bowl", "bean burrito"], country: "US", added: "v1", hints: ["beans", "onion", "cheese"] },
  { key: "clam-chowder", name: "Clam chowder", aliases: ["new england chowder", "clam chowda"], country: "US", added: "v1", hints: ["milk", "clam"] },
  { key: "caesar-salad", name: "Caesar salad", aliases: ["cesar salad"], country: "US", added: "v1", hints: ["garlic", "parmesan"] },
  // v2: names and everyday spellings only, including Hinglish ones.
  { key: "rajma-chawal", name: "Rajma chawal", aliases: ["rajma rice", "rajma chaval", "rajma"], country: "IN", added: "v2" },
  { key: "dal-chawal", name: "Dal chawal", aliases: ["dal rice", "daal chawal", "dal bhat", "dal bhaat"], country: "IN", added: "v2" },
  { key: "aloo-paratha", name: "Aloo paratha", aliases: ["alu paratha", "aloo parantha", "aloo ka paratha"], country: "IN", added: "v2" },
  { key: "chole-bhature", name: "Chole bhature", aliases: ["chhole bhature", "chole bhatura", "chana bhatura"], country: "IN", added: "v2" },
  { key: "poha", name: "Poha", aliases: ["pohe", "kanda poha", "aval"], country: "IN", added: "v2" },
  { key: "upma", name: "Upma", aliases: ["uppuma", "rava upma", "suji upma"], country: "IN", added: "v2" },
  { key: "idli-sambar", name: "Idli sambar", aliases: ["idli", "idly", "idli sambhar"], country: "IN", added: "v2" },
  { key: "khichdi", name: "Khichdi", aliases: ["khichri", "kichdi", "khichadi"], country: "IN", added: "v2" },
  { key: "veg-biryani", name: "Vegetable biryani", aliases: ["veg biryani", "veg biriyani", "subz biryani"], country: "IN", added: "v2" },
  { key: "chicken-biryani", name: "Chicken biryani", aliases: ["chicken biriyani", "murgh biryani"], country: "IN", added: "v2" },
  { key: "paneer-butter-masala", name: "Paneer butter masala", aliases: ["paneer makhani", "butter paneer", "paneer makhanwala"], country: "IN", added: "v2" },
  { key: "palak-paneer", name: "Palak paneer", aliases: ["saag paneer", "paalak paneer"], country: "IN", added: "v2" },
  { key: "aloo-gobi", name: "Aloo gobi", aliases: ["alu gobi", "aloo gobhi", "gobi aloo"], country: "IN", added: "v2" },
  { key: "curd-rice", name: "Curd rice", aliases: ["dahi chawal", "thayir sadam", "dahi rice"], country: "IN", added: "v2" },
  { key: "masala-chai", name: "Masala chai", aliases: ["chai", "cutting chai", "adrak chai"], country: "IN", added: "v2" },
  { key: "mac-and-cheese", name: "Mac and cheese", aliases: ["macaroni and cheese", "mac n cheese", "mac & cheese"], country: "US", added: "v2" },
  { key: "grilled-cheese", name: "Grilled cheese sandwich", aliases: ["grilled cheese", "cheese toastie"], country: "US", added: "v2" },
  { key: "chicken-noodle-soup", name: "Chicken noodle soup", aliases: ["chicken soup", "noodle soup"], country: "US", added: "v2" },
  { key: "pancakes", name: "Pancakes", aliases: ["flapjacks", "hotcakes", "pancake"], country: "US", added: "v2" },
  { key: "butter-tart", name: "Butter tart", aliases: ["butter tarts"], country: "CA", added: "v2" },
];

export function catalogueDish(key: string) {
  return dishes.find((dish) => dish.key === key);
}

/** Lower-case letters and digits only, single spaces; "&" reads as "and". Shared with the FoodData Central name search. */
export const plainText = (text: string) => normalizeRecordedIngredient(text).replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const plain = plainText;

/** Spelling folded so everyday variants meet: "daal"/"dal", "chhole"/"chole", "chawal"/"chaval", "dhal"/"dal". */
export function foldSpelling(text: string): string {
  return plain(text).replace(/ee/g, "i").replace(/oo/g, "u").replace(/w/g, "v").replace(/ph/g, "f").replace(/q/g, "k")
    .replace(/([bdgkpt])h/g, "$1").replace(/([a-z])\1+/g, "$1");
}

/** Optimal string alignment distance (one swap of neighbours counts as one edit). */
function distance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

/** Typos allowed: none under 4 letters, one up to 6, two from 7. */
const allowedTypos = (length: number) => (length < 4 ? 0 : length <= 6 ? 1 : 2);

function rank(query: string, terms: readonly string[], typos: number): number {
  if (terms.some((term) => term === query)) return 30;
  if (terms.some((term) => term.startsWith(query))) return 20;
  if (terms.some((term) => term.includes(query))) return 10;
  if (!typos) return 0;
  // A typo: close to a whole name or one of its words, or to the start of one while still typing.
  const near = (word: string) => distance(query, word, typos) <= typos || (word.length > query.length && distance(query, word.slice(0, query.length), typos) <= typos);
  return terms.some((term) => [term, ...term.split(" ")].some(near)) ? 5 : 0;
}

export function catalogueMatches(text: string, country: string, cuisines: readonly string[] = []) {
  const typed = plain(text);
  const folded = foldSpelling(text);
  if (typed.length < 2) return [];
  const regional = country === "IN" || cuisines.some((cuisine) => /indian|south[ _-]asian/i.test(cuisine));
  const letters = folded.replace(/ /g, "").length;
  const typos = allowedTypos(letters);
  return dishes.flatMap((dish) => {
    const names = [dish.name, ...dish.aliases];
    // Folding can shorten a word ("zzz" becomes "z"), so a folded query needs two letters of its own.
    const score = Math.max(rank(typed, names.map(plain), 0), letters < 2 ? 0 : rank(folded, names.map(foldSpelling), typos));
    if (!score) return [];
    return [{ dish, rank: score + Number(dish.country === country || (dish.country === "IN" && regional)) }];
  }).sort((a, b) => b.rank - a.rank || a.dish.name.localeCompare(b.dish.name)).slice(0, 4).map((result) => result.dish);
}
