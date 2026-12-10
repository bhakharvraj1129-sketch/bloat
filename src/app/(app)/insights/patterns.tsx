"use client";

import { PatternsNav } from "@/components/patterns-nav";
import Link from "next/link";
import { Activity, CalendarDays, Utensils } from "lucide-react";
import { SelectionPills } from "@/components/selection-pills";
import { SELECTION_SPRING } from "@/lib/motion";
import { useState, useSyncExternalStore } from "react";
import * as m from "motion/react-m";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, YAxis } from "recharts";
import { ErrorState, Loading, Screen } from "@/components/ui";
import { useLoad } from "@/lib/client/hooks";
import { useReduceMotion } from "@/lib/client/motion-pref";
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
  empty?: string; donut?: boolean; pending?: number; format?: DateFormat;
};
const tabs = ["Meals", "Periods", "Actions"] as const;
const tabIcons = { Meals: Utensils, Periods: CalendarDays, Actions: Activity };
const colors = ["var(--comparison-a)", "var(--comparison-b)", "var(--comparison-c)", "var(--comparison-d)"];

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

function ChartScene({ scene }: { scene: Scene }) {
  const [active, setActive] = usePatternHistory(`group:${scene.title}`, 0);
  const [details, setDetails] = usePatternHistory(`evidence:${scene.title}`, false);
  const reduced = useReduceMotion();
  const group = scene.groups[active] ?? scene.groups[0];
  const total = scene.groups.reduce((sum, item) => sum + item.count, 0);
  const plotted = scene.groups.map((item, index) => ({ ...item, index, fill: colors[index] }));
  const visible = !scene.empty && !!group;
  const inspect = (index: number) => { setActive(index); setDetails(true); };
  const observed = visible && !scene.donut ? scene.groups.slice().sort((a, b) => (b.value ?? 0) - (a.value ?? 0)) : [];
  const highest = observed[0];
  const equal = highest && observed.every(item => item.value === highest.value);
  return <section className="comparison-scene" aria-label={scene.title}>
    <header className="comparison-heading">
      <p>{scene.subtitle}</p><h2>{scene.title}</h2>
      {scene.range && <p className="comparison-range">{scene.range}</p>}
    </header>
    {scene.empty && <div className="comparison-empty"><strong>Not enough records yet</strong><p>{scene.empty}</p></div>}
    {visible && <>
      <p className="comparison-observation">{scene.donut
        ? `${total} actions with a follow-up`
        : equal ? "The groups had the same recorded average." : `Highest recorded average · ${highest?.label}`}</p>
      <div className="comparison-plot" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          {scene.donut
            ? <PieChart accessibilityLayer={false}><Pie data={plotted} dataKey="count" nameKey="label" innerRadius="64%" outerRadius="84%" stroke="var(--surface)" strokeWidth={2}
              isAnimationActive={!reduced} animationDuration={300} animationBegin={0} onClick={(_, index) => inspect(index)}>
              {plotted.map((item, index) => <Cell key={item.label} fill={item.fill} className="comparison-mark" opacity={active === index ? 1 : .58} />)}
            </Pie></PieChart>
            : <BarChart accessibilityLayer={false} data={plotted} margin={{ left: 0, right: 4, top: 12, bottom: 2 }}>
              <CartesianGrid vertical={false} stroke="var(--diary-plot-grid)" />
              <YAxis width={28} domain={[0, 10]} ticks={[0, 5, 10]} tickLine={false} axisLine={false} tick={{ fill: "var(--ink-muted)", fontSize: 12 }} />
              <Bar dataKey="value" radius={[7, 7, 0, 0]} maxBarSize={62} isAnimationActive={!reduced} animationDuration={220}
                minPointSize={value => value === 0 ? 2 : 0} onClick={(_, index) => inspect(index)}>
                {plotted.map((item, index) => <Cell key={item.label} fill={item.fill} className="comparison-mark" opacity={active === index ? 1 : .68} />)}
              </Bar>
            </BarChart>}
        </ResponsiveContainer>
        {scene.donut && <div className="donut-center"><m.div key={group.label} className="donut-readout"
          initial={reduced ? false : { opacity: .35, scale: .93 }} animate={{ opacity: 1, scale: 1 }} transition={reduced ? { duration: 0 } : SELECTION_SPRING}>
          <strong>{group.count}<small> / {total}</small></strong><span>{group.label}</span>
        </m.div></div>}
      </div>
    </>}
    {scene.groups.length > 0 && <div className={scene.donut ? "comparison-labels outcome-labels" : "comparison-labels"} aria-label="Comparison groups">
      {scene.groups.map((item, index) => <button type="button" key={item.label} aria-pressed={active === index}
        onClick={() => inspect(index)} style={{ "--mark": colors[index] } as React.CSSProperties}>
        <span>{item.label}</span><strong>{scene.donut ? item.count : item.value === null ? "—" : `${item.value} / 10`}</strong>
        {!scene.donut && <small>{item.count} records</small>}
      </button>)}
    </div>}
    {scene.pending !== undefined && <p className="comparison-pending">{scene.pending} awaiting follow-up</p>}
    <details className="journal-evidence" open={details} onToggle={event => setDetails(event.currentTarget.open)}>
      <summary>View details</summary>
      <m.div key={group?.label ?? scene.title} className="comparison-evidence" initial={{ opacity: reduced ? 1 : .5 }}
        animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .18 }}>
        {group && <h3 style={{ borderColor: colors[active] }}>{group.label} · {scene.donut ? group.count : group.value === null ? "No average" : `${group.value} / 10 · ${group.count} records`}</h3>}
        {scene.notes.map(note => <p key={note}>{note}</p>)}
        {group?.sources?.length ? <ul aria-label="Source diary days">{group.sources.slice(0, 12).map((source, index) => (
          <li key={source.id ?? `${source.date}-${index}`}><Link href={source.href ?? `/day/${source.date}`}>{formatDate(source.date, scene.format ?? "MM/DD")}</Link></li>
        ))}</ul> : null}
      </m.div>
    </details>
  </section>;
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
    {timing && <form className="comparison-inputs" onSubmit={event => { event.preventDefault(); setQuery(ingredient.trim()); }}>
      <label>Ingredient<input value={ingredient} onChange={event => setDraft(event.target.value)} maxLength={60} placeholder="e.g. Onion" /></label>
      <button className="comparison-control" type="submit">Compare</button>
      {query && <label>After the meal<select value={window} onChange={event => setWindow(Number(event.target.value))}>
        {LAG_WINDOWS.map(([from, to], index) => <option key={from} value={index}>{from}–{to} hours</option>)}
      </select></label>}
      {query && <button className="comparison-control" type="button" onClick={() => { setQuery(""); setDraft(null); }}>Clear</button>}
    </form>}
    {!query && items.length > 1 && <label className="comparison-picker">Food group<select value={selected?.target.id} onChange={event => setFood(event.target.value)}>
      {items.map(item => <option value={item.target.id} key={item.target.id}>{item.target.label}</option>)}
    </select></label>}
    {query && load.loading && result && <p role="status">Updating comparison…</p>}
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
      }} />}
    <div className="comparison-links"><Link href="/insights/observations">All observations</Link>{timing && <Link href="/insights/meal-timing">Meal timing filters</Link>}</div>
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
    }} />
    {load.data?.enabled && <div className="comparison-links"><Link href="/periods">Open periods</Link></div>}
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
    {!!data?.groups.length && <label className="comparison-picker">Action<select value={selected?.kind} onChange={event => setKind(event.target.value)}>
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
    }} />
  </>;
}

