"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, Lock, Pencil, Plus, Type } from "lucide-react";
import { motion } from "motion/react";
import { Button, Caption, Card, Chip, Field, Label, ProTag, SaveStatus, Segmented, Sheet, inputClass } from "@/components/ui";
import { QuestionField } from "@/components/question";
import { AmbiguousChoice, TimePick, timeMissing, type TimeValue } from "@/components/timepick";
import { useSave } from "@/lib/client/hooks";
import { api, ApiFailure, deviceZone, newKey } from "@/lib/client/api";
import { aiProtection, question, tagLabel } from "@/lib/registry";
import { AI_FIXED_TEXT } from "@/lib/wording";
import type { State } from "./types";
import { FoodGroupsField, groupsBody, type GroupAnswer } from "./food-groups";

type Item = { name: string; food_group: string; source_label: "seen_in_photo" | "usually_in_recipe" };
type Check = { status: string; dishes: string[]; items: Item[]; message: string | null; provider_label: string };
type Answer = "had" | "didnt_have" | "not_sure";
type Mode = "typed" | "photo" | "manual";
// compose → (typed) saved → checking → review | after;  (photo) checking → dish → review → saved
type Stage = "compose" | "consent" | "checking" | "dish" | "review" | "after";
type Dish = { name: string; state: "keep" | "edit" | "remove" };
const UNITS = ["slices", "pieces", "cups", "bowls", "plates", "cans_or_bottles", "fl_oz", "ml"];
const ANSWERS: Array<{ value: Answer; label: string }> = [{ value: "had", label: "Had" }, { value: "didnt_have", label: "Didn't have" }, { value: "not_sure", label: "Not sure" }];

type Props = { open: boolean; onOpenChange: (o: boolean) => void; state: State; onSaved: (text: string) => void };

/**
 * Screens 20 and 21 in the approved design (D43): Type it, Photo or By hand. A meal always saves.
 * Typed: the meal saves first, then the ingredient check suggests food groups to confirm (saved with
 * PUT /ingredients). Photo: the dish name comes from the photo, so the meal saves once the person has
 * confirmed the dish (ML-07) and the list; it is never stored under a placeholder name.
 * By hand: food groups marked by the person (D30). Untouched stays unknown, never "Didn't have".
 */
