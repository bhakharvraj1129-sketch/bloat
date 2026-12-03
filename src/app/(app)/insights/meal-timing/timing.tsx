"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTEXT_LABELS, LAG_WINDOWS, type mealLag } from "@/lib/domain/meal-lag";
import { foodTags } from "@/lib/registry";
import { Button, Caption, Card, ErrorState, Field, inputClass, Loading, Screen } from "@/components/ui";
import { useLoad } from "@/lib/client/hooks";

type Result = ReturnType<typeof mealLag>;
export function MealTiming() {
  const [kind, setKind] = useState("ingredient");
  const [ingredient, setIngredient] = useState("");
  const [group, setGroup] = useState(foodTags[0]!.id);
  const [window, setWindow] = useState("0");
  const [days, setDays] = useState("90");
  const [portion, setPortion] = useState("");
  const [context, setContext] = useState("");
  const [recipe, setRecipe] = useState("");
  const [path, setPath] = useState<string | null>(null);
  const results = useLoad<Result>(path);
  const recipes = useLoad<{ dishes: Array<{ id: string; name: string; versions?: number[] }> }>("/v1/dishes?versions=1");
  const data = results.data;
  return <Screen title="Meal timing" back="/insights">
    <Card>
      <form className="flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        const value = kind === "ingredient" ? ingredient.trim() : group;
        if (!value) return;
        const params = new URLSearchParams({ kind, value, days, window });
        if (portion) params.set("portion", portion);
        if (context) params.set("context", context);
        if (recipe) {
          const [dish, version] = recipe.split(":");
          params.set("dish", dish!); params.set("version", version!);
        }
        const next = "/v1/insights/meal-timing?" + params.toString();
        if (next === path) results.reload();
        else setPath(next);
      }}>
        <Field label="Compare"><select className={inputClass} value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="ingredient">An ingredient I marked</option><option value="group">A food group I marked by hand</option>
        </select></Field>
        {kind === "ingredient"
          ? <Field label="Ingredient name"><input className={inputClass} maxLength={60} required value={ingredient} onChange={(event) => setIngredient(event.target.value)} /></Field>
          : <Field label="Food group"><select className={inputClass} value={group} onChange={(event) => setGroup(event.target.value)}>{foodTags.map((tag) => <option key={tag.id} value={tag.id}>{tag.label}</option>)}</select></Field>}
        <Field label="Time after the meal"><select className={inputClass} value={window} onChange={(event) => setWindow(event.target.value)}>
          {LAG_WINDOWS.map(([from, to], i) => <option key={from} value={i}>{from}–{to} hours</option>)}
        </select></Field>
        <Field label="Diary range"><select className={inputClass} value={days} onChange={(event) => setDays(event.target.value)}>
          {[30, 60, 90].map((n) => <option key={n} value={n}>Last {n} days</option>)}
        </select></Field>
        <details className="rounded-lg border border-line p-3">
          <summary className="min-h-11 cursor-pointer font-semibold">Filter recorded meals</summary>
          <div className="flex flex-col gap-3">
            <Field label="Portion"><select className={inputClass} value={portion} onChange={(event) => setPortion(event.target.value)}>
              <option value="">Any</option><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
            </select></Field>
            <Field label="Recorded context on the meal date"><select className={inputClass} value={context} onChange={(event) => setContext(event.target.value)}>
              <option value="">Any</option><option value="period">Recorded period days</option><option value="bowel">Days with a bowel movement recorded</option>
            </select></Field>
            <Field label="Saved recipe version"><select className={inputClass} value={recipe} onChange={(event) => setRecipe(event.target.value)}>
              <option value="">Any</option>{recipes.data?.dishes.flatMap((dish) => (dish.versions ?? []).map((version) => <option key={dish.id + ":" + version} value={dish.id + ":" + version}>{dish.name} · version {version}</option>))}
            </select></Field>
          </div>
        </details>
        <Button type="submit">Compare records</Button>
      </form>
    </Card>
    {results.loading && <Loading />}
    {results.error && <ErrorState error={results.error} onRetry={results.reload} />}
    {!results.loading && !results.error && data && <Card className="flex flex-col gap-3">
      <h2 className="t-section">{data.state === "ready" ? "Difference in your recorded symptoms" : "Not enough comparable data"}</h2>
      <Caption>{data.from} to {data.to} · {data.window[0]}–{data.window[1]} hours · {data.method}</Caption>
      {data.difference !== null && <p>Observed difference: {data.difference > 0 ? "+" : ""}{data.difference} points.</p>}
      {data.state === "not_enough" && <p>Mark Had or Didn’t have and record symptoms at a known time. Each group needs at least seven observed occasions and readings on at least half its occasions.</p>}
      {data.state === "imbalanced" && <p>Other recorded factors differ substantially between groups. Try a narrower context or log more comparable meals.</p>}
      <details className="rounded-sm border border-line bg-subtle px-4">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Sample counts and limitations</summary>
        <div className="flex flex-col gap-3 pb-4">
          <p>Marked Had: {data.had.observed} of {data.had.occasions} occasions with a recorded reading{data.had.mean === null ? "" : ` · average ${data.had.mean}/10`}.</p>
          <p>Marked Didn’t have: {data.comparison.observed} of {data.comparison.occasions} with a reading{data.comparison.mean === null ? "" : ` · average ${data.comparison.mean}/10`}.</p>
          <Caption>Excluded: {data.excluded.unknownExposure} unknown exposures, {data.excluded.uncertainTime} uncertain meal times, {data.excluded.incompleteWindow} ongoing windows, and {data.excluded.overlapping + data.excluded.repeatedDay} overlapping or repeated occasions.</Caption>
          {data.notHigher.withBaseline > 0 && <p>Among Had occasions with a recent recorded baseline, {data.notHigher.count} of {data.notHigher.withBaseline} had no higher reading in the window.</p>}
          <h3 className="t-body-strong">Other things recorded</h3>
          {data.competing.length ? <ul>{data.competing.map((factor) => <li key={factor.key}>{CONTEXT_LABELS[factor.key]}: {factor.had} Had occasions, {factor.comparison} comparison occasions</li>)}</ul> : <Caption>No overlapping factors were logged in the selected records.</Caption>}
          <Caption>These are exploratory windows. Each uses the highest recorded reading. Missing symptoms stay unknown. Other meals and events may contribute, and the comparison cannot establish a cause.</Caption>
        </div>
      </details>
      {!!data.examples.length && <details><summary className="min-h-11 cursor-pointer font-semibold">Open contributing diary days</summary><ul>{data.examples.map((entry) => <li key={entry.meal}><Link href={`/day/${entry.date}`}>{entry.date} · {entry.exposure === "had" ? "Had" : "Didn’t have"}</Link></li>)}</ul></details>}
    </Card>}
  </Screen>;
}
