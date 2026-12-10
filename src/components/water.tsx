"use client";
// Optional water records (brief of 10 Dec 2026, section 7): an amount in an explicit unit. No target,
// no running total against a goal and no judgement. ACT-17 stays a separate habit tap.
import { useState } from "react";
import { Field, SaveStatus, Segmented, Sheet, inputClass } from "@/components/ui";
import { SaveButton } from "@/components/save-button";
import { FieldMessage } from "@/components/field-message";
import { useSave } from "@/lib/client/hooks";

export type WaterUnit = "ml" | "l";
export const WATER_UNIT_OPTIONS = [{ value: "ml", label: "ml" }, { value: "l", label: "Litres" }];

/** The amount as typed, checked against the same limits the server uses. */
export function waterAmount(text: string, unit: WaterUnit): { amount: number | null; error?: string } {
  const t = text.trim().replace(",", ".");
  if (!t) return { amount: null };
  const n = Number(t);
  if (unit === "ml") return Number.isInteger(n) && n >= 10 && n <= 5000 ? { amount: n } : { amount: null, error: "Use 10 to 5000 ml." };
  return Number.isFinite(n) && n >= 0.01 && n <= 5 && Math.abs(Math.round(n * 100) - n * 100) < 1e-6 ? { amount: n } : { amount: null, error: "Use 0.01 to 5 litres." };
}

export function waterLabel(ml: number, unit: WaterUnit): string {
  return unit === "l" ? `${Number((ml / 1000).toFixed(2))} l` : `${ml} ml`;
}

export function WaterFields({ id, text, unit, onText, onUnit }: { id: string; text: string; unit: WaterUnit; onText: (t: string) => void; onUnit: (u: WaterUnit) => void }) {
  const { error } = waterAmount(text, unit);
  return (
    <div className="flex flex-col gap-2">
      <Field label="Amount"><input className={inputClass} inputMode="decimal" aria-describedby={`${id}-msg`} aria-invalid={!!error || undefined} value={text} onChange={(e) => onText(e.target.value.replace(/[^\d.,]/g, "").slice(0, 6))} /></Field>
      <Segmented label="Unit" value={unit} onChange={(v) => onUnit(v as WaterUnit)} options={WATER_UNIT_OPTIONS} />
      <FieldMessage id={`${id}-msg`} error={error} />
    </div>
  );
}

export type WaterRow = { id: string; date: string; amount_ml: number; entered_unit: WaterUnit; revision: number };

export function WaterEdit({ record, onClose, onSaved }: { record: WaterRow; onClose: () => void; onSaved: () => void }) {
  const [unit, setUnit] = useState<WaterUnit>(record.entered_unit);
  const [text, setText] = useState(record.entered_unit === "l" ? String(record.amount_ml / 1000) : String(record.amount_ml));
  const save = useSave();
  const { amount, error } = waterAmount(text, unit);
  const submit = async () => {
    if (amount === null) return;
    if (await save.run("PATCH", `/v1/water/${record.id}`, { amount, unit }, { ifMatch: record.revision })) onSaved();
  };
  return (
    <Sheet open onOpenChange={(o) => { if (!o) onClose(); }} title="Edit water" dirty={!save.saving && (text !== String(record.entered_unit === "l" ? record.amount_ml / 1000 : record.amount_ml) || unit !== record.entered_unit)}>
      <WaterFields id="water-edit" text={text} unit={unit} onText={setText} onUnit={setUnit} />
      <SaveStatus quiet id="water-edit-status" state={save.state} error={save.error} />
      <SaveButton state={save.state} error={save.error} onSave={submit} disabled={amount === null || !!error} describedBy="water-edit-status"
        onCheck={async () => { if ((await save.check()).ok) onSaved(); }}>Save changes</SaveButton>
    </Sheet>
  );
}
