"use client";

import { SaveButton } from "@/components/save-button";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PeriodsUsed } from "@/components/periods-used";
import { PERIOD_FLOW, PERIOD_LEVELS, PERIOD_OBSERVATIONS, PERIOD_OBSERVATIONS_RETIRED, type PeriodRecord, type comparePeriods } from "@/lib/domain/periods";
import { addDays, diffDays, formatDate, isDate } from "@/lib/time";
import { api } from "@/lib/client/api";
import { useDateRail } from "@/lib/client/date-rail";
import { useLoad, useSave } from "@/lib/client/hooks";
import { Button, Caption, Card, ErrorState, Field, inputClass, Loading, SaveStatus, Screen } from "@/components/ui";
import { ComparisonValues, Evidence } from "@/components/evidence";

type Data = {
  month?: string;
  enabled: boolean;
  today: string;
  records: PeriodRecord[];
  unmatched: Array<Pick<PeriodRecord, "id" | "kind" | "date">>;
  comparison: ReturnType<typeof comparePeriods> | null;
};

const kinds = { start: "Period started", end: "Period ended", daily: "Daily observations" } as const;
const labels = { before: "5 days before", during: "Recorded period", after: "5 days after" } as const;
const display = (value: string) => value === "prefer_not_to_say" ? "Prefer not to say" : value[0]?.toUpperCase() + value.slice(1);