export function MealSheet({ open, onOpenChange, state, onSaved }: Props) {
  const pro = state.plan === "pro";
  // Invited beta without AI: no ingredient check, no photo, and no advert for them. Manual logging is unchanged.
  const off = new Set(state.unavailable ?? []);
  const checkOn = pro && !off.has("ai_ingredient_check");
  const photoOn = pro && !off.has("meal_photos");
  const dishesOn = checkOn && !off.has("saved_dishes");
  const modes: Mode[] = pro ? (["typed", ...(photoOn ? ["photo"] : []), "manual"] as Mode[]) : ["typed"];
  const zone = deviceZone();
  const saveKey = useRef(newKey());
  const [mode, setMode] = useState<Mode>(checkOn || !pro ? "typed" : "manual");
  const [stage, setStage] = useState<Stage>("compose");
  const [text, setText] = useState("");
  const [when, setWhen] = useState<TimeValue>({ mode: "now", zone });
  const [portion, setPortion] = useState<string | null>(null);
  const [count, setCount] = useState("");
  const [unit, setUnit] = useState("pieces");
  const [pace, setPace] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [source, setSource] = useState<"typed" | "recent" | "saved_dish">("typed");
  const [dishId, setDishId] = useState<string | null>(null);
  const [meal, setMeal] = useState<{ id: string; revision: number } | null>(null); // the typed meal, once saved
  const [check, setCheck] = useState<Check | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const pendingPhoto = useRef<File | null>(null); // a photo waiting for the AI consent answer
  const run = useRef(0); // the latest check; an abandoned one is ignored when it answers
  const [agreeing, setAgreeing] = useState(false);
  const consentKey = useRef(newKey());
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [added, setAdded] = useState<string[]>([]);
  const [addText, setAddText] = useState("");
  const [asDish, setAsDish] = useState(false);
  const [place, setPlace] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [groups, setGroups] = useState<Record<string, GroupAnswer>>({});
  const [checkFailed, setCheckFailed] = useState(false); // the check request itself failed: it can be tried again
  const cameraRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string; readable: boolean } | null>(null);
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

  const shortcuts = [...new Set([...(state.pro?.frequent_dishes ?? []), ...(state.recent_dishes ?? [])])].slice(0, 6);
  const kept = dishes.filter((d) => d.state !== "remove" && d.name.trim()).map((d) => d.name.trim());
  const dishText = (fromPhoto ? text.trim() || kept.join(", ") : text.trim()).slice(0, 300);

  function base(offset?: number): Record<string, unknown> {
    const eaten = when.mode === "now" || when.mode === "unknown" ? { mode: "now", zone } : { ...when, ...(offset !== undefined ? { offset_min: offset } : {}) };
    const body: Record<string, unknown> = { save_key: saveKey.current, dish_text: dishText, eaten, source: fromPhoto ? "photo" : dishId ? "typed" : source };
    if (portion) body.portion = portion;
    if (count && Number(count) > 0) body.amount = { count: Number(count), unit };
    if (pace) body.pace = pace;
    if (origin) body.origin = origin;
    if (!pro && body.source !== "typed" && body.source !== "recent") body.source = "typed";
    return body;
  }
  const close = () => onOpenChange(false);

  // Save from the first step. A typed meal on Pro then goes on to the check; everything else is done.
  async function saveMeal(offset?: number) {
    const body = base(offset);
    if (dishId) body.saved_dish_id = dishId;
    else if (mode === "manual" && Object.keys(groups).length) body.food_groups = groupsBody(groups);
    const out = await save.run("POST", "/v1/meals", body);
    if (!out) return;
    onSaved("Meal saved.");
    if (checkOn && mode !== "manual" && !dishId) { setMeal({ id: out.meal.id, revision: out.meal.revision }); setGroups({}); await runCheck(); }
    else close();
  }

  async function runCheck() {
    const id = ++run.current;
    setStage("checking"); setNotice(null);
    try {
      // The same save key every time, so trying again never creates a second suggestion record.
      const res = await api<Check>("POST", "/v1/food-suggestions", { save_key: saveKey.current, dish_text: text.trim() });
      if (id !== run.current) return;
      setCheck(res); setCheckFailed(false); setStage(res.status === "ok" && res.items.length ? "review" : "after");
    } catch (e) {
      if (id !== run.current) return;
      if (e instanceof ApiFailure && e.code === "CONSENT_REQUIRED") { setStage("consent"); return; }
      setCheck(null); setCheckFailed(true); setStage("after");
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
      const res = await api<Check>("POST", "/v1/meal-photos", undefined, { form });
      if (id !== run.current) return;
      if (res.status === "ok") {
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

  // The answers from the list (ML-03), plus any ingredient the person added (ML-09).
  function marked(): Record<string, unknown> {
    return {
      mode: "marked",
      ingredients: [
        ...(check?.items ?? []).map((i) => ({ name: i.name, answer: answers[i.name] ?? "not_sure", kind: "listed" })),
        ...added.map((name) => ({ name, answer: "had", kind: "added" })),
      ],
      ...(asDish ? { save_as_dish: place.trim() ? { place: place.trim() } : {} } : {}),
    };
  }
  // Typed: the meal exists, so the answers replace its ingredients. Photo: the meal saves now, with them.
  async function saveAnswers(extra: Record<string, unknown>) {
    if (meal) {
      const out = await after.run("PUT", `/v1/meals/${meal.id}/ingredients`, extra);
      if (out) { onSaved("Food groups saved."); close(); }
    } else {
      const out = await save.run("POST", "/v1/meals", { ...base(), ...extra });
      if (out) { onSaved("Meal saved."); close(); }
    }
  }
  async function saveGroupsByHand() {
    if (!meal) return;
    const out = await after.run("PUT", `/v1/meals/${meal.id}/food-groups`, { groups: groupsBody(groups) }, { ifMatch: meal.revision });
    if (out) { onSaved("Food groups saved."); close(); }
  }

  const busy = save.saving || after.saving;
  const title = stage === "compose" || stage === "checking" || stage === "after" ? "Add meal" : stage === "consent" ? "Before the first check" : stage === "dish" ? "Is this right?" : "Which of these did you have?";
  const dirty = stage === "compose" ? (!!text.trim() || !!photo || Object.keys(groups).length > 0) && !save.saving : stage === "dish" || stage === "review" ? !busy : stage === "after" ? Object.keys(groups).length > 0 && !busy : false;
  const observed = (check?.items ?? []).filter((i) => i.source_label === "seen_in_photo");
  const usual = (check?.items ?? []).filter((i) => i.source_label !== "seen_in_photo");
  const ml07 = question("ML-07").input as { options?: Array<{ value: Dish["state"]; label: string }>; add?: string };

  // Design v3: each step's main action sits in the sheet's sticky footer.
  const footer = stage === "compose" ? <>
    <SaveStatus state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} onCheck={async () => { if ((await save.check()).ok) { onSaved("Meal saved."); close(); } }} />
    <Button size="lg" onClick={() => saveMeal()} disabled={!text.trim() || timeMissing(when) || save.saving}>{save.saving ? "Saving…" : "Save meal"}</Button>
    {!text.trim()
      ? <Caption className="text-center">{mode === "photo" ? "Add a photo, or type what you had to save." : "Type what you had to save."}</Caption>
      : checkOn && mode !== "manual" && !dishId && <Caption className="text-center">The meal saves first; the ingredient check comes after.</Caption>}
  </> : stage === "dish" ? <Button size="lg" disabled={!kept.length} onClick={() => setStage("review")}>Continue</Button>
  : stage === "review" && check ? <>
    <SaveStatus state={meal ? after.state : save.state} error={meal ? after.error : save.error} onCheck={async () => { if ((await (meal ? after : save).check()).ok) { onSaved(meal ? "Food groups saved." : "Meal saved."); close(); } }} />
    <Button size="lg" disabled={busy || !dishText} onClick={() => saveAnswers(marked())}>{busy ? "Saving…" : meal ? "Save food groups" : "Save meal"}</Button>
  </> : stage === "after" ? <>
    <SaveStatus state={after.state} error={after.error} onCheck={async () => { if ((await after.check()).ok) { onSaved("Food groups saved."); close(); } }} />
    {Object.keys(groups).length
      ? <Button size="lg" disabled={busy} onClick={saveGroupsByHand}>{busy ? "Saving…" : "Save food groups"}</Button>
      : <Button size="lg" variant="secondary" onClick={close}>Done, without food groups</Button>}
  </> : undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} dirty={dirty} busy={busy || agreeing} footer={footer} description={meal && stage !== "compose" ? "Your meal is saved." : undefined}>
      {stage === "compose" && (
        <>
          {modes.length > 1 && (
            <div role="radiogroup" aria-label="How do you want to add it?" className="flex flex-wrap gap-1 rounded-[1.5rem] bg-subtle p-1">
              {modes.map((m) => {
                const Icon = m === "typed" ? Type : m === "photo" ? Camera : Pencil;
                const on = mode === m;
                return (
                  <button key={m} type="button" role="radio" aria-checked={on} onClick={() => { setMode(m); setPhoto(null); setNotice(null); }}
                    className={`relative inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill px-3 text-[0.875rem] font-semibold ${on ? "text-ink" : "text-ink-muted hover:text-ink"}`}>
                    {on && <motion.span layoutId="meal-mode" transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="absolute inset-0 rounded-pill bg-surface shadow-card" />}
                    <span className="relative inline-flex items-center gap-1.5"><Icon size={16} strokeWidth={1.9} aria-hidden />{m === "typed" ? "Type it" : m === "photo" ? "Photo" : "By hand"}</span>
                  </button>
                );
              })}
            </div>
          )}
          {mode === "manual" && !checkOn && (
            <div className="rounded-[16px] bg-subtle p-4"><p className="t-body-strong">Food groups by hand</p><Caption className="mt-1">Mark the food groups you had, so Possible triggers can compare them.</Caption></div>
          )}
          <div className="flex flex-col gap-3">
            <p className="t-body-strong">{question("ML-02").prompt}</p>
            <TimePick name="When did you have it?" value={when} onChange={setWhen} allowApproximate={false} />
          </div>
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
            <textarea className={`${inputClass} min-h-20 py-3`} maxLength={300} value={text} onChange={(e) => { setText(e.target.value); setDishId(null); setSource("typed"); }} placeholder="For example: rajma chawal with salad" />
          </Field>
          {(shortcuts.length > 0 || (pro && (state.pro?.saved_dishes?.length ?? 0) > 0)) && (
            <div className="-mt-3 flex flex-col gap-2">
              {pro && (state.pro?.saved_dishes?.length ?? 0) > 0 && (
                <>
                  <Label>Your saved dishes</Label>
                  <div className="flex flex-wrap gap-2">
                    {state.pro!.saved_dishes!.map((d) => <Chip key={d.id} role="radio" selected={dishId === d.id} onClick={() => { setDishId(d.id); setText(d.place ? `${d.name} – ${d.place}` : d.name); setSource("saved_dish"); }}>{d.name}{d.place ? ` – ${d.place}` : ""}</Chip>)}
                  </div>
                </>
              )}
              {shortcuts.length > 0 && (
                <>
                  <Label>Recent</Label>
                  <div className="flex flex-wrap gap-2">{shortcuts.map((d) => <Chip key={d} role="radio" selected={text === d && !dishId} onClick={() => { setText(d); setDishId(null); setSource("recent"); }}>{d}</Chip>)}</div>
                </>
              )}
            </div>
          )}
          {!pro && !off.has("ai_ingredient_check") && (
            <div className="flex items-center justify-between gap-2 rounded-[16px] bg-subtle p-4 text-ink-muted">
              <span className="inline-flex items-center gap-2"><Lock size={18} strokeWidth={1.75} aria-hidden />Photo and ingredient check</span>
              <Link href="/upgrade" className="inline-flex min-h-11 items-center font-semibold">See Pro<ProTag /></Link>
            </div>
          )}
          {notice && <p role="status" className="rounded-[14px] bg-subtle p-3 t-caption text-ink">{notice}</p>}
          <div className="flex flex-col gap-3">
            <QuestionField id="ML-04" value={portion} onChange={(v) => setPortion(v as string | null)} />
            <div className="flex gap-2">
              <label className="flex-1"><span className="sr-only">Amount (optional)</span><input className={inputClass} inputMode="decimal" placeholder="Amount (optional)" value={count} onChange={(e) => setCount(e.target.value.replace(/[^0-9.]/g, ""))} /></label>
              <label className="flex-1"><span className="sr-only">Unit</span>
                <select className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((u) => <option key={u} value={u}>{u.replace(/_/g, " ")}</option>)}</select>
              </label>
            </div>
          </div>
          <QuestionField id="ML-05" value={pace} onChange={(v) => setPace(v as string | null)} hide={["skip"]} />
          <QuestionField id="ML-06" value={origin} onChange={(v) => setOrigin(v as string | null)} hide={["skip"]} />
          {mode === "manual" && !dishId && <FoodGroupsField value={groups} onChange={setGroups} />}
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
            : <Button variant="secondary" onClick={() => { pendingPhoto.current = null; setPhoto(null); setMode("typed"); setStage("compose"); setNotice("Type what you had instead. Your meal saves as usual."); }}>Not now, type it instead</Button>}
          {notice && <p role="alert" className="t-caption text-ink">{notice}</p>}
        </>
      )}

      {stage === "checking" && (
        <div role="status" aria-live="polite" className="flex flex-col gap-4">
          {mode === "photo" && <div aria-hidden className="skeleton h-40 w-full rounded-[18px]" />}
          <p className="t-body-strong">{mode === "photo" ? "Looking at the photo…" : "Checking ingredients…"}</p>
          <Caption>{meal ? "Your meal is already saved. This only suggests food groups for you to confirm." : "Nothing is saved yet. You confirm the dish and the list first."}</Caption>
          <div aria-hidden className="flex flex-col gap-2"><div className="skeleton h-12" /><div className="skeleton h-12" /><div className="skeleton h-12 w-3/4" /></div>
          <Button variant="quiet" onClick={() => { run.current++; if (meal) { setCheck(null); setCheckFailed(false); setStage("after"); } else { setPhoto(null); saveKey.current = newKey(); setMode("manual"); setStage("compose"); } }}>Add by hand instead</Button>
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
          <Button variant="secondary" onClick={() => setDishes([...dishes, { name: "", state: "edit" }])}><Plus size={18} strokeWidth={1.9} aria-hidden />{ml07.add ?? "Add a dish"}</Button>
        </>
      )}

      {stage === "review" && check && (
        <>
          <p className="t-body-strong">{dishText}</p>
          <Caption>{AI_FIXED_TEXT}{check.provider_label && check.provider_label !== "AI suggestion" ? ` (${check.provider_label})` : ""}</Caption>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={question("ML-08").prompt}>
            <Button variant="secondary" onClick={() => setAnswers(Object.fromEntries(check.items.map((i) => [i.name, "had"])))}>Had all of these</Button>
            <Button variant="secondary" onClick={() => setAnswers(Object.fromEntries(check.items.map((i) => [i.name, "didnt_have"])))}>None of these</Button>
          </div>
          {observed.length > 0 && <Suggestions title="Seen in the photo" note="Visible in your photo. Check it is right." list={observed} answers={answers} setAnswers={setAnswers} />}
          <Suggestions title={observed.length ? "Usually in this recipe" : "Often in this dish"} note={fromPhoto ? "Not seen. Common in the usual recipe, so it may not be in yours." : "Common in the usual recipe, so it may not be in yours."} list={usual} answers={answers} setAnswers={setAnswers} />
          <Caption>Anything you leave untouched is saved as Not sure, never as Didn&apos;t have.</Caption>
          <div className="flex flex-col gap-2">
            <Label>{question("ML-09").prompt}</Label>
            {added.length > 0 && <div className="flex flex-wrap gap-2">{added.map((a) => <Chip key={a} selected onClick={() => setAdded((x) => x.filter((y) => y !== a))}>{a}</Chip>)}</div>}
            <div className="flex gap-2">
              <input className={inputClass} maxLength={60} value={addText} onChange={(e) => setAddText(e.target.value)} aria-label="Ingredient not in this list" placeholder="For example: garlic" />
              <Button variant="secondary" full={false} disabled={!addText.trim()} onClick={() => { setAdded((x) => [...new Set([...x, addText.trim().toLowerCase()])]); setAddText(""); }}>Add</Button>
            </div>
          </div>
          {dishesOn && (
            <>
              <label className="flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-subtle px-4 py-3">
                <span className="t-body-strong">{question("ML-12").prompt}</span>
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={asDish} onChange={(e) => setAsDish(e.target.checked)} />
              </label>
              {asDish && <Field label="Place (optional)" hint="For example: Chipotle"><input className={inputClass} maxLength={80} value={place} onChange={(e) => setPlace(e.target.value)} /></Field>}
            </>
          )}
          <div className="flex flex-col gap-1">
            <Button variant="quiet" disabled={busy} onClick={() => saveAnswers({ mode: "dont_know" })}>{question("ML-10").prompt}</Button>
            <Button variant="quiet" disabled={busy} onClick={() => saveAnswers({ mode: "assume_usual" })}>{question("ML-11").prompt}</Button>
            <Caption>&quot;Assume the usual recipe&quot; is saved as a guess. It shows in your history but is left out of comparisons.</Caption>
          </div>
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

function Suggestions({ title, note, list, answers, setAnswers }: { title: string; note: string; list: Item[]; answers: Record<string, Answer>; setAnswers: (f: (a: Record<string, Answer>) => Record<string, Answer>) => void }) {
  if (!list.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-label={title}>
      <div><h3 className="t-body-strong">{title}</h3><Caption>{note}</Caption></div>
      <ul className="flex flex-col gap-2">
        {list.map((i) => (
          <li key={i.name} className="flex flex-col gap-2 rounded-[16px] bg-surface p-3 shadow-card">
            <div className="flex items-center justify-between gap-2"><span className="t-body-strong capitalize">{i.name}</span><span className="t-caption">{tagLabel(i.food_group)}</span></div>
            <Segmented label={`Did you have ${i.name}?`} value={answers[i.name] ?? "not_sure"} onChange={(v) => setAnswers((a) => ({ ...a, [i.name]: v }))} options={ANSWERS} />
          </li>
        ))}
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
