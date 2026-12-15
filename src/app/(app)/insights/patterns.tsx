"use client";

import { PatternsNav } from "@/components/patterns-nav";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ErrorState, Loading, Segmented, inputClass } from "@/components/ui";
import { CompareCard, type CompareRow } from "@/components/silver/compare";
import { useLoad } from "@/lib/client/hooks";
import { ACTIONS, FEELINGS, type actionSummary } from "@/lib/domain/action-outcomes";
import { LAG_WINDOWS, type mealLag } from "@/lib/domain/meal-lag";
import type { comparePeriods } from "@/lib/domain/periods";
import type { Triggers } from "@/lib/domain/insights";
import { formatDate, formatRange } from "@/lib/time";

type DateFormat = "MM/DD" | "DD/MM";
type Source = { id?: string; date: string; href?: string };
type Group = { label: string; value: number | null; count: number; sources?: Source[] };
type Scene = {
  title: string; subtitle: string; groups: Group[]; range: string | null; notes: string[];
  empty?: string; donut?: boolean; pending?: number; format?: DateFormat; caption?: string;
};
const tabs = ["Meals", "Periods", "Actions"] as const;
/** Decimals as the server gave them (at most 2), so the counted figure ends on exactly the server's value. */
const places = (n: number) => Math.min(2, (String(n).split(".")[1] ?? "").length);

// Preserve the comparison in this browser-history entry when a source diary is opened.
function subscribeToPatternHistory(notify: () => void) {
  window.addEventListener("bloat-pattern-selection", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("bloat-pattern-selection", notify);
    window.removeEventListener("popstate", notify);
  };
}

function usePatternHistory<T>(key: string, initial: T) {
  const stored = useSyncExternalStore(subscribeToPatternHistory,
    () => (window.history.state?.patterns?.[key] as string | undefined) ?? null, () => null);
  const value = stored === null ? initial : JSON.parse(stored) as T;
  const setValue = (next: T) => {
    if (Object.is(value, next)) return;
    const current = window.history.state;
    window.history.replaceState({ ...current, patterns: { ...current?.patterns, [key]: JSON.stringify(next) } }, "");
    window.dispatchEvent(new Event("bloat-pattern-selection"));
  };
  return [value, setValue] as const;
}

// Silver (15 Dec 2026): the reference's comparison card. Each group is a bar on the fixed 0 to 10 scale (outcome
// counts: a share of all answered actions); tapping a bar shows its evidence below. Monochrome, as the reference is.
function ChartScene({ scene }: { scene: Scene }) {
  const [active, setActive] = usePatternHistory(`group:${scene.title}`, 0);
  const [details, setDetails] = usePatternHistory(`evidence:${scene.title}`, false);
  const group = scene.groups[active] ?? scene.groups[0];
  const total = scene.groups.reduce((sum, item) => sum + item.count, 0);
  const visible = !scene.empty && !!group;
  const inspect = (index: number) => { setActive(index); setDetails(true); };
  const observed = visible && !scene.donut ? scene.groups.slice().sort((a, b) => (b.value ?? 0) - (a.value ?? 0)) : [];
  const highest = observed[0];
  const equal = highest && observed.every(item => item.value === highest.value);
  const rows: CompareRow[] = scene.groups.map((item, index) => scene.donut
    ? { key: item.label, text: item.label, value: item.count, max: total || 1, label: `${item.label}: ${item.count} of ${total} actions with a follow-up`, selected: active === index, onSelect: () => inspect(index) }
    : { key: item.label, text: `${item.label} · ${item.count} ${item.count === 1 ? "record" : "records"}`, value: item.value, decimals: item.value === null ? 0 : places(item.value),
      label: item.value === null ? `${item.label}, ${item.count} records, no average` : `${item.label}, ${item.count} records, average score ${item.value} out of 10`,
      selected: active === index, onSelect: () => inspect(index) });
  const sub = [scene.subtitle, scene.range].filter(Boolean).join(" · ");
  return <CompareCard key={rows.map(r => `${r.key}:${r.value}`).join("|")} title={scene.title} sub={sub} rows={rows} caption={scene.caption}>
    {scene.empty && <div className="mt-4"><p className="s-strong">Not enough records yet</p><p>{scene.empty}</p></div>}
    {visible && <p className="s-sm mt-3">{scene.donut
      ? `${total} actions with a follow-up`
      : equal ? "The groups had the same recorded average." : `Highest recorded average · ${highest?.label}`}</p>}
    {scene.pending !== undefined && <p className="s-sm mt-1">{scene.pending} awaiting follow-up</p>}
    <details className="s-details mt-3" open={details} onToggle={event => setDetails(event.currentTarget.open)}>
      <summary className="s-plainlink">View details</summary>
      <div key={group?.label ?? scene.title} className="s-evidence fade-in">
        {group && <h4>{group.label} · {scene.donut ? group.count : group.value === null ? "No average" : `${group.value} / 10 · ${group.count} records`}</h4>}
        {scene.notes.map(note => <p key={note}>{note}</p>)}
        {group?.sources?.length ? <ul aria-label="Source diary days">{group.sources.slice(0, 12).map((source, index) => (
          <li key={source.id ?? `${source.date}-${index}`}><Link href={source.href ?? `/day/${source.date}`}>{formatDate(source.date, scene.format ?? "MM/DD")}</Link></li>
        ))}</ul> : null}
      </div>
    </details>
  </CompareCard>;
}

