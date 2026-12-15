"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, Lock, Pencil, Plus, Type } from "lucide-react";
import { Button, Caption, Card, Chip, Field, Label, ProTag, SaveStatus, Segmented, inputClass } from "@/components/ui";
import { LogSurface as Sheet } from "./log-surface";
import { QuestionField } from "@/components/question";
import { AmbiguousChoice, TimePick, entryTime, timeMissing, type EntryDay, type TimeValue } from "@/components/timepick";
import { useSave } from "@/lib/client/hooks";
import { api, ApiFailure, deviceZone, newKey } from "@/lib/client/api";
import { aiProtection, question, tagLabel } from "@/lib/registry";
import { AI_FIXED_TEXT } from "@/lib/wording";
import type { State } from "./types";
import { FoodGroupsField, groupsBody, type GroupAnswer } from "./food-groups";
import { SaveButton } from "@/components/save-button";

import { normalizeRecordedIngredient } from "@/lib/food-keywords";
import { reviewedIngredient } from "@/lib/reviewed-ingredients";
import { catalogueMatches } from "@/lib/dish-catalogue";
import { FDC_ATTRIBUTION, fdcQueryOk, suggestionGroups, type FoodName } from "@/lib/food-names";
import { NamedIngredients, type NamedIngredient } from "./named-ingredients";
import { MealItemsField, itemsBody, newItem, type MealItemDraft } from "./meal-items";

type Item = { name: string; food_group: string; source_label: "seen_in_photo" | "usually_in_recipe" };
type Check = { status: string; dishes: string[]; items: Item[]; message: string | null; provider_label: string };
type Answer = "had" | "didnt_have" | "not_sure";
type Reviewed = NonNullable<ReturnType<typeof reviewedIngredient>>;
type AddedReview = { name: string; answer: Answer; match?: Reviewed | null };
type Mode = "typed" | "photo" | "manual";
// compose → (typed) saved → checking → review | after;  (photo) checking → dish → review → saved
type Stage = "compose" | "consent" | "checking" | "dish" | "review" | "after";
type Dish = { name: string; state: "keep" | "edit" | "remove" };
const UNITS = ["slices", "pieces", "cups", "bowls", "plates", "cans_or_bottles", "fl_oz", "ml"];
const ANSWERS: Array<{ value: Answer; label: string }> = [{ value: "had", label: "Had" }, { value: "didnt_have", label: "Didn't have" }, { value: "not_sure", label: "Not sure" }];

type Props = { open: boolean; onOpenChange: (o: boolean) => void; state: State; entryDay?: EntryDay; onSaved: (text: string, mealId?: string) => void };

/**
 * Screens 20 and 21 in the approved design (D43): Type it, Photo or By hand. A meal always saves.
 * Typed: the meal saves first, then the ingredient check suggests food groups to confirm (saved with
 * PUT /ingredients). Photo: the dish name comes from the photo, so the meal saves once the person has
 * confirmed the dish (ML-07) and the list; it is never stored under a placeholder name.
 * By hand: food groups marked by the person (D30). Untouched stays unknown, never "Didn't have".
 */