export function Patterns({ mealTiming }: { mealTiming: boolean }) {
  const [storedTab, setTab] = usePatternHistory<(typeof tabs)[number]>("tab", "Meals");
  const profile = useLoad<{ periods_available: boolean }>("/v1/me/profile?periods=1");
  const available = profile.data?.periods_available === true;
  const tab = storedTab === "Periods" && !available ? "Meals" : storedTab;
  const reduced = useReduceMotion();
  return <Screen title="" bare width="wide">
    <div className="comparison-page">
      <header className="comparison-page-head"><h1>Patterns</h1></header>
      <PatternsNav current="triggers" />
      <SelectionPills label="Pattern views" scope="pattern-views" value={tab} select={setTab} appearance="pattern-pills"
        choices={tabs.filter(name => name !== "Periods" || available).map(name => { const Icon = tabIcons[name]; return { value: name, label: name, icon: <Icon size={17} aria-hidden /> }; })} />
      <m.div key={tab} className="comparison-panel" initial={reduced ? false : { opacity: .5, y: 6 }}
        animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : SELECTION_SPRING}>
        {tab === "Meals" ? <MealScene timing={mealTiming} /> : tab === "Periods" ? <PeriodScene /> : <ActionScene />}
      </m.div>
    </div>
  </Screen>;
}
