// Add meal and edit meal (plan screens 20 and 21, ML-07, D30). The meal always saves first; the AI check is an
// editable assistant afterwards. What was seen in a photo, what is usually in the recipe and what the person
// confirmed are kept apart. Manual food groups work without AI, and unanswered stays unknown.
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "cn";
import { Camera, ImageUp, Pencil, RefreshCw, Trash2, Type, X, Plus, Check } from "lucide-react";
import { foodTags, options, question, tagLabel } from "@/lib/registry";
import { AI_FIXED_TEXT, AI_LIMITED_MESSAGE, AI_PAUSED_MESSAGE } from "@/lib/wording";
import { clock, NOW, uid, useApp, useSave, type Answer, type Ingredient, type Meal } from "../data/store";
import { Btn, Choice, LinkBtn, Notice, noteToast, Pill, SaveBar, savedToast, Sheet, SimTag, tween, useUi, Skeleton } from "../kit/kit";

const RECENT = ["Poha with peanuts", "Rajma chawal", "Masala chai and biscuits", "Curd rice"];
type Stage = "compose" | "consent" | "checking" | "dish" | "review" | "ai-error" | "manual" | "done";

/** Fixture answers for the simulated AI: what a provider might return, validated to the 12 food groups. */
function suggest(text: string, photo: boolean): { dishes: string[]; items: Ingredient[] } {
  const t = text.toLowerCase();
  const base: Ingredient[] = /rajma|dal|chole|bean/.test(t) || !t
    ? [{ name: "Kidney beans", group: "TAG-04", answer: "not_sure", source: "ai_confirmed", label: photo ? "seen_in_photo" : "usually_in_recipe" },
      { name: "Onion and garlic", group: "TAG-03", answer: "not_sure", source: "ai_confirmed", label: "usually_in_recipe" },
      { name: "Chilli", group: "TAG-08", answer: "not_sure", source: "ai_confirmed", label: "usually_in_recipe" }]
    : /chai|latte|curd|paneer|milk/.test(t)
      ? [{ name: "Milk", group: "TAG-01", answer: "not_sure", source: "ai_confirmed", label: photo ? "seen_in_photo" : "usually_in_recipe" }, { name: "Biscuits", group: "TAG-02", answer: "not_sure", source: "ai_confirmed", label: "usually_in_recipe" }]
      : [{ name: "Onion", group: "TAG-03", answer: "not_sure", source: "ai_confirmed", label: "usually_in_recipe" }, { name: "Peanuts", group: "TAG-07", answer: "not_sure", source: "ai_confirmed", label: photo ? "seen_in_photo" : "usually_in_recipe" }];
  return { dishes: [text || "Rajma chawal"], items: base };
}

const ANS: { v: Answer; l: string }[] = [{ v: "had", l: "Had" }, { v: "didnt_have", l: "Didn't have" }, { v: "not_sure", l: "Not sure" }];
function TriState({ value, onChange, label }: { value: Answer; onChange: (a: Answer) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1 rounded-[12px] bg-inset p-1">
      {ANS.map((a) => (
        <button key={a.v} type="button" role="radio" aria-checked={value === a.v} onClick={() => onChange(value === a.v ? "unknown" : a.v)}
          className={cn("press h-9 rounded-[9px] text-[13.5px] font-semibold", value === a.v ? (a.v === "had" ? "bg-brand text-on-brand" : "bg-card text-ink shadow-card") : "text-ink-2")}>{a.l}</button>
      ))}
    </div>
  );
}