function MealScene({ timing }: { timing: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [query, setQuery] = usePatternHistory("ingredient", "");
  const [window, setWindow] = usePatternHistory("window", 0);
  const [food, setFood] = usePatternHistory("food", "");
  const ingredient = draft ?? query;
  const daily = useLoad<Triggers & { date_format: DateFormat }>(!query ? "/v1/insights/triggers" : null);
  const lag = useLoad<Awaited<ReturnType<typeof mealLag>>>(query ? `/v1/insights/meal-timing?kind=ingredient&window=${window}&value=${encodeURIComponent(query)}` : null);
  const load = query ? lag : daily;
  const result = lag.data;
  const d = daily.data;
  const items = d ? [...d.worth_watching, ...d.no_clear_difference, ...d.not_enough_data, ...d.daily_food]
    .filter(item => item.target.kind === "food") : [];
  // Until the person picks one, open on a group that can be compared (both averages known), or else the group with the
  // most recorded days, so a new diary does not open on an empty group (it used to open on the first group, Alcohol).
  // Only the starting choice changes: every group stays in the list with its own figures.
  const comparable = items.find(item => item.mean_with != null && item.mean_without != null);
  const recorded = items.reduce<(typeof items)[number] | undefined>((best, item) =>
    item.with_days + item.without_days > (best ? best.with_days + best.without_days : 0) ? item : best, undefined);
  const selected = items.find(item => item.target.id === food) ?? comparable ?? recorded ?? items[0];
  return <>
    {timing && <form className="s-fieldrow" onSubmit={event => { event.preventDefault(); setQuery(ingredient.trim()); }}>
      <label className="s-label">Ingredient<input className={inputClass} value={ingredient} onChange={event => setDraft(event.target.value)} maxLength={60} placeholder="e.g. Onion" /></label>
      <button className="s-mainbtn s-white" type="submit">Compare</button>
      {query && <label className="s-label">After the meal<select className={inputClass} value={window} onChange={event => setWindow(Number(event.target.value))}>
        {LAG_WINDOWS.map(([from, to], index) => <option key={from} value={index}>{from}–{to} hours</option>)}
      </select></label>}
      {query && <button className="s-plainlink" type="button" onClick={() => { setQuery(""); setDraft(null); }}>Clear</button>}
    </form>}
    {!query && items.length > 1 && <label className="s-label">Food group<select className={inputClass} value={selected?.target.id} onChange={event => setFood(event.target.value)}>
      {items.map(item => <option value={item.target.id} key={item.target.id}>{item.target.label}</option>)}
    </select></label>}
    {query && load.loading && result && <p className="s-sm" role="status">Updating comparison…</p>}
    {load.error ? <ErrorState error={load.error} onRetry={load.reload} /> : load.loading && !(query && result) ? <Loading what="Loading comparisons" />
      : query && result ? <ChartScene key={query} scene={{
        title: query, subtitle: `Bloating ${result.window[0]}–${result.window[1]} hours after a meal`, range: formatRange(result.from, result.to, "MM/DD"),
        groups: [
          { label: `With ${query}`, value: result.had.mean, count: result.had.observed, sources: result.examples.filter(row => row.exposure === "had").map(row => ({ date: row.date, id: row.meal, href: `/day/${row.date}#entry-${row.meal}` })) },
          { label: `Without ${query}`, value: result.comparison.mean, count: result.comparison.observed, sources: result.examples.filter(row => row.exposure === "didnt_have").map(row => ({ date: row.date, id: row.meal, href: `/day/${row.date}#entry-${row.meal}` })) },
        ],
        empty: result.state === "ready" ? undefined : result.state === "imbalanced" ? "Other recorded factors differed between the groups." : "Record meals with and without this ingredient and add bloating readings afterward.",
        notes: [`Missing follow-up readings · ${result.had.missing} with, ${result.comparison.missing} without.`,
          ...result.competing.map(factor => `${factor.key.replaceAll("_", " ")} · ${factor.had} with, ${factor.comparison} without.`),
          `Method ${result.method}. Only confirmed ingredient records qualify. A difference in your records does not show a cause.`],
        caption: "A difference in your records does not show a cause.",
      }} />
      : <ChartScene key={selected?.target.id ?? "meals"} scene={{
        title: selected?.target.label ?? "Meals and bloating", subtitle: "Daily Bloat Scores",
        range: d ? formatRange(d.from, d.to, d.date_format) : null, format: d?.date_format,
        groups: selected ? [
          { label: "Days with it", value: selected.mean_with, count: selected.with_days, sources: selected.with_dates?.map(date => ({ date })) },
          { label: "Days without it", value: selected.mean_without, count: selected.without_days, sources: selected.without_dates?.map(date => ({ date })) },
        ] : [],
        empty: selected?.mean_with != null ? undefined : "Review days with and without the same food group.",
        notes: [selected?.confounding_note ?? "Only reviewed days with a known food group and recorded score are comparable.",
          "A difference in your records does not show a cause."],
        caption: "A difference in your records does not show a cause.",
      }} />}
    <div className="s-links"><Link className="s-plainlink" href="/insights/observations">All observations</Link>{timing && <Link className="s-plainlink" href="/insights/meal-timing">Meal timing filters</Link>}</div>
  </>;
}

function PeriodScene() {
  const load = useLoad<{ enabled: boolean; comparison: ReturnType<typeof comparePeriods> | null }>("/v1/periods?compare=1");
  if (load.loading) return <Loading what="Loading period comparisons" />;
  if (load.error) return <ErrorState error={load.error} onRetry={load.reload} />;
  const data = load.data?.comparison;
  return <>
    <ChartScene scene={{
      title: "Bloating around periods", subtitle: data ? `${data.usableCycles} comparable periods` : "Period comparison",
      range: data ? formatRange(data.from, data.to, "MM/DD") : null,
      groups: (data?.windows ?? []).map(row => ({ label: { before: "Before", during: "During", after: "After" }[row.key],
        count: row.recorded, value: row.mean, sources: row.dates?.map(date => ({ date })) })),
      empty: data?.state === "ready" ? undefined : data ? "Record complete periods and review days before, during, and after them."
        : "A period comparison is currently unavailable.",
      notes: data ? [
        ...(data.contributing?.length ? [`Periods used: ${data.contributing.map(p => formatRange(p.start, p.end, "MM/DD")).join("; ")}.`] : []),
        `${data.uncertainPeriods} periods with uncertain dates · ${data.missingBoundaries} unpaired dates · ${data.excludedOverlap} overlapping days excluded.`,
        ...data.windows.map(row => `${row.key} · ${row.missing} missing scores.`), `Method ${data.method}. These are observations from your diary.`] : [],
      caption: "These are observations from your diary.",
    }} />
    {load.data?.enabled && <div className="s-links"><Link className="s-plainlink" href="/periods">Open periods</Link></div>}
  </>;
}

type ActionGroup = ReturnType<typeof actionSummary>[number] & { sources: Array<Source & { feeling: keyof typeof FEELINGS }> };
function ActionScene() {
  const load = useLoad<{ from: string; to: string; date_format: DateFormat; groups: ActionGroup[] }>("/v1/insights/action-outcomes");
  const [kind, setKind] = usePatternHistory("action", "");
  if (load.loading) return <Loading what="Loading action outcomes" />;
  if (load.error) return <ErrorState error={load.error} onRetry={load.reload} />;
  const data = load.data;
  const selected = data?.groups.find(item => item.kind === kind) ?? data?.groups[0];
  const colorsOrder = selected ? [selected.better, selected.same, selected.worse, selected.uncertain] : [];
  return <>
    {!!data?.groups.length && <label className="s-label">Action<select className={inputClass} value={selected?.kind} onChange={event => setKind(event.target.value)}>
      {data.groups.map(item => <option key={item.kind} value={item.kind}>{ACTIONS[item.kind]}</option>)}
    </select></label>}
    <ChartScene key={selected?.kind} scene={{
      title: selected ? ACTIONS[selected.kind] : "How you felt afterward", subtitle: "Recorded action outcomes",
      range: data ? formatRange(data.from, data.to, data.date_format) : null, format: data?.date_format, donut: true,
      groups: selected ? (Object.keys(FEELINGS) as (keyof typeof FEELINGS)[]).map((key, index) => ({
        label: FEELINGS[key], value: null, count: colorsOrder[index] ?? 0, sources: selected.sources.filter(source => source.feeling === key),
      })) : [], pending: selected?.missing,
      empty: selected && selected.answered >= 3 ? undefined : "Add follow-ups to at least three recorded actions and choose how you felt.",
      notes: selected ? [
        ...(selected.kind === "none" ? ["Times you recorded that you tried nothing, and how bloating felt at the follow-up. Bloating can change without any action."] : []),
        `${selected.overlap} outcomes overlap with other actions.`, "The latest follow-up counts once per action. Pending outcomes are outside the total.",
        selected.median_strength_change !== null
          ? `Strength at the follow-up compared with the last reading before the action: typical change ${selected.median_strength_change > 0 ? "+" : ""}${selected.median_strength_change} (${selected.strength_pairs} actions with both).`
          : `Strength change before and after: needs 3 actions with a reading before and a strength at the follow-up (${selected.strength_pairs} so far).`,
        ...(selected.median_minutes_to_followup !== null ? [`Typical time to the follow-up: ${selected.median_minutes_to_followup} minutes (${selected.timed_followups} actions).`] : []),
        ...(selected.median_duration_minutes !== null ? [`Typical length you recorded: ${selected.median_duration_minutes} minutes (${selected.with_duration} actions).`] : []),
        "These outcomes describe what you reported afterward. They do not show that an action caused a change."] : [],
      caption: "These outcomes describe what you reported afterward. They do not show that an action caused a change.",
    }} />
  </>;
}

export function Patterns({ mealTiming }: { mealTiming: boolean }) {
  const [storedTab, setTab] = usePatternHistory<(typeof tabs)[number]>("tab", "Meals");
  const profile = useLoad<{ periods_available: boolean }>("/v1/me/profile?periods=1");
  const available = profile.data?.periods_available === true;
  const tab = storedTab === "Periods" && !available ? "Meals" : storedTab;
  return <main className="s-page s-patterns">
    <header className="s-phead"><div><h1>Patterns</h1></div></header>
    <PatternsNav current="triggers" />
    <div className="mt-4"><Segmented label="Pattern views" value={tab} onChange={setTab}
      options={tabs.filter(name => name !== "Periods" || available).map(name => ({ value: name, label: name }))} /></div>
    <div key={tab} className="s-gap mt-4 rise-in">
      {tab === "Meals" ? <MealScene timing={mealTiming} /> : tab === "Periods" ? <PeriodScene /> : <ActionScene />}
    </div>
  </main>;
}
