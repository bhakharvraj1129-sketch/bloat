"use client";
import { SaveButton } from "@/components/save-button";
import { useState } from "react";
import { Caption, Card, Chip, ErrorState, Field, Label, Loading, SaveStatus, inputClass } from "@/components/ui";
import { QuestionField } from "@/components/question";
import { useLoad, useSave } from "@/lib/client/hooks";
import { useUnsavedGuard } from "@/lib/client/nav";
import { label, options, question } from "@/lib/registry";

type Cond = { condition: string; status?: string | null; year?: number | null };
type Test = { id: string; test: string; date: string | null; result_text: string | null };
type Data = {
  conditions: Cond[]; lactose: { after_dairy: string[] } | null; notes: string | null;
  earlier: { breath_test: string | null; tests: Test[]; family_history: string[] | null };
};
const hc04 = question("HC-04").input.fields as { test: Array<{ value: string; label: string }> };
const hc03 = question("HC-03").input.fields as { breath_test: Array<{ value: string; label: string }>; after_dairy: Array<{ value: string; label: string }> };
const NOTE_MAX = 500;

// Screen 36: conditions and notes for the record. A record only: never used to suggest a condition.
// Tests, the lactose breath test and family history are no longer asked (v4.6 amendment); earlier
// answers are listed apart so the person can see and remove them.
export function HealthConditions() {
  const load = useLoad<Data>("/v1/health/conditions");
  const [conds, setConds] = useState<Cond[] | null>(null);
  const [afterEdit, setAfter] = useState<string[] | undefined>(undefined);
  const [noteEdit, setNote] = useState<string | undefined>(undefined);
  const save = useSave();
  // The adapted Save button (owner, 9 Dec 2026) shows the saves below as one: Saving until the last one has
  // answered, then Saved. A failure or a lost reply on any of them shows at once (Retry, Check save status).
  const [allSaving, setAllSaving] = useState(false);
  const earlier = useSave();
  const [removing, setRemoving] = useState<string | null>(null);
  const edited = conds !== null || afterEdit !== undefined || noteEdit !== undefined;
  useUnsavedGuard(edited && !save.saving);

  if (!load.data && load.loading) return <Loading />;
  if (!load.data) return <ErrorState error={load.error} onRetry={load.reload} />;
  const d = load.data;
  const list = conds ?? d.conditions;
  const after = afterEdit ?? d.lactose?.after_dairy ?? [];
  const note = noteEdit ?? d.notes ?? "";
  const has = (c: string) => list.some((x) => x.condition === c);
  const toggle = (c: string) => setConds(has(c) ? list.filter((x) => x.condition !== c) : [...list, { condition: c }]);
  const patch = (c: string, p: Partial<Cond>) => setConds(list.map((x) => (x.condition === c ? { ...x, ...p } : x)));
  // Conditions, lactose details and the note save one after another. Each is a full replace, so
  // "Save" again after a failure is always safe, and nothing says "Saved" until all are.
  const saveAll = async () => {
    setAllSaving(true);
    try { await saveSteps(); } finally { setAllSaving(false); }
  };
  const saveSteps = async () => {
    if ((await save.run("PUT", "/v1/health/conditions", { conditions: list.map((c) => ({ condition: c.condition, ...(c.status ? { status: c.status } : {}), ...(c.year && c.year >= 1900 ? { year: c.year } : {}) })) })) === null) return;
    if (has("lactose_intolerance") && (await save.run("PUT", "/v1/health/lactose", { after_dairy: after })) === null) return;
    if (noteEdit !== undefined && (await save.run("PUT", "/v1/health/notes", { note: note.trim() || null })) === null) return;
    setConds(null); setAfter(undefined); setNote(undefined);
    load.reload();
  };
  const remove = async (key: string, method: "DELETE" | "PUT", path: string, body?: unknown) => {
    if ((await earlier.run(method, path, body)) === null) return;
    setRemoving(null); load.reload();
  };
  const e = d.earlier;
  const anyEarlier = !!e.breath_test || e.tests.length > 0 || !!e.family_history?.length;
  const confirmRow = (key: string, text: string, run: () => void) => (
    <li key={key} className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0">
      <span>{text}</span>
      {removing === key ? (
        <span className="flex items-center gap-1">
          <button type="button" disabled={earlier.saving} className="min-h-11 px-2 font-semibold text-ink-muted" onClick={() => { setRemoving(null); earlier.reset(); }}>Keep</button>
          <button type="button" disabled={earlier.saving} className="min-h-11 px-2 font-semibold text-alert" onClick={run}>{earlier.saving ? "Removing…" : "Confirm remove"}</button>
        </span>
      ) : (
        <button type="button" disabled={earlier.saving} className="min-h-11 px-2 font-semibold text-alert" onClick={() => { earlier.reset(); setRemoving(key); }}>Remove</button>
      )}
    </li>
  );
  return (
    <>
      <Caption>Optional. This is a record for you and for your doctor report. Bloat Buddy uses it only to hide cards that don&apos;t fit. It is never used to suggest a condition.</Caption>
      <section className="flex flex-col gap-3" aria-labelledby="hc01">
        <p id="hc01" className="t-body-strong">{question("HC-01").prompt}</p>
        <div className="flex flex-wrap gap-2">{options("HC-01").map((o) => <Chip key={o.value} selected={has(o.value)} onClick={() => toggle(o.value)}>{o.label}</Chip>)}</div>
      </section>
      {list.map((c) => (
        <Card key={c.condition} className="flex flex-col gap-3">
          <p className="t-body-strong">{options("HC-01").find((o) => o.value === c.condition)?.label}</p>
          <QuestionField id="HC-02" value={c.status ?? null} onChange={(v) => patch(c.condition, { status: v as string | null })} />
          <Field label="Year (optional)"><input className={inputClass} inputMode="numeric" maxLength={4} value={c.year ?? ""} onChange={(e) => patch(c.condition, { year: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null })} /></Field>
        </Card>
      ))}
      {has("lactose_intolerance") && (
        <Card className="flex flex-col gap-3">
          <p className="t-body-strong">{question("HC-03").prompt}</p>
          <p>After dairy you get</p>
          <div className="flex flex-wrap gap-2">{hc03.after_dairy.map((o) => <Chip key={o.value} selected={after.includes(o.value)} onClick={() => setAfter(after.includes(o.value) ? after.filter((x) => x !== o.value) : o.value === "nothing" ? ["nothing"] : [...after.filter((x) => x !== "nothing"), o.value])}>{o.label}</Chip>)}</div>
        </Card>
      )}
      <Card>
        <Field label="Notes (optional)" hint={`${note.length}/${NOTE_MAX}`}>
          <textarea className={`${inputClass} min-h-24`} maxLength={NOTE_MAX} value={note} onChange={(ev) => setNote(ev.target.value)} />
        </Field>
        <Caption className="mt-3">In your own words. Shown only to you and, if you include health background, in your doctor report. Never analysed.</Caption>
      </Card>
      <SaveStatus quiet id="health-save-status" state={save.state} error={save.error} />
      <SaveButton state={allSaving && save.state !== "error" && save.state !== "unknown" ? "saving" : save.state} error={save.error}
        describedBy="health-save-status" onSave={saveAll}
        onCheck={async () => { if ((await save.check()).ok) await saveAll(); }}>Save</SaveButton>

      {anyEarlier && (
        <section className="flex flex-col gap-3" aria-labelledby="earlier">
          <Label id="earlier">Earlier answers</Label>
          <Caption>Bloat Buddy no longer asks about tests, the breath test or family history. What you entered before stays in your export and is left out of new doctor reports. You can remove it.</Caption>
          <Card className="px-4 py-1"><ul>
            {e.breath_test && confirmRow("breath", `Lactose breath test: ${(hc03.breath_test.find((o) => o.value === e.breath_test)?.label ?? e.breath_test).toLowerCase()}`,
              () => remove("breath", "PUT", "/v1/health/lactose", { breath_test: null, after_dairy: d.lactose?.after_dairy ?? [] }))}
            {e.tests.map((t) => confirmRow(t.id, `${hc04.test.find((o) => o.value === t.test)?.label ?? t.test}${t.date ? ` · ${t.date}` : ""}${t.result_text ? ` · ${t.result_text}` : ""}`,
              () => remove(t.id, "DELETE", `/v1/health/tests?id=${t.id}`)))}
            {!!e.family_history?.length && confirmRow("family", `Family history: ${e.family_history.map((v) => label("FH-01", v)).join(", ")}`,
              () => remove("family", "DELETE", "/v1/health/family"))}
          </ul></Card>
          <SaveStatus state={earlier.state} error={earlier.error} onCheck={async () => { if ((await earlier.check()).ok) { setRemoving(null); load.reload(); } }} />
        </section>
      )}
    </>
  );
}