function monthShift(month: string, step: number) {
  const date = new Date(month + "-01T12:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + step);
  return date.toISOString().slice(0, 7);
}

function Calendar({ month, day, today, records, choose }: { month: string; day: string; today: string; records: PeriodRecord[]; choose: (date: string) => void }) {
  const list = useRef<HTMLOListElement>(null);
  const rail = useDateRail();
  const first = month + "-01";
  const next = monthShift(month, 1) + "-01";
  useEffect(() => {
    const viewport = list.current;
    const selected = viewport?.querySelector<HTMLElement>('[aria-current="date"]');
    if (!viewport || !selected) return;
    const outer = viewport.getBoundingClientRect(), inner = selected.getBoundingClientRect();
    if (inner.left < outer.left) viewport.scrollLeft += inner.left - outer.left;
    else if (inner.right > outer.right) viewport.scrollLeft += inner.right - outer.right;
  }, [day]);
  let firstDay = first;
  const oldest = addDays(today, -3650);
  if (firstDay < oldest) firstDay = oldest;
  const dates = Array.from({ length: Math.max(0, diffDays(next, firstDay)) }, (_, index) => addDays(firstDay, index)).filter((date) => date <= today);
  return (
    <ol ref={list} {...rail} aria-label="Period calendar" className="date-rail flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain p-1">
      {dates.map((date, index) => {
        const marked = records.some((row) => row.date === date);
        return <li key={date} className="shrink-0">
          <button type="button" aria-label={`${formatDate(date, "MM/DD")}${marked ? ", recorded" : ""}`} aria-current={date === day ? "date" : undefined}
            tabIndex={date === day ? 0 : -1} data-date={date}
            className={`min-h-12 min-w-12 rounded-lg border border-line px-2 ${date === day ? "bg-brand text-on-brand" : "bg-surface"}`}
            onClick={() => choose(date)} onKeyDown={(event) => {
              const move = event.key === "ArrowLeft" ? index - 1 : event.key === "ArrowRight" ? index + 1 : event.key === "Home" ? 0 : event.key === "End" ? dates.length - 1 : -1;
              const target = dates[move];
              if (!target) return;
              event.preventDefault();
              choose(target);
              list.current?.querySelector<HTMLElement>(`[data-date="${target}"]`)?.focus({ preventScroll: true });
            }}>{date.slice(-2)}{marked && <span aria-hidden> •</span>}</button>
        </li>;
      })}
    </ol>
  );
}

function RecordForm({ date, today, kind, record, done }: {
  date: string; today: string; kind: PeriodRecord["kind"]; record?: PeriodRecord; done: () => void;
}) {
  const [chosenDate, setDate] = useState(date);
  const [precision, setPrecision] = useState<PeriodRecord["date_precision"]>(record?.date_precision ?? "exact");
  const [flow, setFlow] = useState<PeriodRecord["flow"]>(record?.flow ?? null);
  // Only the questions still asked are edited here; earlier low mood or low energy answers stay on the server.
  const [observations, setObservations] = useState<PeriodRecord["observations"]>(Object.fromEntries(Object.entries(record?.observations ?? {}).filter(([k]) => k in PERIOD_OBSERVATIONS)));
  const retiredKept = Object.keys(record?.observations ?? {}).filter((k) => k in PERIOD_OBSERVATIONS_RETIRED);
  const save = useSave();
  const remove = useSave();
  const [confirm, setConfirm] = useState(false);
  const path = record ? `/v1/periods/${record.id}` : "/v1/periods";
  const headers = record ? { ifMatch: record.revision } : undefined;
  return <Card className="flex flex-col gap-3">
    <h2 className="t-section">{record ? "Edit " + kinds[kind].toLowerCase() : kinds[kind]}</h2>
    {/* The Save button below sends the save; pressing Enter in a field reaches it too (the browser presses the form's first button). */}
    <form className="flex flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
      <Field label="Record date"><input type="date" required max={today} min={addDays(today, -3650)} value={chosenDate} onChange={(event) => setDate(event.target.value)} className={inputClass} /></Field>
      <Field label="How sure are you of the date?"><select className={inputClass} value={precision} onChange={(event) => setPrecision(event.target.value as typeof precision)}>
        <option value="exact">Certain</option><option value="approximate">Approximate</option>
      </select></Field>
      {kind === "daily" && <>
        <Field label="Flow or spotting (optional)"><select className={inputClass} value={flow ?? ""} onChange={(event) => setFlow((event.target.value || null) as typeof flow)}>
          <option value="">No entry</option>{PERIOD_FLOW.map((item) => <option key={item} value={item}>{display(item)}</option>)}
        </select></Field>
        {Object.entries(PERIOD_OBSERVATIONS).map(([key, name]) => <Field key={key} label={name + " (optional)"}>
          <select className={inputClass} value={observations[key as keyof typeof observations] ?? ""} onChange={(event) => setObservations({ ...observations, [key]: event.target.value || undefined })}>
            <option value="">No entry</option>{PERIOD_LEVELS.map((item) => <option key={item} value={item}>{display(item)}</option>)}
          </select>
        </Field>)}
        {retiredKept.length > 0 && <Caption>Your earlier answers about {retiredKept.map((k) => PERIOD_OBSERVATIONS_RETIRED[k as keyof typeof PERIOD_OBSERVATIONS_RETIRED].toLowerCase()).join(" and ")} are kept as they were. Bloat Buddy no longer asks about them.</Caption>}
      </>}
      <SaveStatus quiet id="period-save-status" state={save.state} error={save.error} />
      <SaveButton state={save.state} error={save.error} describedBy="period-save-status"
        disabled={remove.saving || (kind === "daily" && !flow && !Object.values(observations).some(Boolean))}
        onSave={async () => { if (await save.run(record ? "PATCH" : "POST", path, { kind, date: chosenDate, precision, flow, observations: Object.fromEntries(Object.entries(observations).filter(([, value]) => value)) }, headers)) done(); }}
        onCheck={async () => { if ((await save.check()).ok) done(); }}>Save period record</SaveButton>
    </form>
    {record && (confirm ? <>
      <Caption>Delete this record? It will be removed from future comparisons.</Caption>
      <SaveStatus state={remove.state} error={remove.error} onCheck={async () => { if ((await remove.check()).ok) done(); }} />
      <Button variant="danger" disabled={remove.saving || remove.state === "unknown"} onClick={async () => {
        if (await remove.run("DELETE", path, undefined, headers)) done();
      }}>Confirm delete</Button>
    </> : <Button variant="quiet" onClick={() => setConfirm(true)}>Delete this record</Button>)}
    <Button variant="quiet" onClick={done}>Close editor</Button>
  </Card>;
}

export function Periods({ initialDate }: { initialDate: string }) {
  const [picked, setPicked] = useState(isDate(initialDate) ? initialDate : "");
  const [compare, setCompare] = useState(false);
  const [edit, setEdit] = useState<{ kind: PeriodRecord["kind"]; record?: PeriodRecord } | null>(null);
  const [erase, setErase] = useState(false);
  const [message, setMessage] = useState("");
  const save = useSave();
  const requested = picked ? `month=${picked.slice(0, 7)}&` : "";
  const load = useLoad<Data>(`/v1/periods?${requested}compare=${compare ? "1" : "0"}`);
  const data = load.data;
  if (load.error) return <Screen title="Periods" back="/insights"><ErrorState error={load.error} onRetry={load.reload} /></Screen>;
  if (!data) return <Screen title="Periods" back="/insights"><Loading /></Screen>;
  const day = picked || data.today;
  const month = day.slice(0, 7);
  const choose = (date: string) => { setPicked(date); setEdit(null); };
  const done = () => { setEdit(null); load.reload(); };
  const monthReady = data.month === month;
  const current = data.records.filter((row) => row.date === day);
  const nextMonth = monthShift(month, 1);
  const previousMonth = monthShift(month, -1) + "-01";
  const earliest = addDays(data.today, -3650);
  const result = data.comparison;

  return <Screen title="Periods" back="/insights">
    {data.enabled ? <>
      <section className="journal-focus-area" aria-label="Choose a period date">
        <h2 className="t-title">Recorded dates</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="quiet" full={false} disabled={previousMonth.slice(0, 7) < earliest.slice(0, 7)} onClick={() => choose(previousMonth < earliest ? earliest : previousMonth)}>Previous month</Button>
          <Button variant="quiet" full={false} disabled={nextMonth > data.today.slice(0, 7)} onClick={() => choose(nextMonth + "-01")}>Next month</Button>
          <Button variant="quiet" full={false} disabled={day === data.today} onClick={() => choose(data.today)}>Today</Button>
        </div>
        <Field label="Choose a date"><input type="date" className={inputClass} min={earliest} max={data.today} value={day} onChange={(event) => { if (event.target.value >= earliest && event.target.value <= data.today) choose(event.target.value); }} /></Field>
        <Calendar month={month} day={day} today={data.today} records={data.records} choose={choose} />
      </section>
      <section className="journal-section flex flex-col gap-2" aria-label="Selected period day">
        <h2 className="t-title">{formatDate(day, "MM/DD")}</h2>
        {!monthReady && <p role="status">Loading period records…</p>}
        <Link href={`/day/${day}`} className="inline-flex min-h-11 items-center font-semibold text-brand-text">View diary for this day</Link>
        {monthReady && !current.length && <Caption>No period entry for this day.</Caption>}
        {Object.entries(kinds).map(([kind, label]) => {
          const existing = current.find((r) => r.kind === kind);
          return <Button key={kind} variant="secondary" disabled={!monthReady || load.loading} onClick={() => setEdit({ kind: kind as PeriodRecord["kind"], record: existing })}>
            {existing ? `Edit ${label.toLowerCase()}${existing.date_precision === "approximate" ? " · approximate" : ""}` : label}
            {existing?.flow && <span className="t-caption">· {display(existing.flow)}</span>}
          </Button>;
        })}
      </section>
      {edit && <RecordForm key={edit.record?.id ?? edit.kind + day} date={day} today={data.today} kind={edit.kind} record={edit.record} done={done} />}
      {data.unmatched.length > 0 && <Card className="flex flex-col gap-2">
        <h2 className="t-section">Dates to check</h2>
        {data.unmatched.map((row) => <Button key={row.id} variant="quiet" onClick={() => choose(row.date)}>{formatDate(row.date, "MM/DD")} · {row.kind === "start" ? "End not recorded" : "Start not recorded"}</Button>)}
      </Card>}
      <section className="journal-focus-area">
        <h2 className="t-title">Period and digestion</h2>
        {!compare && <Button variant="secondary" onClick={() => setCompare(true)}>Compare recorded days</Button>}
        {compare && !result && <Caption>A period comparison is currently unavailable.</Caption>}
        {result && <>
          <p className="t-body-strong">{result.state === "ready" ? `Digestive scores across ${result.usableCycles} recorded periods` : "Not enough comparable periods yet"}</p>
          <Caption>{result.from} to {result.to} · {result.usableCycles} complete periods with scores in each window</Caption>
          <ComparisonValues label="Recorded period windows" scale={10} rows={result.windows.map((row) => ({
            label: labels[row.key], value: result.state === "ready" ? row.mean : null,
            display: result.state === "ready" && row.mean !== null ? `${row.mean} / 10` : "No comparison",
            coverage: `${row.recorded} recorded · ${row.missing} missing`,
          }))} />
          {result.state === "not_enough" && <p>Not enough data. Record both period dates and finish the morning review. A comparison needs scores in each window across at least three periods.</p>}
          <Evidence>
            <Caption>{result.from} to {result.to} · {result.method}</Caption>
            <PeriodsUsed periods={result.contributing ?? []} windows={result.windows} labels={labels} dateFormat="MM/DD" />
            <Caption>{result.uncertainPeriods} uncertain periods and {result.missingBoundaries} unpaired marks were excluded.</Caption>
            <Caption>Sleep, stress, medicine changes and other events can coincide. Dates outside the recorded period are timing windows. Missing scores stay unknown.</Caption>
          </Evidence>
        </>}
      </section>
      <Button variant="secondary" onClick={async () => {
        try {
          const data = await api<{ cycle_events: PeriodRecord[] }>("GET", "/v1/periods?export=1");
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
          const link = document.createElement("a");
          link.href = url; link.download = "period-records.json"; link.click();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
          setMessage("Period records downloaded.");
        } catch { setMessage("Couldn’t export period records. Try again."); }
      }}>Export period records</Button>
    </> : null}
    {message && <p role="status">{message}</p>}
    <Card className="flex flex-col gap-2">
      {erase ? <>
        <p>Delete every recorded period date and daily period observation?</p>
        <SaveStatus state={save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) { setErase(false); load.reload(); } }} />
        <Button variant="danger" disabled={save.saving || save.state === "unknown"} onClick={async () => {
          if (await save.run("DELETE", "/v1/periods")) { setErase(false); setMessage("Period records deleted."); done(); }
        }}>Delete all period records</Button>
        <Button variant="quiet" onClick={() => setErase(false)}>Keep records</Button>
      </> : <Button variant="quiet" onClick={() => { save.reset(); setErase(true); }}>Delete period records</Button>}
    </Card>
  </Screen>;
}