export function MealSheet({ open, onOpenChange, state, onSaved, entryDay }: Props) {
  const pro = state.plan === "pro";
  // Invited beta without AI: no ingredient check, no photo, and no advert for them. Manual logging is unchanged.
  const off = new Set(state.unavailable ?? []);
  const checkOn = pro && !off.has("ai_ingredient_check");
  const photoOn = pro && !off.has("meal_photos");
  const typedReview = checkOn && state.typed_meal_review === true;
  const dishesOn = pro && !off.has("saved_dishes");
  const modes: Mode[] = pro ? (["typed", ...(photoOn ? ["photo"] : []), "manual"] as Mode[]) : ["typed"];
  const zone = deviceZone();
  const saveKey = useRef(newKey());
  const [mode, setMode] = useState<Mode>(checkOn || !pro ? "typed" : "manual");
  const [stage, setStage] = useState<Stage>("compose");
  const [text, setText] = useState("");
  const [when, setWhen] = useState<TimeValue>(() => entryTime(zone, entryDay));
  const [portion, setPortion] = useState<string | null>(null);
  const [count, setCount] = useState("");
  const [unit, setUnit] = useState("pieces");
  const [pace, setPace] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [source, setSource] = useState<"typed" | "recent" | "saved_dish">("typed");
  const [dishId, setDishId] = useState<string | null>(null);
  const [variant, setVariant] = useState<{ id: string; version: number } | null>(null);
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [named, setNamed] = useState<NamedIngredient[]>([]);
  const [namedOpen, setNamedOpen] = useState(false);
  const [match, setMatch] = useState<{ key: string; original: string } | null>(null);
  const [meal, setMeal] = useState<{ id: string; revision: number } | null>(null); // the typed meal, once saved
  const [check, setCheck] = useState<Check | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const checkedPhoto = useRef<File | null>(null);
  const [retention, setRetention] = useState<string | null>(null);
  const [retaining, setRetaining] = useState(false);
  const pendingPhoto = useRef<File | null>(null); // a photo waiting for the AI consent answer
  const run = useRef(0); // the latest check; an abandoned one is ignored when it answers
  const request = useRef<AbortController | null>(null);
  const checkedText = useRef("");
  const [reviewAdded, setReviewAdded] = useState<AddedReview[]>([]);
  const ingredientCache = useRef(new Map<string, Reviewed | null>());
  const [agreeing, setAgreeing] = useState(false);
  const consentKey = useRef(newKey());
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [added, setAdded] = useState<string[]>([]);
  const [addText, setAddText] = useState("");
  const [asDish, setAsDish] = useState(false);
  const [place, setPlace] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [groups, setGroups] = useState<Record<string, GroupAnswer>>({});
  const [items, setItems] = useState<MealItemDraft[]>([]); // optional separate items (section 6c)
  const [checkFailed, setCheckFailed] = useState(false); // the check request itself failed: it can be tried again
  const cameraRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string; readable: boolean } | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const previewUrl = photo?.url;
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function selectPhoto(file: File | undefined) {
    if (!file) return; // A cancelled camera or picker leaves the previous photo in place.
    if (!file.size || (file.type && !file.type.startsWith("image/"))) {
      setNotice("Choose an image file, or type what you had.");
      return;
    }
    setNotice(null);
    setPhoto({ file, url: URL.createObjectURL(file), readable: false });
  }
  const save = useSave<{ meal: { id: string; revision: number; ai_check_status: string } }>();
  const after = useSave<{ revision?: number }>();

  const savedDishes = dishesOn ? (state.pro?.saved_dishes ?? []) : [];
  const chosenNames = new Set(savedDishes.map((dish) => dish.name.trim().toLowerCase()));
  const shortcuts = [...new Set([...(state.pro?.frequent_dishes ?? []), ...(state.recent_dishes ?? [])])]
    .filter((dish) => !chosenNames.has(dish.trim().toLowerCase())).slice(0, 6);
  // D56: Bloat Buddy's own dish names first, then FoodData Central names, never repeating a recent or saved food.
  const lookup = text.trim();
  const [fdcNames, setFdcNames] = useState<{ q: string; names: FoodName[] }>({ q: "", names: [] });
  const findNames = !dishId && !match && fdcQueryOk(lookup);
  useEffect(() => {
    if (!findNames) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api<{ names: FoodName[] }>("POST", "/v1/food-suggestions/names", { q: lookup }, { signal: controller.signal })
        .then(({ names }) => setFdcNames({ q: lookup, names }))
        .catch(() => undefined); // No list from the server: the person types the name, as always.
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [findNames, lookup]);
  const suggestions = suggestionGroups({
    project: catalogueMatches(text, state.profile.country, state.profile.cuisines),
    fdc: findNames && fdcNames.q === lookup ? fdcNames.names : [],
    shown: [...savedDishes.map((dish) => dish.name), ...shortcuts],
  });
  const choices = suggestions.project;
  const savedDish = savedDishes.find((entry) => dishId === entry.id);
  // Ingredients answered for each item replace the check and the whole-meal answers for this meal.
  const itemAnswers = items.some((item) => item.name.trim() && item.ingredients.length);
  const itemsOn = mode !== "photo" && !fromPhoto && !dishId;
  const qualifiesForCheck = checkOn && mode !== "manual" && !dishId && !named.length && !itemAnswers;
  const isCheckingTyped = qualifiesForCheck && !typedReview;
  const reviewFirst = typedReview && qualifiesForCheck && mode === "typed";
  const beforeSaveReview = typedReview && !fromPhoto && !meal;

  function cancelCheck() {
    run.current++;
    request.current?.abort();
    setStage("compose");
    setNotice("Ingredient check cancelled. Your meal draft is still here.");
  }

  function addReviewedIngredient() {
    const name = normalizeRecordedIngredient(addText);
    if (!name || check?.items.some((item) => normalizeRecordedIngredient(item.name) === name) ||
      reviewAdded.some((item) => item.name === name) || (check?.items.length ?? 0) + reviewAdded.length >= 30) return;
    const cached = ingredientCache.current.get(name);
    setReviewAdded((rows) => [...rows, { name, answer: "not_sure", match: cached }]);
    setAddText("");
    if (cached !== undefined) return;
    const checkId = run.current;
    api<{ match: Reviewed | null }>("POST", "/v1/food-suggestions/ingredient", { name }, { signal: AbortSignal.timeout(12000) })
      .then(({ match }) => { ingredientCache.current.set(name, match); return match; })
      .catch(() => null)
      .then((match) => {
        if (checkId === run.current) setReviewAdded((rows) => rows.map((row) => row.name === name ? { ...row, match } : row));
      });
  }

  async function changeServing() {
    if (!savedDish || recipeLoading) return;
    setRecipeLoading(true);
    setNotice(null);
    try {
      const { dish } = await api<{ dish: { version: number; confirmed: boolean; ingredients: NamedIngredient[] } }>(
        "GET", `/v1/dishes/${savedDish.id}?version=${savedDish.current_version}`);
      setVariant({ id: savedDish.id, version: dish.version });
      setText(savedDish.name);
      setDishId(null);
      setNamed(dish.ingredients.map((entry) => ({ name: entry.name, answer: dish.confirmed ? entry.answer : "not_sure" })));
      setNamedOpen(true);
      setMode("manual");
      setAsDish(false);
    } catch {
      setNotice("Couldn’t load the recipe. Try again or enter the serving by hand.");
    } finally { setRecipeLoading(false); }
  }

  const kept = dishes.filter((d) => d.state !== "remove" && d.name.trim()).map((d) => d.name.trim());
  const dishText = (fromPhoto ? text.trim() || kept.join(", ") : text.trim()).slice(0, 300);

  function base(offset?: number): Record<string, unknown> {
    const eaten = when.mode === "unknown" ? { mode: "unknown", zone } : when.mode === "now" ? { mode: "now", zone } : { ...when, ...(offset !== undefined ? { offset_min: offset } : {}) };
    const body: Record<string, unknown> = { save_key: saveKey.current, dish_text: dishText, eaten, source: fromPhoto ? "photo" : dishId ? "typed" : source };
    if (match) { body.catalogue_key = match.key; body.dish_entry_text = match.original; }
    if (portion) body.portion = portion;
    if (count && Number(count) > 0) body.amount = { count: Number(count), unit };
    if (pace) body.pace = pace;
    if (origin) body.origin = origin;
    if (!pro && body.source !== "typed" && body.source !== "recent") body.source = "typed";
    const parts = itemsOn ? itemsBody(items, pro) : [];
    if (parts.length) body.items = parts;
    return body;
  }
  const close = () => onOpenChange(false);

  // Save from the first step. A typed meal on Pro then goes on to the check; everything else is done.
  async function saveMeal(offset?: number) {
    const body = base(offset);
    if (savedDish) {
      body.saved_dish_id = savedDish.id;
      body.saved_dish_version = savedDish.current_version;
    } else if (named.length) {
      body.manual_ingredients = named;
      if (asDish && dishesOn) body.save_as_dish = variant ? { replace: variant.id, revision: variant.version } : { place: place.trim() };
    } else if (mode === "manual" && Object.keys(groups).length) body.food_groups = groupsBody(groups);
    const out = await save.run("POST", "/v1/meals", body);
    if (!out) return;
    onSaved("Meal saved.", out.meal.id);
    if (isCheckingTyped) { setMeal({ id: out.meal.id, revision: out.meal.revision }); setGroups({}); await runCheck(); }
    else close();
  }

  async function runCheck() {
    const id = ++run.current;
    if (beforeSaveReview && checkedText.current && checkedText.current !== text.trim()) saveKey.current = newKey();
    if (beforeSaveReview) checkedText.current = text.trim();
    const controller = beforeSaveReview ? new AbortController() : null;
    request.current?.abort();
    request.current = controller;
    const timer = controller ? setTimeout(() => controller.abort(), 12000) : undefined;
    setStage("checking"); setNotice(null);
    try {
      const res = await api<Check>("POST", "/v1/food-suggestions", {
        save_key: saveKey.current, dish_text: text.trim(), ...(beforeSaveReview ? { review: true } : {}),
      }, { signal: controller?.signal });
      if (id !== run.current || controller?.signal.aborted) return;
      setCheck(res); setCheckFailed(false);
      if (res.status === "ok" && res.items.length) {
        setAnswers({}); setReviewAdded([]); setAddText(""); setStage("review");
      } else if (beforeSaveReview) {
        setStage("compose");
        setNotice("Couldn’t find likely ingredients. Try again or add ingredients by hand.");
      } else setStage("after");
    } catch (e) {
      if (id !== run.current) return;
      if (e instanceof ApiFailure && e.code === "CONSENT_REQUIRED") { setStage("consent"); return; }
      setCheck(null); setCheckFailed(true);
      if (beforeSaveReview) {
        setStage("compose");
        setNotice(controller?.signal.aborted ? "The check took too long. Try again or add ingredients by hand." : "Ingredient check unavailable. Try again or add ingredients by hand.");
      } else setStage("after");
    } finally {
      clearTimeout(timer);
      if (request.current === controller) request.current = null;
    }
  }

  async function onPhoto(file: File) {
    const id = ++run.current;
    setStage("checking"); setNotice(null);

    // Nothing is saved yet. If the photo can't be used, typing takes over with a fresh key, so a retake
    // or the typed check starts clean instead of replaying this answer.
    const typeInstead = (message: string) => { setPhoto(null); saveKey.current = newKey(); setFromPhoto(false); setMode("typed"); setStage("compose"); setNotice(message); };
    try {
      const prepared = await photoForUpload(file);
      if (id !== run.current) return;
      const form = new FormData();
      form.set("photo", prepared);
      form.set("save_key", saveKey.current);
      form.set("defer_keep", "1");
      const res = await api<Check>("POST", "/v1/meal-photos", undefined, { form });
      if (id !== run.current) return;
      if (res.status === "ok") {
        checkedPhoto.current = prepared;
        setPhoto(null); setFromPhoto(true); setCheck(res); setAnswers({});
        // No dish named: the person names it before the list.
        setDishes(res.dishes.length ? res.dishes.map((name) => ({ name, state: "keep" })) : [{ name: "", state: "edit" }]);
        setStage("dish");
      } else if (res.status === "abstained") typeInstead(res.message ?? "The photo didn't show clearly what the dish is. Type the dish instead.");
      else typeInstead("The photo could not be checked right now. Type what you had instead. Your meal saves as usual.");
    } catch (e) {
      if (id !== run.current) return;
      if (e instanceof ApiFailure && e.code === "CONSENT_REQUIRED") { pendingPhoto.current = file; setStage("consent"); return; }
      typeInstead(e instanceof ApiFailure ? e.message : "The photo could not be checked. Type the dish instead.");
    }
  }

  const anyConfirmed = Object.values(answers).includes("had") || reviewAdded.some((row) => row.answer === "had");
  // The answers from the list (ML-03), plus any ingredient the person added (ML-09).
  function marked(): Record<string, unknown> {
    return {
      mode: "marked",
      ingredients: [
        ...(check?.items ?? []).map((i) => ({ name: i.name, answer: answers[i.name] ?? "not_sure", kind: "listed" })),
        ...(beforeSaveReview
          ? reviewAdded.map(({ name, answer, match }) => ({ name: match?.name && !check?.items.some((item) => item.name === match.name) ? match.name : name, answer, kind: "added" }))
          : added.map((name) => ({ name, answer: "had", kind: "added" }))),
      ],
      ...(asDish && (!beforeSaveReview || anyConfirmed) ? { save_as_dish: place.trim() ? { place: place.trim() } : {} } : {}),
    };
  }
  async function keepPhoto(id: string) {
    const file = checkedPhoto.current;
    if (!file || !state.profile.keep_meal_photos) { close(); return; }
    setRetaining(true);
    setNotice(null);
    try {
      const form = new FormData();
      form.set("photo", file);
      await api("POST", `/v1/meals/${id}/photo`, undefined, { form });
      checkedPhoto.current = null;
      close();
    } catch {
      setRetention(id);
      setNotice("Your meal is saved. Its photo couldn’t be kept.");
    } finally { setRetaining(false); }
  }

  // Typed: the meal exists, so the answers replace its ingredients. Photo: the meal saves now, with them.
  async function saveAnswers(extra: Record<string, unknown>, offset?: number) {
    if (meal) {
      const out = await after.run("PUT", `/v1/meals/${meal.id}/ingredients`, extra, { ifMatch: meal.revision });
      if (out) { onSaved("Food groups saved."); close(); }
    } else {
      const out = await save.run("POST", "/v1/meals", { ...base(offset), ...extra });
      if (out) { onSaved("Meal saved.", out.meal.id); await keepPhoto(out.meal.id); }
    }
  }
  async function saveGroupsByHand() {
    if (!meal) return;
    const out = await after.run("PUT", `/v1/meals/${meal.id}/food-groups`, { groups: groupsBody(groups) }, { ifMatch: meal.revision });
    if (out) { onSaved("Food groups saved."); close(); }
  }

  const busy = save.saving || after.saving || retaining;
  const title = stage === "compose" || stage === "checking" || stage === "after" ? "Add meal" : stage === "consent" ? "Before the first check" : stage === "dish" ? "Is this right?" : "Which of these did you have?";
  const dirty = stage === "compose" ? (!!text.trim() || !!photo || Object.keys(groups).length > 0) && !save.saving : stage === "dish" || stage === "review" ? !busy : stage === "after" ? Object.keys(groups).length > 0 && !busy : false;
  const observed = (check?.items ?? []).filter((i) => i.source_label === "seen_in_photo");
  const usual = (check?.items ?? []).filter((i) => i.source_label !== "seen_in_photo");
  const ml07 = question("ML-07").input as { options?: Array<{ value: Dish["state"]; label: string }>; add?: string };

  // Design v3: each step's main action sits in the sheet's sticky footer.
  const footer = retention ? <>
    <p role="status">{notice}</p>
    <Button disabled={retaining} onClick={() => keepPhoto(retention)}>{retaining ? "Keeping photo…" : "Try keeping photo again"}</Button>
    <Button variant="secondary" disabled={retaining} onClick={close}>Done without photo</Button>
  </> : stage === "compose" ? <>
    <SaveStatus quiet id="meal-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
    {reviewFirst && <Button size="lg" onClick={runCheck} disabled={!text.trim() || timeMissing(when) || save.saving}>Check ingredients</Button>}
    <SaveButton state={save.state} error={save.error} variant={reviewFirst ? "secondary" : "primary"} onSave={() => saveMeal()} disabled={!text.trim() || timeMissing(when)} describedBy="meal-save-status"
      onCheck={async () => { const result = await save.check(); if (result.ok) { onSaved("Meal saved.", result.value?.meal.id); close(); } }}>{reviewFirst ? "Save without checking" : "Save meal"}</SaveButton>

  </> : stage === "dish" ? <Button size="lg" disabled={!kept.length} onClick={() => { setText(""); setMatch(null); setDishId(null); setStage("review"); }}>Continue</Button>
  : stage === "review" && check ? <>
    <SaveStatus quiet id="answers-save-status" state={meal ? after.state : save.state} error={meal ? after.error : save.error} />
    {!meal && <AmbiguousChoice error={save.error} onChoose={(offset) => saveAnswers(marked(), offset)} />}
    <SaveButton state={meal ? after.state : save.state} error={meal ? after.error : save.error} disabled={!dishText || retaining} describedBy="answers-save-status"
      onSave={() => saveAnswers(marked())} onCheck={async () => {
      if (meal) {
        if ((await after.check()).ok) { onSaved("Food groups saved."); close(); }
      } else {
        const result = await save.check();
        if (result.ok) {
          onSaved("Meal saved.", result.value?.meal.id);
          if (result.value?.meal.id) await keepPhoto(result.value.meal.id);
          else close();
        }
      }
    }}>{meal ? "Save food groups" : "Save meal"}</SaveButton>
  </> : stage === "after" ? <>
    <SaveStatus quiet id="groups-save-status" state={after.state} error={after.error} />
    {Object.keys(groups).length
      ? <SaveButton state={after.state} error={after.error} disabled={retaining} onSave={saveGroupsByHand} describedBy="groups-save-status"
          onCheck={async () => { if ((await after.check()).ok) { onSaved("Food groups saved."); close(); } }}>Save food groups</SaveButton>
      : <Button size="lg" variant="secondary" onClick={close}>Done, without food groups</Button>}
  </> : undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} dirty={dirty} busy={busy || agreeing} footer={footer} description={meal && stage !== "compose" ? "Your meal is saved." : undefined}>
      {stage === "compose" && (
        <>
          {modes.length > 1 && (
            <div role="radiogroup" aria-label="How do you want to add it?" className="journal-meal-modes">
              {modes.map((m) => {
                const Icon = m === "typed" ? Type : m === "photo" ? Camera : Pencil;
                const on = mode === m;
                return (
                  <button key={m} type="button" role="radio" aria-checked={on} onClick={() => { setMode(m); setPhoto(null); setNotice(null); }}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-t-sm px-3 text-sm font-semibold text-ink-muted hover:bg-subtle">
                    <Icon size={17} strokeWidth={1.9} aria-hidden />{m === "typed" ? "Type it" : m === "photo" ? "Photo" : "By hand"}
                  </button>
                );
              })}
            </div>
          )}
          {!photoOn && <Caption className="flex items-center gap-2"><Camera size={15} aria-hidden />Photo capture · Coming soon</Caption>}
          {mode === "manual" && !checkOn && (
            <Label>Food groups by hand</Label>
          )}
          {mode === "photo" && (
            <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-control bg-subtle px-4 py-6 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-pill bg-surface text-ink shadow-card"><Camera size={22} strokeWidth={1.75} aria-hidden /></span>
              <p className="t-body-strong">Take or choose a photo of your meal</p>
              <Caption>It is used for the check. Nothing is saved until you confirm the dish and the list.</Caption>
              {photo && (
                // Local blob preview. It must never go through Next's image optimizer.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.url} alt="Meal photo preview" className="max-h-64 w-full rounded-lg object-contain"
                  onLoad={() => setPhoto((current) => current?.url === photo.url ? { ...current, readable: true } : current)}
                  onError={() => { setPhoto((current) => current?.url === photo.url ? null : current); setNotice("This device could not open that photo. Choose another image or type what you had."); }} />
              )}
              <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { selectPhoto(e.target.files?.[0]); e.target.value = ""; }} />
              <input ref={pickerRef} data-meal-photo-picker type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { selectPhoto(e.target.files?.[0]); e.target.value = ""; }} />
              <div className="flex flex-wrap justify-center gap-2">
                <Button full={false} variant="secondary" onClick={() => cameraRef.current?.click()}><Camera size={18} strokeWidth={1.9} aria-hidden />{photo ? "Retake photo" : "Take a photo"}</Button>
                <Button full={false} variant="secondary" onClick={() => pickerRef.current?.click()}>Choose photo</Button>
                {photo && <Button full={false} variant="quiet" onClick={() => { setPhoto(null); setNotice(null); }}>Remove photo</Button>}
              </div>
              {photo && <Button full={false} disabled={!photo.readable || timeMissing(when)} onClick={() => onPhoto(photo.file)}>Check photo</Button>}
              <Link href="/privacy" className="inline-flex min-h-11 items-center t-caption font-semibold text-brand-text underline-offset-2 hover:underline">How meal photos and dish names are handled</Link>
            </div>
          )}
          <Field label={mode === "photo" ? "Or type what you had" : question("ML-01").prompt} hint={`${text.length}/300`}>
            <textarea className={`${inputClass} min-h-24 py-3`} maxLength={300} disabled={recipeLoading} value={text} onChange={(e) => { if (beforeSaveReview) saveKey.current = newKey(); setText(e.target.value); setDishId(null); setVariant(null); setMatch(null); setSource("typed"); }} placeholder="For example: rajma chawal with salad" />
          </Field>
          {savedDishes.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label>{typedReview ? "Same as last time" : "Use the same ingredients"}</Label>
              <div className="flex flex-wrap gap-2">
                {savedDishes.map((dish) => <Chip key={dish.id} selected={dishId === dish.id} disabled={recipeLoading}
                  onClick={() => { setDishId(dish.id); setVariant(null); setMatch(null); setNamed([]); setGroups({}); setAsDish(false); setText(dish.name); setSource("saved_dish"); }}>
                  {dish.name}{dish.place ? ` – ${dish.place}` : ""}
                </Chip>)}
              </div>
              {savedDish && <Button variant="quiet" full={false} disabled={recipeLoading} onClick={changeServing}>Different this time</Button>}
            </div>
          )}
          {!dishId && !match && choices.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Dish name suggestions">
              {choices.map((dish) => <Chip key={dish.key} onClick={() => { setMatch({ key: dish.key, original: text.trim() }); setText(dish.name); setSource("typed"); }}>{dish.name}</Chip>)}
            </div>
          )}
          {!dishId && !match && suggestions.fdc.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2" aria-label="More food names">
                {suggestions.fdc.map((food) => <Chip key={food.key} onClick={() => { setMatch({ key: food.key, original: text.trim() }); setText(food.name); setSource("typed"); }}>{food.name}</Chip>)}
              </div>
              <Caption>{FDC_ATTRIBUTION}</Caption>
            </div>
          )}
          {shortcuts.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label>Recent</Label>
              <div className="flex flex-wrap gap-2">{shortcuts.map((dish) => <Chip key={dish} selected={text === dish && !dishId}
                onClick={() => { setText(dish); setDishId(null); setVariant(null); setMatch(null); setSource("recent"); }}>{dish}</Chip>)}</div>
            </div>
          )}
          {!pro && !off.has("ai_ingredient_check") && (
            <div className="flex items-center justify-between gap-2 rounded-[16px] bg-subtle p-4 text-ink-muted">
              <span className="inline-flex items-center gap-2"><Lock size={18} strokeWidth={1.75} aria-hidden />{!photoOn ? "Ingredient check" : "Photo and ingredient check"}</span>
              <Link href="/upgrade" className="inline-flex min-h-11 items-center font-semibold">See Pro<ProTag /></Link>
            </div>
          )}
          {notice && <p role="status" className="rounded-[14px] bg-subtle p-3 t-caption text-ink">{notice}</p>}
          <div className="journal-section flex flex-col gap-3">
            <p className="t-body-strong">{question("ML-02").prompt}</p>
            <TimePick name="When did you have it?" value={when} onChange={setWhen} allowUnknown day={entryDay} />
          </div>
          <div className="flex flex-col gap-3">
            <QuestionField layout="wrap" id="ML-04" value={portion} onChange={(v) => setPortion(v as string | null)} />
            <div className="flex gap-2">
              <label className="flex-1"><span className="sr-only">Amount (optional)</span><input className={inputClass} inputMode="decimal" placeholder="Amount (optional)" value={count} onChange={(e) => setCount(e.target.value.replace(/[^0-9.]/g, ""))} /></label>
              <label className="flex-1"><span className="sr-only">Unit</span>
                <select className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((u) => <option key={u} value={u}>{u.replace(/_/g, " ")}</option>)}</select>
              </label>
            </div>
          </div>
          <QuestionField layout="wrap" id="ML-05" value={pace} onChange={(v) => setPace(v as string | null)} hide={["skip"]} />
          <QuestionField layout="wrap" id="ML-06" value={origin} onChange={(v) => setOrigin(v as string | null)} hide={["skip"]} />
          {itemsOn && (items.length === 0
            ? <Button variant="quiet" onClick={() => setItems([newItem(text.trim()), newItem()])}>Add items separately</Button>
            : <MealItemsField value={items} onChange={setItems} recent={state.recent_items} ingredients={pro && !named.length && !Object.keys(groups).length} />)}
          {pro && !dishId && mode !== "photo" && !itemAnswers && (
            <>
              {!namedOpen && <Button variant="quiet" onClick={() => setNamedOpen(true)}>Add ingredients by hand</Button>}
              {namedOpen && <NamedIngredients value={named} onChange={(next) => { setNamed(next); if (next.length) setGroups({}); }} />}
              {dishesOn && named.length > 0 && (
                <label className="flex min-h-12 items-center gap-3">
                  <input type="checkbox" className="size-6 accent-(--brand)" checked={asDish} onChange={(event) => setAsDish(event.target.checked)} />
                  {variant ? "Make this my usual recipe" : "Save this as a usual recipe"}
                </label>
              )}
              {asDish && !variant && named.length > 0 && <Field label="Place (optional)"><input className={inputClass} maxLength={80} value={place} onChange={(event) => setPlace(event.target.value)} /></Field>}
            </>
          )}
          {mode === "manual" && !dishId && !named.length && !itemAnswers && <FoodGroupsField value={groups} onChange={setGroups} />}
          <AmbiguousChoice error={save.error} onChoose={(o) => saveMeal(o)} />
        </>
      )}

      {stage === "consent" && (
        <>
          <Card><p>{question("CN-04").prompt}</p><Caption className="mt-2">Only the dish name or the photo is sent. Nothing about your symptoms, health or identity ever is. Withdraw this at any time in You.</Caption></Card>
          <Button aria-busy={agreeing || undefined} onClick={async () => {
            if (agreeing) return;
            setAgreeing(true); setNotice("");
            try { await api("POST", "/v1/consents", { type: "ai_meal" }, { key: consentKey.current }); }
            catch (e) {
              setAgreeing(false);
              // A lost reply keeps the same key, so trying again never records the agreement twice.
              if (!(e instanceof ApiFailure && e.unknownOutcome)) consentKey.current = newKey();
              setNotice(e instanceof ApiFailure && e.unknownOutcome ? "Connection lost. Your answer may not have been saved. Try again." : "That didn't save. Try again.");
              return;
            }
            setAgreeing(false);
            const photo = pendingPhoto.current; pendingPhoto.current = null;
            if (photo) await onPhoto(photo); else await runCheck();
          }} disabled={agreeing}>{agreeing ? "Saving…" : "I agree"}</Button>
          {meal
            ? <Button variant="secondary" onClick={() => { setCheck(null); setCheckFailed(false); setStage("after"); }}>Not now, add food groups by hand</Button>
            : beforeSaveReview
              ? <Button variant="secondary" onClick={() => { setMode("manual"); setNamedOpen(true); setStage("compose"); }}>Not now, add ingredients by hand</Button>
              : <Button variant="secondary" onClick={() => { pendingPhoto.current = null; setPhoto(null); setMode("typed"); setStage("compose"); setNotice("Type what you had instead. Your meal saves as usual."); }}>Not now, type it instead</Button>}
          {notice && <p role="alert" className="t-caption text-ink">{notice}</p>}
        </>
      )}

      {stage === "checking" && (
        <div role="status" aria-live="polite" className="flex flex-col gap-4">
          {mode === "photo" && <div aria-hidden className="skeleton h-40 w-full rounded-[18px]" />}
          <p className="t-body-strong">{mode === "photo" ? "Looking at the photo…" : beforeSaveReview ? "Finding likely ingredients…" : "Checking ingredients…"}</p>
          <Caption>{meal ? "Your meal is already saved. This only suggests food groups for you to confirm." : "Nothing is saved yet. You confirm the dish and the list first."}</Caption>
          <div aria-hidden className="flex flex-col gap-2"><div className="skeleton h-12" /><div className="skeleton h-12" /><div className="skeleton h-12 w-3/4" /></div>
          {beforeSaveReview && <Button variant="secondary" onClick={cancelCheck}>Cancel</Button>}
          <Button variant="quiet" onClick={() => { run.current++; request.current?.abort(); if (meal) { setCheck(null); setCheckFailed(false); setStage("after"); } else { setPhoto(null); saveKey.current = newKey(); setMode("manual"); setStage("compose"); } }}>Add by hand instead</Button>
        </div>
      )}

      {stage === "dish" && (
        <>
          <p className="t-body-strong">{question("ML-07").prompt.replace("[dishes]", kept.join(", ") || "nothing kept")}</p>
          <Caption>{AI_FIXED_TEXT}{check?.provider_label && check.provider_label !== "AI suggestion" ? ` (${check.provider_label})` : ""}</Caption>
          <ul className="flex flex-col gap-2">
            {dishes.map((d, i) => (
              <li key={i} className={`flex flex-col gap-2 rounded-[16px] bg-surface p-3 shadow-card ${d.state === "remove" ? "opacity-60" : ""}`}>
                {d.state === "edit"
                  ? <input aria-label="Dish name" className={inputClass} maxLength={120} value={d.name} autoFocus onChange={(e) => setDishes(dishes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  : <p className={`t-body-strong ${d.state === "remove" ? "line-through" : ""}`}>{d.name || "Unnamed dish"}</p>}
                <Segmented label={`${d.name || "This dish"}: keep, edit or remove`} value={d.state} onChange={(v) => setDishes(dishes.map((x, j) => (j === i ? { ...x, state: v } : x)))}
                  options={(ml07.options ?? [{ value: "keep", label: "Keep" }, { value: "edit", label: "Edit" }, { value: "remove", label: "Remove" }])} />
              </li>
            ))}
          </ul>
          <QuestionField layout="wrap" id="ML-04" value={portion} onChange={(value) => setPortion(value as string | null)} />
          <Button variant="secondary" onClick={() => setDishes([...dishes, { name: "", state: "edit" }])}><Plus size={18} strokeWidth={1.9} aria-hidden />{ml07.add ?? "Add a dish"}</Button>
        </>
      )}

      {stage === "review" && check && !retention && (
        <>
          <p className="t-body-strong">{dishText}</p>
          <Caption>{beforeSaveReview ? "AI suggestions can be wrong. Mark what you actually had." : AI_FIXED_TEXT}{check.provider_label && check.provider_label !== "AI suggestion" ? ` (${check.provider_label})` : ""}</Caption>
          {!beforeSaveReview && <div className="grid grid-cols-2 gap-2" role="group" aria-label={question("ML-08").prompt}>
            <Button variant="secondary" onClick={() => setAnswers(Object.fromEntries(check.items.map((i) => [i.name, "had"])))}>Had all of these</Button>
            <Button variant="secondary" onClick={() => setAnswers(Object.fromEntries(check.items.map((i) => [i.name, "didnt_have"])))}>None of these</Button>
          </div>}
          {observed.length > 0 && <Suggestions title="Seen in the photo" note="Visible in your photo. Check it is right." list={observed} answers={answers} setAnswers={setAnswers} />}
          <Suggestions reviewed={beforeSaveReview} title={beforeSaveReview ? "Likely ingredients" : observed.length ? "Usually in this recipe" : "Often in this dish"} note={fromPhoto ? "Not seen. Common in the usual recipe, so it may not be in yours." : "Common in the usual recipe, so it may not be in yours."} list={usual} answers={answers} setAnswers={setAnswers} />
          <Caption>Anything you leave untouched is saved as Not sure, never as Didn&apos;t have.</Caption>
          {beforeSaveReview ? <div className="flex flex-col gap-2">
            <Field label="Ingredient name"><input className={inputClass} maxLength={60} value={addText} onChange={(event) => setAddText(event.target.value)} /></Field>
            <Button variant="secondary" disabled={!addText.trim() || reviewAdded.some((row) => row.name === normalizeRecordedIngredient(addText))
              || check.items.some((row) => normalizeRecordedIngredient(row.name) === normalizeRecordedIngredient(addText))
              || check.items.length + reviewAdded.length >= 30} onClick={addReviewedIngredient}>+ Add ingredient</Button>
            {reviewAdded.map((row) => <div className={`rounded-lg border p-3 ${row.match ? "border-brand bg-subtle" : "border-line"}`} key={row.name}>
              <p>{row.name}{row.match && row.name !== row.match.name ? ` · checked as ${row.match.name}` : ""}</p>
              {row.match ? <ReviewedLabel item={row.match} /> : <p role="status" className="t-caption">{row.match === undefined ? "Checking…" : "Not sure about this ingredient’s identity or association."}</p>}
              <Segmented label={`Did you have ${row.name}?`} value={row.answer} options={ANSWERS}
                onChange={(answer) => setReviewAdded((rows) => rows.map((item) => item.name === row.name ? { ...item, answer } : item))} />
              <Button variant="quiet" full={false} onClick={() => setReviewAdded((rows) => rows.filter((item) => item.name !== row.name))}>Remove {row.name}</Button>
            </div>)}
          </div> : (
            <div className="flex flex-col gap-2">
            <Label>{question("ML-09").prompt}</Label>
            {added.length > 0 && <div className="flex flex-wrap gap-2">{added.map((a) => <Chip key={a} selected onClick={() => setAdded((x) => x.filter((y) => y !== a))}>{a}</Chip>)}</div>}
            <div className="flex gap-2">
              <input className={inputClass} maxLength={60} value={addText} onChange={(e) => setAddText(e.target.value)} aria-label="Ingredient not in this list" placeholder="For example: garlic" />
              <Button variant="secondary" full={false} disabled={!addText.trim()} onClick={() => { setAdded((x) => [...new Set([...x, addText.trim().toLowerCase()])]); setAddText(""); }}>Add</Button>
            </div>
          </div>
          )}
          {dishesOn && (
            <>
              <label className="flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-subtle px-4 py-3">
                <span className="t-body-strong">{question("ML-12").prompt}</span>
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={asDish && (!beforeSaveReview || anyConfirmed)} disabled={beforeSaveReview && !anyConfirmed} onChange={(e) => setAsDish(e.target.checked)} />
              </label>
              {asDish && <Field label="Place (optional)" hint="For example: Chipotle"><input className={inputClass} maxLength={80} value={place} onChange={(e) => setPlace(e.target.value)} /></Field>}
            </>
          )}
          {beforeSaveReview ? <Button variant="quiet" onClick={() => { run.current++; setReviewAdded([]); setStage("compose"); }}>Back to meal</Button> : <div className="flex flex-col gap-1">
            <Button variant="quiet" disabled={busy} onClick={() => saveAnswers({ mode: "dont_know" })}>{question("ML-10").prompt}</Button>
            <Button variant="quiet" disabled={busy} onClick={() => saveAnswers({ mode: "assume_usual" })}>{question("ML-11").prompt}</Button>
            <Caption>&quot;Assume the usual recipe&quot; is saved as a guess. It shows in your history but is left out of comparisons.</Caption>
          </div>}
        </>
      )}

      {stage === "after" && (
        <>
          {checkFailed ? (
            <div className="flex flex-col gap-3 rounded-[16px] bg-subtle p-4">
              <p className="t-body-strong">The check didn&apos;t work this time.</p>
              <Caption>Your meal is saved. You can try again, or mark food groups yourself below.</Caption>
              <Button variant="secondary" onClick={runCheck}>Try the check again</Button>
            </div>
          ) : check ? (
            <div className="flex flex-col gap-1 rounded-[16px] bg-subtle p-4">
              <p className="t-body-strong">{check.message ?? "The check couldn't tell what is in this dish."}</p>
              <Caption>You can mark food groups yourself below, now or later.</Caption>
            </div>
          ) : (
            <div className="flex flex-col gap-1 rounded-[16px] bg-subtle p-4"><p className="t-body-strong">Your meal is saved.</p><Caption>Add food groups yourself now, if you like.</Caption></div>
          )}
          <FoodGroupsField value={groups} onChange={setGroups} />
        </>
      )}
    </Sheet>
  );
}

