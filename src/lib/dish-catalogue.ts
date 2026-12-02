import { normalizeRecordedIngredient } from "./food-keywords";

export const DISH_CATALOGUE_VERSION = "dish-names-v1";
const dishes = [
  { key: "dal-tadka", name: "Dal tadka", aliases: ["dhal tadka", "tadka dal", "dal tarka"], country: "IN", hints: ["lentils"] },
  { key: "dal-makhani", name: "Dal makhani", aliases: ["daal makhani"], country: "IN", hints: ["urad dal", "cream"] },
  { key: "chana-masala", name: "Chana masala", aliases: ["chole", "channa masala"], country: "IN", hints: ["chickpeas"] },
  { key: "masala-dosa", name: "Masala dosa", aliases: ["dosa", "dosai", "dosay"], country: "IN", hints: ["rice", "urad dal", "potato"] },
  { key: "jain-pav-bhaji", name: "Jain pav bhaji", aliases: ["pav bhaji jain", "jain pao bhaji"], country: "IN", hints: ["peas", "tomato"] },
  { key: "pav-bhaji", name: "Pav bhaji", aliases: ["pao bhaji", "pau bhaji"], country: "IN", hints: ["peas", "garlic", "onion"] },
  { key: "poutine", name: "Poutine", aliases: ["fries and gravy", "poutin"], country: "CA", hints: ["cheese curds", "gravy"] },
  { key: "burrito", name: "Burrito", aliases: ["burrito bowl", "bean burrito"], country: "US", hints: ["beans", "onion", "cheese"] },
  { key: "clam-chowder", name: "Clam chowder", aliases: ["new england chowder", "clam chowda"], country: "US", hints: ["milk", "clam"] },
  { key: "caesar-salad", name: "Caesar salad", aliases: ["cesar salad"], country: "US", hints: ["garlic", "parmesan"] },
] as const;

export function catalogueDish(key: string) {
  return dishes.find((dish) => dish.key === key);
}

export function catalogueMatches(text: string, country: string, cuisines: readonly string[] = []) {
  const query = normalizeRecordedIngredient(text);
  if (query.length < 2) return [];
  const regional = country === "IN" || cuisines.some((cuisine) => /indian|south[ _-]asian/i.test(cuisine));
  return dishes.flatMap((dish) => {
    const terms = [normalizeRecordedIngredient(dish.name), ...dish.aliases];
    const rank = terms.some((term) => term === query) ? 30 : terms.some((term) => term.startsWith(query)) ? 20 : terms.some((term) => term.includes(query)) ? 10 : 0;
    if (!rank) return [];
    return [{ dish, rank: rank + Number(dish.country === country || (dish.country === "IN" && regional)) }];
  }).sort((a, b) => b.rank - a.rank || a.dish.name.localeCompare(b.dish.name)).slice(0, 4).map((result) => result.dish);
}