/** Food groups by hand: every group starts unknown; only a tap records Had, Didn't have or Not sure. */
export function FoodGroups({ value, onChange }: { value: Ingredient[]; onChange: (v: Ingredient[]) => void }) {
  const get = (g: string) => value.find((i) => i.group === g && i.source === "user_added")?.answer ?? "unknown";
  const setG = (g: string, a: Answer) => {
    const rest = value.filter((i) => !(i.group === g && i.source === "user_added"));
    onChange(a === "unknown" ? rest : [...rest, { name: tagLabel(g), group: g, answer: a, source: "user_added" }]);
  };
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13.5px] text-ink-2">Mark only what you know. Groups you leave alone stay unknown, not No.</p>
      <ul className="flex flex-col divide-y divide-hair rounded-[16px] bg-card ring-1 ring-hair">
        {foodTags.map((t) => (
          <li key={t.id} className="flex flex-col gap-1.5 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2"><span className="text-[14.5px] font-medium">{t.label}</span>{get(t.id) === "unknown" && <span className="text-[12px] text-ink-3">Unknown</span>}</div>
            <TriState value={get(t.id)} onChange={(a) => setG(t.id, a)} label={t.label} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MealSheet({ open, onClose, startMode, id }: { open: boolean; onClose: () => void; startMode?: "typed" | "photo" | "manual"; id?: string }) {
  const { s, set, go } = useApp();
  const { reduce } = useUi();
  const editing = id ? s.today.meals.find((m) => m.id === id) ?? null : null;
  const future = s.release === "future";
  const [mode, setMode] = useState<"typed" | "photo" | "manual">(editing ? "manual" : startMode ?? (future ? "typed" : "manual"));
  const [text, setText] = useState(editing?.text ?? "");
  const [when, setWhen] = useState<string | null>("now");
  const [portion, setPortion] = useState<string | null>(editing?.portion ?? null);
  const [pace, setPace] = useState<string | null>(editing?.pace ?? null);
  const [origin, setOrigin] = useState<string | null>(editing?.origin ?? null);
  const [groups, setGroups] = useState<Ingredient[]>(editing?.groups ?? []);
  const [showGroups, setShowGroups] = useState(!!editing && editing.groups.length > 0);
  const [photo, setPhoto] = useState<null | "preview">(null);
  const [cameraTried, setCameraTried] = useState(false);
  const [stage, setStage] = useState<Stage>("compose");
  const [mealId, setMealId] = useState<string | null>(editing?.id ?? null);
  const [dishes, setDishes] = useState<{ name: string; state: "keep" | "edit" | "remove" }[]>([]);
  const [items, setItems] = useState<Ingredient[]>([]);
  const [added, setAdded] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errMode, setErrMode] = useState<string>("fail");
  const [saveDish, setSaveDish] = useState(false);
  const sv = useSave();
  const sv2 = useSave();
  const del = useSave();
  const dirty = stage === "compose" ? (text.trim().length > 0 || !!photo || groups.length > 0) && !editing ? true : !!editing && (text !== editing.text || groups !== editing.groups) : stage === "review" || stage === "dish";
  const at = editing?.at ?? NOW;

  const runCheck = (isPhoto: boolean) => {
    if (!s.account.aiConsent) { setStage("consent"); return; }
    setStage("checking");
    window.setTimeout(() => {
      const m = s.sim.ai;
      if (m === "fail" || m === "timeout" || m === "unavailable" || m === "limit") { setErrMode(m); setStage("ai-error"); return; }
      const r = suggest(text, isPhoto);
      setItems(r.items);
      if (isPhoto || m === "ambiguous") { setDishes((m === "ambiguous" ? [r.dishes[0]!, "Dal makhani"] : r.dishes).map((n) => ({ name: n, state: "keep" as const }))); setStage("dish"); }
      else setStage("review");
    }, 1600);
  };

  const saveMeal = () => {
    const meal: Meal = { id: mealId ?? uid(), at, text: text.trim() || "Meal from photo", source: mode === "photo" ? "photo" : mode === "manual" ? "manual" : "typed", portion: portion ?? undefined, pace: pace ?? undefined, origin: origin ?? undefined,
      groups: mode === "manual" || editing ? groups : [], check: groups.length ? "manual" : mode === "manual" ? "skipped" : "none", photo: mode === "photo", editedAt: editing ? NOW : undefined };
    sv.save(() => set((x) => ({ ...x, today: { ...x.today, meals: editing ? x.today.meals.map((mm) => (mm.id === meal.id ? { ...meal } : mm)) : [...x.today.meals, meal] } })), () => {
      setMealId(meal.id);
      savedToast(editing ? "Meal updated." : "Meal saved.");
      if (!editing && future && mode !== "manual") runCheck(mode === "photo"); else onClose();
    });
  };
  const saveGroups = (list: Ingredient[], how: "checked" | "manual" | "skipped") => {
    sv2.save(() => set((x) => ({ ...x, today: { ...x.today, meals: x.today.meals.map((mm) => (mm.id === mealId ? { ...mm, groups: list, check: how, text: dishes.find((d) => d.state !== "remove")?.name ?? mm.text } : mm)) } })), () => { savedToast("Food groups saved."); onClose(); });
  };
  const deleteMeal = () => del.save(() => set((x) => ({ ...x, today: { ...x.today, meals: x.today.meals.filter((mm) => mm.id !== id) } })), () => { savedToast("Meal deleted."); onClose(); });

  const title = editing ? "Edit meal" : stage === "compose" ? "Add meal" : stage === "dish" ? "Is this right?" : stage === "review" ? "Which of these did you have?" : stage === "consent" ? "Before the first check" : "Add meal";
  const observed = items.filter((i) => i.label === "seen_in_photo");
  const usual = items.filter((i) => i.label !== "seen_in_photo");

  const footer = stage === "compose" ? (
    <div className="flex flex-col gap-2">
      <SaveBar state={sv.state} onSave={saveMeal} onCheck={sv.check} label={editing ? "Save changes" : "Save meal"} disabled={!text.trim() && !photo}
        note={!text.trim() && !photo ? (mode === "photo" ? "Add a photo or type what you had." : "Type what you had to save.") : future && mode !== "manual" && !editing ? "The meal saves first; the ingredient check comes after." : undefined} />
    </div>
  ) : stage === "review" ? (
    <SaveBar state={sv2.state} onSave={() => saveGroups([...items, ...groups.filter((g) => g.source === "user_added")], "checked")} onCheck={sv2.check} label="Save food groups" />
  ) : stage === "dish" ? (
    <Btn size="lg" className="w-full" onClick={() => setStage("review")} disabled={!dishes.some((d) => d.state !== "remove")}>Continue</Btn>
  ) : stage === "ai-error" || stage === "manual" ? (
    <SaveBar state={sv2.state} onSave={() => saveGroups(groups, groups.length ? "manual" : "skipped")} onCheck={sv2.check} label={groups.length ? "Save food groups" : "Done, without food groups"} />
  ) : undefined;

  return (
    <Sheet open={open} title={title} onClose={onClose} dirty={dirty && sv.state !== "saved"} busy={sv.busy || sv2.busy || stage === "checking"} footer={footer}
      desc={editing ? `Logged at ${clock(at)}. Changing other details keeps this time.` : stage !== "compose" && mealId ? "Your meal is saved." : undefined}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={stage + mode} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={tween(reduce)} className="flex flex-col gap-6">
          {stage === "compose" && (
            <>
              {!editing && (
                <div role="tablist" aria-label={question("ML-01").prompt} className="grid grid-cols-3 gap-1 rounded-full bg-inset p-1">
                  {([["typed", "Type it", Type], ["photo", "Photo", Camera], ["manual", "By hand", Pencil]] as const).filter(([m]) => future || m !== "photo").map(([m, l, I]) => (
                    <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("press inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold", mode === m ? "bg-card text-ink shadow-card" : "text-ink-2")}><I className="size-4" />{l}</button>
                  ))}
                </div>
              )}
              {!future && !editing && <Notice title="Food groups by hand">The ingredient check is off in this beta round, so you can mark food groups yourself. Possible triggers can then compare them.</Notice>}
              <div className="flex flex-col gap-2">
                <p className="text-[15px] font-semibold">{question("ML-02").prompt}</p>
                <div className="flex gap-2">
                  <Pill tone="neutral">Today</Pill>
                  <label className="relative"><Pill tone="neutral">{editing ? clock(at) : when === "now" ? "2:35 pm, now" : "Choose time"}</Pill>
                    {!editing && <select aria-label="Time" value={when ?? "now"} onChange={(e) => setWhen(e.target.value)} className="absolute inset-0 opacity-0"><option value="now">Now</option><option value="choose_time">Choose time</option></select>}</label>
                </div>
              </div>
              {mode === "photo" ? (
                <PhotoPicker photo={photo} setPhoto={setPhoto} cameraTried={cameraTried} setCameraTried={setCameraTried} onType={() => setMode("typed")} />
              ) : null}
              <div className="flex flex-col gap-2">
                <label htmlFor="meal-text" className="text-[15px] font-semibold">{mode === "photo" ? "Name it (optional)" : question("ML-01").prompt}</label>
                <textarea id="meal-text" value={text} onChange={(e) => setText(e.target.value.slice(0, 300))} rows={2} placeholder="For example: rajma chawal with salad"
                  className="resize-none rounded-[16px] bg-inset px-3.5 py-3 text-[17px] outline-none ring-0 focus:ring-2 focus:ring-brand" />
                {!editing && <div className="flex flex-wrap gap-2" aria-label="Recent">{RECENT.map((r) => <button key={r} type="button" onClick={() => setText(r)} className={cn("press rounded-full px-3 py-1.5 text-[13.5px] font-medium ring-1", text === r ? "bg-ink text-card ring-ink" : "bg-card text-ink ring-edge")}>{r}</button>)}</div>}
              </div>
              <Choice label={question("ML-04").prompt} hint="(optional)" value={portion} onChange={setPortion} options={options("ML-04")} />
              <Choice label={question("ML-05").prompt} hint="(optional)" value={pace} onChange={setPace} options={options("ML-05").filter((o) => o.value !== "skip")} />
              <Choice label={question("ML-06").prompt} hint="(optional)" value={origin} onChange={setOrigin} options={options("ML-06").filter((o) => o.value !== "skip")} />
              {(mode === "manual" || editing) && (showGroups ? <div className="flex flex-col gap-2"><p className="text-[15px] font-semibold">Food groups <span className="font-normal text-ink-3">(optional)</span></p><FoodGroups value={groups} onChange={setGroups} /></div>
                : <Btn kind="secondary" onClick={() => setShowGroups(true)}><Plus className="size-4" />Add food groups</Btn>)}
              {editing && (confirmDelete ? (
                <div role="alertdialog" aria-label="Delete this meal?" className="flex flex-col gap-2 rounded-[16px] bg-alert-soft p-4">
                  <p className="font-semibold">Delete this meal?</p>
                  <p className="text-[14px] text-ink-2">It leaves your diary and your comparisons. Doctor reports made before now still show it; make a new one to leave it out.</p>
                  <SaveBar state={del.state} onSave={deleteMeal} onCheck={del.check} label="Delete meal" savingLabel="Deleting…" />
                  <Btn kind="outline" onClick={() => setConfirmDelete(false)}>Keep it</Btn>
                </div>
              ) : <Btn kind="ghost" className="text-alert hover:bg-alert-soft" onClick={() => setConfirmDelete(true)}><Trash2 className="size-4" />Delete meal</Btn>)}
            </>
          )}

          {stage === "consent" && (
            <div className="flex flex-col gap-4">
              <p className="text-[15px] leading-6">{question("CN-04").prompt}</p>
              <Btn onClick={() => { set((x) => ({ ...x, account: { ...x.account, aiConsent: true } })); runCheck(mode === "photo"); }}>Agree and check</Btn>
              <Btn kind="outline" onClick={() => setStage("manual")}>Not now, add food groups by hand</Btn>
            </div>
          )}

          {stage === "checking" && (
            <div className="flex flex-col gap-4" role="status" aria-live="polite">
              {mode === "photo" ? <PhotoBox scanning /> : null}
              <div className="flex items-center gap-2"><SimTag>Simulated AI</SimTag><span className="text-[15px] font-semibold">{mode === "photo" ? "Looking at the photo…" : "Checking ingredients…"}</span></div>
              <p className="text-[14px] text-ink-2">Your meal is already saved. This only suggests food groups for you to confirm.</p>
              <div className="flex flex-col gap-2"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12 w-3/4" /></div>
              <LinkBtn onClick={() => setStage("manual")}>Add by hand instead</LinkBtn>
            </div>
          )}

          {stage === "dish" && (
            <div className="flex flex-col gap-4">
              {mode === "photo" && <PhotoBox />}
              <div className="flex items-center gap-2"><SimTag>Simulated AI</SimTag><p className="text-[15px] font-semibold">Looks like: {dishes.filter((d) => d.state !== "remove").map((d) => d.name).join(", ") || "nothing kept"}. Is this right?</p></div>
              <ul className="flex flex-col gap-2">
                {dishes.map((d, i) => (
                  <li key={i} className={cn("flex flex-col gap-2 rounded-[16px] bg-card p-3 ring-1 ring-hair", d.state === "remove" && "opacity-55")}>
                    {d.state === "edit" ? <input aria-label="Dish name" value={d.name} autoFocus onChange={(e) => setDishes(dishes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className="h-11 rounded-[12px] bg-inset px-3 text-[16px] outline-none focus:ring-2 focus:ring-brand" />
                      : <p className={cn("text-[16px] font-semibold", d.state === "remove" && "line-through")}>{d.name}</p>}
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["keep", "edit", "remove"] as const).map((k) => <button key={k} type="button" aria-pressed={d.state === k} onClick={() => setDishes(dishes.map((x, j) => (j === i ? { ...x, state: k } : x)))} className={cn("press h-9 rounded-full text-[13.5px] font-semibold", d.state === k ? "bg-ink text-card" : "bg-inset text-ink-2")}>{k === "keep" ? "Keep" : k === "edit" ? "Edit" : "Remove"}</button>)}
                    </div>
                  </li>
                ))}
              </ul>
              <LinkBtn onClick={() => setDishes([...dishes, { name: "", state: "edit" }])}>Add a dish</LinkBtn>
            </div>
          )}

          {stage === "review" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2"><SimTag>Simulated AI</SimTag><p className="text-[14px] text-ink-2">{AI_FIXED_TEXT}</p></div>
              <div className="grid grid-cols-2 gap-2">
                <Btn kind="secondary" size="sm" onClick={() => setItems(items.map((i) => ({ ...i, answer: "had" })))}>Had all of these</Btn>
                <Btn kind="secondary" size="sm" onClick={() => setItems(items.map((i) => ({ ...i, answer: "didnt_have" })))}>None of these</Btn>
              </div>
              {observed.length > 0 && <SuggestionList title="Seen in the photo" note="Visible in your photo. Check it is right." list={observed} all={items} setAll={setItems} />}
              <SuggestionList title={observed.length ? "Usually in this recipe" : "Often in this dish"} note="Not seen. Common in the usual recipe, so it may not be in yours." list={usual} all={items} setAll={setItems} />
              <div className="flex gap-2">
                <input aria-label={question("ML-09").prompt} placeholder={question("ML-09").prompt} value={added} onChange={(e) => setAdded(e.target.value.slice(0, 60))} className="h-11 min-w-0 flex-1 rounded-[12px] bg-inset px-3 text-[15px] outline-none focus:ring-2 focus:ring-brand" />
                <Btn kind="outline" size="md" disabled={!added.trim()} onClick={() => { setItems([...items, { name: added.trim(), group: "other", answer: "had", source: "user_added" }]); setAdded(""); }}>Add</Btn>
              </div>
              <div className="flex flex-col gap-1">
                <LinkBtn onClick={() => saveGroups(items.map((i) => ({ ...i, answer: "unknown", source: "dont_know" })), "skipped")}>I don&apos;t know what was in it</LinkBtn>
                <LinkBtn onClick={() => setItems(items.map((i) => ({ ...i, answer: "had", source: "guess" })))}>Assume the usual recipe</LinkBtn>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-[14px] bg-inset px-3.5 py-3 text-[15px] font-medium">{question("ML-12").prompt}<input type="checkbox" checked={saveDish} onChange={(e) => setSaveDish(e.target.checked)} className="size-5 accent-[var(--brand)]" /></label>
            </div>
          )}

          {stage === "ai-error" && (
            <div className="flex flex-col gap-4">
              <AiError mode={errMode} onRetry={() => runCheck(mode === "photo")} />
              <p className="text-[15px] font-semibold">Food groups <span className="font-normal text-ink-3">(optional)</span></p>
              <FoodGroups value={groups} onChange={setGroups} />
            </div>
          )}
          {stage === "manual" && (
            <div className="flex flex-col gap-3"><Notice kind="ok" title="Your meal is saved.">Add food groups yourself now, or later from Today.</Notice><FoodGroups value={groups} onChange={setGroups} /></div>
          )}
        </motion.div>
      </AnimatePresence>
      {stage === "compose" && mode !== "manual" && future && !editing && <LinkBtn onClick={() => go("privacy-settings")}>How meal photos and dish names are handled</LinkBtn>}
    </Sheet>
  );
}

