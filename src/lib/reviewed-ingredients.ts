import { normalizeRecordedIngredient } from "./food-keywords";

const reference = [
  { name: "onion", group: "TAG-03", aliases: ["onions", "red onion", "white onion", "yellow onion", "pyaz", "pyaaz", "onion powder"], note: "Onion contains fructans, which some people find hard to digest.", source: "Monash University" },
  { name: "garlic", group: "TAG-03", aliases: ["garlic cloves", "garlic powder", "lahsun", "lehsun"], note: "Garlic contains fructans, which some people find hard to digest.", source: "Monash University" },
  { name: "milk", group: "TAG-01", aliases: ["cow milk", "cow's milk", "whole milk", "doodh"], note: "Milk contains lactose. Some people have difficulty digesting it.", source: "NIDDK" },
  { name: "lentils", group: "TAG-04", aliases: ["lentil", "masoor", "masoor dal"], note: "Lentils contain carbohydrates that can contribute to gas for some people.", source: "NIDDK and NHS" },
  { name: "chickpeas", group: "TAG-04", aliases: ["chickpea", "garbanzo beans", "garbanzos"], note: "Chickpeas contain carbohydrates that can contribute to gas for some people.", source: "NIDDK and NHS" },
] as const;

export function reviewedIngredient(value: string) {
  const normalized = normalizeRecordedIngredient(value);
  return reference.find(({ name, aliases }) => name === normalized || aliases.some((alias) => alias === normalized));
}
