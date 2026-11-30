"use client";
import { useState } from "react";
import { Button, Caption, Label, Segmented } from "@/components/ui";
import { foodTags } from "@/lib/registry";

export type GroupAnswer = "had" | "didnt_have" | "not_sure";
const OPTIONS: Array<{ value: GroupAnswer; label: string }> = [{ value: "had", label: "Had" }, { value: "didnt_have", label: "Didn't have" }, { value: "not_sure", label: "Not sure" }];

/**
 * Food groups by hand (D30). Every group starts unanswered and stays unknown unless the person taps an answer;
 * tapping the chosen answer again clears it. Nothing is ever filled in as "Didn't have".
 */
export function FoodGroupsField({ value, onChange }: { value: Record<string, GroupAnswer>; onChange: (v: Record<string, GroupAnswer>) => void }) {
  const [open, setOpen] = useState(Object.keys(value).length > 0);
  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>Add food groups (optional)</Button>;
  const set = (id: string, a: GroupAnswer) => {
    const next = { ...value };
    if (next[id] === a) delete next[id]; else next[id] = a;
    onChange(next);
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="contents"><Label>Food groups (optional)</Label></legend>
      <Caption>Mark only what you know. Groups you leave alone stay unknown, not &quot;didn&apos;t have&quot;.</Caption>
      <ul className="flex flex-col gap-3">
        {foodTags.map((t) => (
          <li key={t.id} className="flex flex-col gap-2 rounded-lg border border-line p-3">
            <p className="t-body-strong">{t.label}</p>
            <Segmented label={t.label} value={value[t.id] ?? null} onChange={(v) => set(t.id, v)} options={OPTIONS} />
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export const groupsBody = (v: Record<string, GroupAnswer>) => Object.entries(v).map(([food_group, answer]) => ({ food_group, answer }));