function SuggestionList({ title, note, list, all, setAll }: { title: string; note: string; list: Ingredient[]; all: Ingredient[]; setAll: (v: Ingredient[]) => void }) {
  if (!list.length) return null;
  return (
    <section className="flex flex-col gap-2">
      <div><h3 className="text-[15px] font-semibold">{title}</h3><p className="text-[13px] text-ink-2">{note}</p></div>
      <ul className="flex flex-col gap-2">
        {list.map((i) => (
          <li key={i.name} className="flex flex-col gap-2 rounded-[16px] bg-card p-3 ring-1 ring-hair">
            <div className="flex items-center justify-between gap-2"><span className="text-[15px] font-semibold">{i.name}</span><span className="text-[12.5px] text-ink-2">{i.group === "other" ? "Other" : tagLabel(i.group)}</span></div>
            <TriState value={i.answer} label={i.name} onChange={(a) => setAll(all.map((x) => (x === i ? { ...x, answer: a } : x)))} />
            {i.answer === "unknown" && <p className="text-[12px] text-ink-3">Left unanswered: saved as unknown.</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AiError({ mode, onRetry }: { mode: string; onRetry: () => void }) {
  if (mode === "unavailable") return <Notice kind="sim" title={AI_PAUSED_MESSAGE}>Simulated: the check is switched off. Add food groups by hand below.</Notice>;
  if (mode === "limit") return <Notice kind="sim" title={AI_LIMITED_MESSAGE}>Simulated: this month&apos;s AI spending limit is reached, so no paid request was made.</Notice>;
  return <Notice kind="alert" title={mode === "timeout" ? "The check took too long and stopped." : "The check didn't work this time."} action={<Btn kind="outline" size="sm" onClick={onRetry}><RefreshCw className="size-4" />Try the check again</Btn>}>Your meal is saved. Nothing was charged twice: a retry reuses this meal&apos;s request.</Notice>;
}

function PhotoBox({ scanning }: { scanning?: boolean }) {
  return (
    <div className="relative h-[180px] overflow-hidden rounded-[18px]" style={{ background: "radial-gradient(circle at 40% 45%, #b5562a 0 18%, #e8d9b8 19% 34%, #f4efe4 35% 52%, #7a8f5a 53% 60%, #f4efe4 61%), #efe8da" }} role="img" aria-label="Your meal photo (sample)">
      <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[11.5px] font-semibold text-white">Sample photo</span>
      {scanning && <span className="scan" aria-hidden />}
    </div>
  );
}
function PhotoPicker({ photo, setPhoto, cameraTried, setCameraTried, onType }: { photo: null | "preview"; setPhoto: (p: null | "preview") => void; cameraTried: boolean; setCameraTried: (b: boolean) => void; onType: () => void }) {
  const { s } = useApp();
  const denied = s.sim.camera === "denied" && cameraTried;
  if (photo) return (
    <div className="flex flex-col gap-2">
      <PhotoBox />
      <div className="grid grid-cols-2 gap-2"><Btn kind="outline" size="sm" onClick={() => setPhoto(null)}><RefreshCw className="size-4" />Replace</Btn><Btn kind="outline" size="sm" onClick={() => setPhoto(null)}><X className="size-4" />Remove</Btn></div>
      <p className="text-[12.5px] text-ink-2">Resized to about 1,000 px; location and device details are removed before it is sent. {s.account.keepPhotos ? "A copy is kept with the meal (Keep my meal photos is on)." : "Deleted after the check (Keep my meal photos is off)."}</p>
    </div>
  );
  return (
    <div className="flex flex-col gap-2">
      {denied && <Notice kind="alert" title="Camera access is off for this site.">Choose a photo from your library, or type the meal instead. You can allow the camera in your browser settings.</Notice>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { setCameraTried(true); if (s.sim.camera === "allowed") setPhoto("preview"); }} className="press flex flex-col items-center gap-2 rounded-[18px] bg-inset py-5 text-[14.5px] font-semibold"><Camera className="size-6 text-meal" />Take a photo</button>
        <button type="button" onClick={() => setPhoto("preview")} className="press flex flex-col items-center gap-2 rounded-[18px] bg-inset py-5 text-[14.5px] font-semibold"><ImageUp className="size-6 text-meal" />Choose from library</button>
      </div>
      {denied && <Btn kind="ghost" onClick={onType}>Type it instead</Btn>}
    </div>
  );
}
export const _unused = { Check, useMemo, noteToast };