function ReviewedLabel({ item }: { item: Reviewed }) {
  return <div className="t-caption"><p className="font-semibold text-ink">May be linked to bloating for some people.</p><p className="text-ink-muted">{item.note} Source: {item.source}.</p></div>;
}

function Suggestions({ title, note, list, answers, setAnswers, reviewed = false }: { reviewed?: boolean; title: string; note: string; list: Item[]; answers: Record<string, Answer>; setAnswers: (f: (a: Record<string, Answer>) => Record<string, Answer>) => void }) {
  if (!list.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <div><h3 className="t-body-strong">{title}</h3><Caption>{note}</Caption></div>
      <ul className="flex flex-col gap-2">
        {list.map((i) => {
          const evidence = reviewed ? reviewedIngredient(i.name) : undefined;
          return (
          <li key={i.name} className={`flex flex-col gap-2 rounded-[16px] border p-3 ${evidence ? "border-brand bg-subtle" : "border-line bg-surface"}`}>
            <div className="flex items-center justify-between gap-2"><span className={reviewed && !evidence ? "font-semibold capitalize text-ink-muted" : "t-body-strong capitalize"}>{i.name}</span><span className="t-caption">{tagLabel(i.food_group)}</span></div>
            {evidence && <ReviewedLabel item={evidence} />}
            <Segmented label={`Did you have ${i.name}?`} value={answers[i.name] ?? "not_sure"} onChange={(v) => setAnswers((a) => ({ ...a, [i.name]: v }))} options={ANSWERS} />
          </li>
        ); })}
      </ul>
    </section>
  );
}

/** Keep photo uploads below the hosting request limit before the server validates and cleans them. */
async function photoForUpload(file: File): Promise<File> {
  if (file.size <= aiProtection.photo_max_mb * 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, aiProtection.photo_max_px / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    if (!blob || blob.size > 4 * 1024 * 1024) throw new Error("Image is too large");
    return new File([blob], "meal.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
