"use client";

import { useState } from "react";
import { Button, Caption, inputClass } from "@/components/ui";
import { normalizeRecordedIngredient } from "@/lib/food-keywords";

export type NamedIngredient = { name: string; answer: "had" | "didnt_have" | "not_sure" };

export function NamedIngredients({ value, onChange, limit = 30 }: { value: NamedIngredient[]; onChange: (next: NamedIngredient[]) => void; limit?: number }) {
  const [draft, setDraft] = useState("");
  const name = draft.trim();
  const duplicate = value.some((item) => normalizeRecordedIngredient(item.name) === normalizeRecordedIngredient(name));
  return (
    <section aria-label="Ingredients" className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {value.map((item, index) => (
          <li key={item.name} className="flex flex-wrap items-center gap-2">
            <span className="min-w-24 grow">{item.name}</span>
            <select className={`${inputClass} w-auto`} aria-label={`Did you have ${item.name}?`} value={item.answer}
              onChange={(event) => onChange(value.map((entry, i) => i === index ? { ...entry, answer: event.target.value as NamedIngredient["answer"] } : entry))}>
              <option value="not_sure">Not sure</option>
              <option value="had">Had</option>
              <option value="didnt_have">Didn’t have</option>
            </select>
            <Button variant="quiet" full={false} aria-label={`Remove ${item.name}`} onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove</Button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input aria-label="Ingredient name" className={inputClass} maxLength={60} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Button full={false} variant="secondary" disabled={!name || duplicate || value.length >= limit}
          onClick={() => { onChange([...value, { name, answer: "had" }]); setDraft(""); }}>Add ingredient</Button>
      </div>
      {duplicate && <Caption>That ingredient is already listed.</Caption>}
    </section>
  );
}
