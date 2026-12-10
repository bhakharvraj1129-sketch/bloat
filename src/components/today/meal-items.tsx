"use client";

import { Plus } from "lucide-react";
import { Button, Caption, Chip, ChipGroup, Segmented, inputClass } from "@/components/ui";
import { options, question } from "@/lib/registry";
import { NamedIngredients, type NamedIngredient } from "./named-ingredients";

/**
 * Several items in one meal (brief of 10 Dec 2026, section 6c). Each item has its own name, portion and
 * preparation (ML-13); on Pro it can also hold its own ingredient answers. Anything left blank is sent
 * as not answered, never as "no".
 */
export type MealItemDraft = { key: string; name: string; portion: string | null; preparation: string[]; ingredients: NamedIngredient[] };
export type SavedMealItem = { id: string; position: number; name: string; portion: string | null; preparation: string[] };

export const MAX_ITEMS = 12;
let counter = 0;
export const newItem = (name = ""): MealItemDraft => ({ key: `item-${++counter}`, name, portion: null, preparation: [], ingredients: [] });

/** The API body for the drafts: blank names are left out; unanswered fields are not sent. */
export function itemsBody(drafts: MealItemDraft[], withIngredients: boolean) {
  return drafts.filter((d) => d.name.trim()).map((d) => ({
    name: d.name.trim(),
    ...(d.portion ? { portion: d.portion } : {}),
    ...(d.preparation.length ? { preparation: d.preparation } : {}),
    ...(withIngredients && d.ingredients.length ? { manual_ingredients: d.ingredients } : {}),
  }));
}

export function preparationText(values: string[]): string {
  return values.map((v) => options("ML-13").find((o) => o.value === v)?.label ?? v).join(", ");
}

/** Not sure stands alone: choosing it clears the others, and choosing another clears it. */
function togglePreparation(current: string[], value: string): string[] {
  if (current.includes(value)) return current.filter((v) => v !== value);
  if (value === "not_sure") return ["not_sure"];
  return [...current.filter((v) => v !== "not_sure"), value];
}

export function MealItemsField({ value, onChange, ingredients, recent = [] }: {
  value: MealItemDraft[]; onChange: (next: MealItemDraft[]) => void; ingredients: boolean; recent?: string[];
}) {
  const named = new Set(value.map((d) => d.name.trim().toLowerCase()));
  const picks = recent.filter((name) => !named.has(name.trim().toLowerCase()));
  // A recent name fills the first empty item, or adds one.
  const pick = (name: string) => {
    const empty = value.find((d) => !d.name.trim());
    if (empty) onChange(value.map((d) => (d.key === empty.key ? { ...d, name } : d)));
    else if (value.length < MAX_ITEMS) onChange([...value, newItem(name)]);
  };
  const portionOptions = options("ML-04");
  const update = (key: string, patch: Partial<MealItemDraft>) => onChange(value.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  return (
    <section aria-label="Items in this meal" className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {value.map((item, index) => {
          const label = item.name.trim() || `Item ${index + 1}`;
          return (
            <li key={item.key} className="flex flex-col gap-3 rounded-[16px] bg-surface p-3 shadow-card" data-meal-item={index + 1}>
              <div className="flex items-center gap-2">
                <label className="grow">
                  <span className="sr-only">{`Item ${index + 1} name`}</span>
                  <input className={inputClass} maxLength={120} value={item.name} placeholder={`Item ${index + 1}, for example rice`}
                    onChange={(e) => update(item.key, { name: e.target.value })} />
                </label>
                <Button variant="quiet" full={false} aria-label={`Remove ${label}`} onClick={() => onChange(value.filter((d) => d.key !== item.key))}>Remove</Button>
              </div>
              <Segmented label={`Portion of ${label}`} value={item.portion} options={portionOptions}
                onChange={(portion) => update(item.key, { portion: portion === item.portion ? null : portion })} />
              <div className="flex flex-col gap-2">
                <p className="t-caption font-semibold text-ink">{question("ML-13").prompt}</p>
                <ChipGroup label={`${question("ML-13").prompt} ${label}`}>
                  {options("ML-13").map((o) => (
                    <Chip key={o.value} selected={item.preparation.includes(o.value)} onClick={() => update(item.key, { preparation: togglePreparation(item.preparation, o.value) })}>{o.label}</Chip>
                  ))}
                </ChipGroup>
              </div>
              {ingredients && (
                <details className="rounded-lg bg-subtle p-3" open={item.ingredients.length > 0}>
                  <summary className="min-h-11 cursor-pointer font-semibold">{`Ingredients of ${label}`}</summary>
                  <NamedIngredients value={item.ingredients} onChange={(next) => update(item.key, { ingredients: next })} />
                </details>
              )}
            </li>
          );
        })}
      </ul>
      {picks.length > 0 && value.length <= MAX_ITEMS && (
        <div className="flex flex-col gap-2">
          <p className="t-caption font-semibold text-ink">Recent items</p>
          <ChipGroup label="Recent items">{picks.map((name) => <Chip key={name} onClick={() => pick(name)}>{name}</Chip>)}</ChipGroup>
        </div>
      )}
      {value.length < MAX_ITEMS && (
        <Button variant="secondary" full={false} onClick={() => onChange([...value, newItem()])}><Plus size={18} strokeWidth={1.9} aria-hidden />Add another item</Button>
      )}
      <Caption>Portion and how it was made are optional for each item. Blank answers stay unknown.</Caption>
    </section>
  );
}
