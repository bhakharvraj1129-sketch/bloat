"use client";
/* eslint-disable react-hooks/refs, react-hooks/immutability, react-hooks/purity --
   The sample phone is an imperative player ported from the reference (player.js): its state lives in one mutable
   model read during render, and every change ends in an explicit rerender(). The React Compiler is not enabled in
   this project, so these compiler-only rules do not apply to this file. */
// The Silver home page (owner, 15 Dec 2026; DECISIONS.md choice 54): the approved reference's page (Bloat-Silver.html,
// revision dc37bf18, player.js) as one React component. The header, the masked headline, the playback controls and the
// metal phone with its sample journal; below them "How it works", "A day in review" and "Free and Pro". The sample
// phone runs on its own motion clock (speed, pause, only while on screen) and never touches the API or anyone's
// records. Real sign-in, the public pages and the legal line stay as links.
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BrandMark, SIcon, Waves } from "@/components/silver/art";
import { ICONS, type IconName } from "@/lib/silver/art";
import { Choreographer, EASE, SPRING } from "@/lib/silver/motion";
import { reducedMotion } from "@/lib/motion";
import {
  CUES, DURATIONS, EXTRA, FIGURES, PRIMARY, SCREENS, SHEET_CHOICES, STEPS, TOUR,
  type Entry, type Mode, type Offered, type PlanRow, type SamplePrices, type SceneId,
} from "./demo-data";
import { Model, type Enter, type PageId, type Sheet, type SheetKind } from "./demo-model";
import {
  CardPage, DetailPage, ExperimentsPage, HistoryPage, JourneyPage, LearnPage, LoadingPage, OfflinePage, PatternsPage,
  ReportPage, ReviewPage, SetupPage, SheetBody, SHEET_TITLE, StartPage, TodayPage, UpgradePage, YouPage, chartGeometry, type Ctx,
} from "./demo-pages";

type Props = { cta: { href: string; label: string }; offered: Offered; prices: SamplePrices; plans: PlanRow[]; legal: string; links: Array<{ href: string; label: string }> };
type Drag = { start: number; t: number; dy: number };

const sizeFor = (n: number) => .78 + n * .035;
const mobile = () => window.matchMedia("(max-width:760px)").matches;
const FINGER = (ICONS.tap[0] as { d: string }).d;

export function SilverHome({ cta, offered, prices, plans, legal, links }: Props) {
  const choreo = useMemo(() => new Choreographer(), []);
  const modelRef = useRef<Model | null>(null);
  if (!modelRef.current) modelRef.current = new Model();
  const M = modelRef.current;
  const [, setVersion] = useState(0);
  const rerender = useCallback(() => setVersion((v) => v + 1), []);
  const post = useRef<Array<() => void>>([]);
  const then = (fn: () => void) => { post.current.push(fn); };

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const touch = useRef<HTMLDivElement>(null);
  const runner = useRef<HTMLSpanElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const dock = useRef<HTMLElement>(null);
  const tabline = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const marks = useRef<Array<HTMLSpanElement | null>>([]);
  const veil = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const drag = useRef<Drag | null>(null);
  const scale = useRef(.82);
  const watchers = useRef<IntersectionObserver[]>([]);
  const answerBusy = useRef(false);
  const sheetKey = useRef(0);
  const announce = useRef("");

  const available = (id: SceneId) =>
    id === "patterns" ? offered.patterns : id === "journey" ? offered.journey : id === "experiments" ? offered.experiments
      : id === "card" ? offered.cards : id === "learn" ? offered.learn : id === "report" ? offered.reports : true;
  const tour = TOUR.filter(available);

  const inView = <T extends Element = HTMLElement>(sel: string) => view.current?.querySelector<T & Element>(sel) ?? null;
  const allIn = (sel: string, r: ParentNode | null | undefined = view.current) => Array.from(r?.querySelectorAll<HTMLElement>(sel) ?? []);
  const inPhone = (sel: string) => glass.current?.querySelector<HTMLElement>(sel) ?? null;

  // ---------- Shared helpers (reference demo.js) ----------
  function schedule(ms: number, fn: () => void) { const id = M.stream; choreo.after(ms, () => { if (id === M.stream) fn(); }); }
  function tap(el: Element | null) {
    const t = touch.current, g = glass.current;
    if (!el || !t || !g || choreo.reduced()) return;
    const r = el.getBoundingClientRect(), gr = g.getBoundingClientRect();
    t.hidden = false;
    t.style.left = (r.left + r.width * .5 - gr.left) / scale.current - 20 + "px";
    t.style.top = (r.top + r.height * .5 - gr.top) / scale.current - 20 + "px";
    choreo.fx(t, [{ opacity: 0, transform: "scale(1.12)" }, { opacity: .96, transform: "scale(.8)", offset: .45 }, { opacity: 0, transform: "scale(1.18)" }], 420, 0, "ease-out");
    choreo.fx(el, [{ scale: 1 }, { scale: .97 }, { scale: 1 }], 180);
    choreo.after(410, () => { if (touch.current) touch.current.hidden = true; });
  }
  function autoTap(sel: string, fn: (b: HTMLElement) => void) {
    const b = inPhone(sel);
    tap(b);
    schedule(210, () => { if (b?.isConnected) fn(b); });
  }
  function demoAct(act: string, v?: number) {
    autoTap(`[data-act="${act}"]` + (v === undefined ? "" : `[data-v="${v}"]`), (b) => sceneAction(act, b, v ?? NaN));
  }
  function guidedScroll(y: number, dur = 480) {
    const v = view.current;
    if (!v) return;
    const a = v.scrollTop;
    choreo.tween(dur, (p) => { v.scrollTop = a + (y - a) * p; });
  }
  function ping(text: string) { announce.current = text; }
  function watchInPhone(fn: (n: HTMLElement) => void, node: HTMLElement | null) {
    if (!node) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io.disconnect(); if (node.isConnected) fn(node); } }, { root: view.current, threshold: .2 });
    io.observe(node);
    watchers.current.push(io);
  }

  // ---------- Pages ----------
  function page(id: PageId, enter: Enter = true) {
    watchers.current.forEach((o) => o.disconnect());
    watchers.current = [];
    if (M.answered) M.answerState = "";
    answerBusy.current = false;
    M.page = id;
    M.pageKey++;
    rerender();
    then(() => {
      const v = view.current;
      if (!v) return;
      v.scrollTop = 0;
      if (enter === "fade") choreo.fade(v.firstElementChild); else if (enter) choreo.rise(v.firstElementChild);
    });
  }
  function today(enter: Enter = true) {
    page("today", enter);
    if (enter) then(() => choreo.stagger(allIn(".s-entrylist .s-trow, .s-today .s-card")));
  }
  function review() {
    M.reviewSaving = false;
    page("review");
    then(() => { if (M.confirmed) showConfirmed(); else choreo.stagger(allIn(".s-trow")); });
  }
  function showConfirmed() {
    const r = inView("[data-review]");
    choreo.fade(r, 160);
    choreo.trace(r?.querySelector(".s-status"));
    const s = r?.querySelector<HTMLElement>("[data-days] span");
    if (s && !choreo.reduced()) choreo.tween(220, (t) => { s.textContent = String(Math.round(7 + t)); }, 300);
  }
  function confirmReview() {
    if (M.reviewSaving || M.confirmed) return;
    M.reviewSaving = true;
    rerender();
    then(() => choreo.fade(inView('[data-act="confirm"]'), 150));
    choreo.after(620, () => {
      M.confirmed = true;
      M.reviewSaving = false;
      if (M.page === "review") { rerender(); then(showConfirmed); }
    });
  }
  function history(range = 0, enter: Enter = true) {
    M.range = range;
    M.day = 39;
    page("history", enter);
    then(() => drawDays(true, new Map()));
  }
  function renderDays(range: number) {
    const old = new Map(allIn("rect[data-i]").map((b) => [+b.dataset.i!, [+b.getAttribute("x")!, +b.getAttribute("width")!] as const]));
    M.range = range;
    M.day = Math.max(chartGeometry(range).start, M.day);
    rerender();
    then(() => drawDays(false, old));
  }
  function drawDays(init: boolean, old: Map<number, readonly [number, number]>) {
    const { num, start, gap } = chartGeometry(M.range);
    allIn("rect[data-i]").forEach((bar, j) => {
      const i = j + start;
      if (init && !M.provisional(i)) {
        bar.style.transformOrigin = "center bottom";
        bar.style.transformBox = "fill-box";
        choreo.fx(bar, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450, 15 * j);
        choreo.fade(bar.parentElement?.querySelector(".s-printed"), 150, 300 + j * 15);
      } else if (!init) {
        const left = +bar.getAttribute("x")!, width = +bar.getAttribute("width")!;
        const [ox, ow] = old.get(i) ?? [-gap, 0];
        choreo.tween(450, (t) => { bar.setAttribute("x", String(ox + (left - ox) * t)); bar.setAttribute("width", String(ow + (width - ow) * t)); });
      }
    });
    choreo.fade(inView(".s-context"), 180, init ? 450 + (num - 1) * 15 : 200);
    choreo.fade(inView("[data-daystatus]"), 150);
    if (init) choreo.stagger(allIn(".s-histrow"));
  }
  function selectBar(i: number) {
    M.day = i;
    rerender();
    then(() => choreo.fade(inView("[data-daystatus]"), 150));
  }
  function dayDetail(i: number) {
    const badge = inView(`.s-histrow[data-v="${i}"] .s-numtag`);
    const rect = badge?.getBoundingClientRect();
    M.fromScroll = view.current?.scrollTop ?? 0;
    M.detail = i;
    page("detail", false);
    then(() => {
      const to = inView("[data-bignum]");
      if (to && rect) {
        const tr = to.getBoundingClientRect();
        const x = (rect.left + rect.width / 2 - tr.left - tr.width / 2) / scale.current, y = (rect.top + rect.height / 2 - tr.top - tr.height / 2) / scale.current;
        choreo.fx(to, [{ transform: `translate(${x}px,${y}px) scale(${rect.width / tr.width})` }, { transform: "none" }], 320);
      }
      allIn(".s-page > :not(.s-center), .s-midtitle, .s-sm").forEach((e) => choreo.fade(e));
    });
  }
  function patterns() {
    page("patterns");
    then(() => { const cards = allIn(".s-compare"); choreo.stagger(cards); cards.forEach((e) => watchInPhone(compareMotion, e)); });
  }
  function compareMotion(el: HTMLElement) {
    allIn(".s-fillbar", el).forEach((b) => { const w = +b.dataset.width!; choreo.tween(550, (t) => b.setAttribute("width", String(w * t))); });
    allIn("b[data-n]", el).forEach((b) => choreo.count(b, +b.dataset.n!, 550, 1));
  }
  function journey() {
    page("journey");
    then(() => {
      allIn(".s-fig").forEach((e, i) => watchInPhone(() => { choreo.rise(e, i * 30); choreo.count(e.querySelector("b"), FIGURES[i]![0], 540, 0, FIGURES[i]![2], i * 30); }, e));
      watchInPhone(trendMotion, inView(".s-trend"));
      watchInPhone(hourMotion, inView(".s-hours"));
    });
  }
  function trendMotion() {
    const path = inView<SVGPathElement>(".s-trend path");
    if (!path) return;
    choreo.draw(path, 600, 0);
    allIn(".s-trend circle").forEach((c, i) => choreo.fade(c, 140, [0, 30, 70, 120, 195, 490][i]));
    allIn(".s-trend .s-v").forEach((e) => choreo.fade(e, 160, 580));
  }
  function hourMotion() {
    allIn(".s-hours rect").forEach((e, i) => {
      e.style.transformBox = "fill-box";
      e.style.transformOrigin = "center bottom";
      choreo.fx(e, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450, i * 15);
    });
  }
  function experiments() {
    M.expStep = 0;
    page("experiments");
    then(() => choreo.fade(inView("[data-exp]")));
  }
  function expStep(i: number) {
    M.expStep = i;
    rerender();
    then(() => choreo.fade(inView("[data-exp]")));
  }
  function answer(v: number) {
    if (answerBusy.current) return;
    answerBusy.current = true;
    M.answerPick = v;
    M.answerState = "picked";
    M.answered = ["Yes", "Partly", "No"][v] ?? "";
    rerender();
    choreo.after(220, () => { M.answerState = "saving"; rerender(); then(() => choreo.fade(inView("[data-answer]"), 150)); });
    choreo.after(840, () => {
      M.answerState = "saved";
      rerender();
      then(() => { const h = inView("[data-answer]"); choreo.trace(h?.querySelector("svg")); choreo.rise(h); });
    });
  }
  function setup() {
    M.picks = [];
    M.step = 0;
    page("setup", false);
    then(() => stepMotion(0, 0, "scaleX(0)"));
  }
  function step(i: number) {
    if (i < 0) return;
    if (i >= STEPS.length) { go("today"); return; }
    const old = M.step, from = inView("[data-stepbar]")?.style.transform || "scaleX(0)";
    M.step = i;
    rerender();
    then(() => stepMotion(i, old, from));
  }
  function stepMotion(i: number, old: number, from: string) {
    const bar = inView("[data-stepbar]"), host = inView("[data-step]"), d = old < i ? 1 : -1;
    if (i > 0 && bar) choreo.fx(bar, [{ transform: from }, { transform: bar.style.transform }]);
    if (i === 0) choreo.fade(host); else choreo.fx(host, [{ transform: `translateX(${d * 26}px)`, opacity: 0 }, { transform: "none", opacity: 1 }]);
    if (M.mode === "idle") host?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  }
  function card() {
    M.feedbackDone = false;
    page("card", false);
    then(() => {
      choreo.fx(inView("[data-paper]"), [{ transform: "translateY(13px) rotate(-1.7deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 300);
      choreo.fade(inView("[data-feedback]"), 220, 170);
    });
  }
  function feedback() {
    M.feedbackDone = true;
    rerender();
    then(() => choreo.fade(inView("[data-feedback]")));
  }
  function learn() {
    M.open = new Set();
    page("learn");
    then(() => choreo.stagger(allIn(".s-article")));
  }
  function expand(i: number) {
    const all = allIn(".s-article"), xs = all.map((n) => n.offsetTop);
    const opening = !M.open.has(i);
    if (opening) M.open.add(i); else M.open.delete(i);
    rerender();
    then(() => {
      if (opening) choreo.rise(all[i]?.querySelector("p"));
      all.forEach((a, k) => { const y = (xs[k] ?? a.offsetTop) - a.offsetTop; if (y) choreo.fx(a, [{ transform: `translateY(${y}px)` }, { transform: "none" }]); });
    });
  }
  function upgrade() { M.priceIdx = 0; page("upgrade", "fade"); }
  function price(i: number) { M.priceIdx = i; rerender(); then(() => choreo.fade(inView("[data-price]"))); }
  function reports(doctor = false) { M.doctor = doctor; page("report", "fade"); }
  function loading() {
    page("loading", false);
    then(() => allIn(".s-loadcard > div").forEach((l, i) => choreo.fx(l, [{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }], 1350, i * 60, "linear")));
    choreo.after(1650, () => { if (M.scene === "loading") today(); });
  }

  // ---------- Today: entries, the score and the episode button ----------
  function scoreChange(n: number, label: string) {
    void n; void label;
    then(() => choreo.fade(inView("[data-caption]"), 150));
  }
  function morph() {
    then(() => {
      const b = inView("[data-episode]");
      if (!b) return;
      choreo.fx(b, [{ transform: "scaleX(.975)", opacity: .83 }, { transform: "none", opacity: 1 }]);
      choreo.fx(b.firstElementChild, [{ transform: `translateX(${M.ongoing ? 57 : -50}px)`, opacity: .5 }, { transform: "none", opacity: 1 }]);
    });
  }
  function insertEntry(e: Entry) {
    M.entries.unshift(e);
    rerender();
    then(() => {
      const list = inView(".s-entrylist"), n = list?.firstElementChild as HTMLElement | null;
      if (!list || !n) return;
      Array.from(list.children).slice(1).forEach((r) => choreo.fx(r, [{ transform: `translateY(-${n.offsetHeight}px)` }, { transform: "none" }]));
      choreo.fx(n, [{ opacity: 0, transform: "translateX(-17px)" }, { opacity: 1, transform: "none" }], 220);
    });
  }
  function saveStatus(saved: boolean) {
    const key = ++M.saveKey;
    M.saved = saved ? "saved" : "saving";
    rerender();
    then(() => {
      const el = inView("[data-saved]");
      choreo.fade(el, 150);
      if (saved) choreo.trace(el?.querySelector("svg"));
    });
    if (saved) choreo.after(1650, () => {
      if (key !== M.saveKey) return;
      choreo.fx(inView("[data-saved]"), [{ opacity: 1 }, { opacity: 0 }], 150);
      choreo.after(145, () => { if (key === M.saveKey) { M.saved = ""; rerender(); } });
    });
  }
  function startLog(n: number) {
    M.ongoing = { type: "balloon", id: ++M.entryId, text: "Bloating", time: "9:41 AM", n, peak: n };
    insertEntry(M.ongoing);
    morph();
    scoreChange(n, "Current strength");
    saveStatus(true);
  }
  function changeLog(n: number, end = false) {
    const o = M.ongoing;
    if (!o) return;
    o.peak = Math.max(o.peak ?? 0, n);
    o.n = end ? o.peak : n;
    const id = o.id;
    rerender();
    then(() => choreo.fade(inView(`.s-trow[data-v="${id}"]`)));
    if (end) { M.ongoing = null; morph(); scoreChange(M.high(), "Highest logged so far"); } else scoreChange(n, "Current strength");
    saveStatus(true);
  }
  function removeEntry(e: Entry) {
    if (e === M.ongoing) { M.ongoing = null; morph(); }
    const row = inView(`.s-trow[data-v="${e.id}"]`);
    const h = row?.offsetHeight ?? 0;
    const finish = () => {
      M.entries = M.entries.filter((a) => a !== e);
      const at = row ? Array.from(row.parentElement?.children ?? []).indexOf(row) : -1;
      rerender();
      then(() => allIn(".s-entrylist .s-trow").slice(Math.max(0, at)).forEach((r) => choreo.fx(r, [{ transform: `translateY(${h}px)` }, { transform: "none" }])));
    };
    if (row) { choreo.fx(row, [{ opacity: 1, transform: "scaleY(1)" }, { opacity: 0, transform: "scaleY(.1)" }], 160); choreo.after(choreo.reduced() ? 0 : 150, finish); } else finish();
    scoreChange(0, "");
    saveStatus(true);
  }

  // ---------- Sheets ----------
  const modal = () => !!M.sheet && !M.closing;
  function openSheet(kind: SheetKind, init: Partial<Sheet> = {}, quiet = false) {
    const previous = modal() ? M.sheet!.kind : "";
    M.modalNo++;
    sheetKey.current++;
    if (!previous) opener.current = document.activeElement as HTMLElement | null;
    const arrive: Sheet["arrive"] = quiet || previous === "safety" ? "fade" : previous ? "rise" : "spring";
    M.sheet = { kind, arrive, quiet, location: -1, picked: [], choice: 0, duration: 1, meal: "", tags: [], placeholder: "e.g. Oats, milk, berries", ...init };
    M.closing = false;
    M.savePending = false;
    drag.current = null;
    rerender();
    then(() => {
      const b = box.current;
      if (!previous) choreo.fade(veil.current, 180);
      if (arrive === "fade") choreo.fade(b, 160);
      else if (arrive === "rise") choreo.rise(b);
      else choreo.fx(b, SPRING.map((x) => ({ transform: `translateY(${(1 - x) * 100}%)` })), 400, 0, "linear");
      if (M.mode === "idle") b?.focus({ preventScroll: true });
    });
  }
  function closeSheet(now = false) {
    if (!modal() || (M.savePending && !now)) return;
    const serial = ++M.modalNo, quiet = M.sheet!.kind === "safety", b = box.current;
    drag.current = null;
    M.savePending = false;
    const done = () => {
      if (serial !== M.modalNo) return;
      M.sheet = null;
      M.closing = false;
      rerender();
      const back = opener.current;
      opener.current = null;
      if (!now && M.mode === "idle") then(() => {
        const dest = back?.isConnected && back !== document.body ? back : (inView("[data-episode]") ?? view.current);
        dest?.focus({ preventScroll: true });
      });
    };
    if (now || choreo.reduced()) { done(); return; }
    M.closing = true;
    rerender();
    choreo.fx(veil.current, [{ opacity: 1 }, { opacity: 0 }], 176, 0, "ease-in");
    choreo.fx(b, quiet ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: b?.style.transform || "translateY(0)" }, { transform: "translateY(102%)" }], 180, 0, "ease-in");
    choreo.after(174, done);
  }
  function forceClose() {
    M.modalNo++;
    M.sheet = null;
    M.closing = false;
    M.savePending = false;
    opener.current = null;
    drag.current = null;
  }
  function sheetFor(what: string, id?: number) {
    const o = M.ongoing;
    if (what === "episode") {
      if (o) { openSheet("ongoing"); return; }
      M.strength = 4;
      openSheet("log");
    } else if (what === "still" && o) {
      M.strength = o.n ?? 4;
      openSheet("still");
    } else if (what === "end" && o) {
      openSheet("end");
      then(() => {
        const l = box.current;
        choreo.fx(l?.querySelector(".s-orbart"), [{ transform: `scale(${sizeFor(o.peak ?? 0)})` }, { transform: "scale(.74)" }], 450);
        choreo.fx(l?.querySelector(".s-bigvalue"), [{ transform: "scale(1.24)" }, { transform: "scale(1)" }], 450);
      });
    } else if (what === "meal") openSheet("meal");
    else if (what === "activity" || what === "exercise" || what === "bowel") openSheet(what, { choice: 0, duration: 1 });
    else if (what === "entry") {
      const e = M.entries.find((a) => a.id === id);
      if (!e) return;
      if (e === M.ongoing) { sheetFor("episode"); return; }
      openSheet("entry", { entry: e });
    } else if (what === "safety") openSheet("safety", {}, true);
  }
  function suggestions() {
    const s = M.sheet;
    if (!s || s.kind !== "meal") return;
    const tags = s.meal.trim().split(/,|\band\b|\bwith\b|[+&]/i).map((t) => t.trim()).filter(Boolean).slice(0, 5);
    choreo.after(200, () => {
      if (M.sheet !== s) return;
      s.tags = tags;
      s.picked = [];
      rerender();
      then(() => allIn(".s-chip", box.current?.querySelector("[data-suggestions]")).forEach((c, i) => choreo.fade(c, 150, i * 30)));
    });
  }
  function onMeal(v: string) {
    if (!M.sheet) return;
    M.sheet.meal = v.slice(0, 64);
    rerender();
    suggestions();
  }
  function saveSheet(remove = false) {
    const s = M.sheet;
    if (M.savePending || !s || !modal()) return;
    const type = s.kind, n = M.strength;
    const meal = s.meal.trim();
    if (type === "meal" && !meal) {
      s.meal = "";
      s.placeholder = "Enter a meal first";
      rerender();
      then(() => box.current?.querySelector<HTMLInputElement>("[data-meal]")?.focus());
      return;
    }
    const opt = type === "activity" || type === "exercise" || type === "bowel" ? SHEET_CHOICES[type][s.choice] : "";
    const duration = type === "activity" || type === "exercise" ? DURATIONS[s.duration] : "";
    M.savePending = true;
    s.busy = remove ? "Removing…" : "Saving…";
    rerender();
    then(() => {
      allIn("button,input", box.current).forEach((e) => { (e as HTMLButtonElement).disabled = true; });
      choreo.fade(box.current?.querySelector("[data-main]"), 150);
    });
    choreo.after(570, () => {
      M.savePending = false;
      closeSheet();
      if (remove && s.entry) removeEntry(s.entry);
      else if (type === "log") startLog(n);
      else if (type === "still" || type === "end") changeLog(n, type === "end");
      else if (!remove) {
        insertEntry({ id: ++M.entryId, type: type as IconName, text: type === "meal" ? meal : opt + (duration ? " · " + duration : ""), time: "9:41 AM" });
        saveStatus(true);
      }
    });
  }
  const grip = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (M.savePending) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { start: e.clientY, t: performance.now(), dy: 0 };
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      d.dy = Math.max(0, (e.clientY - d.start) / scale.current);
      if (!choreo.reduced() && !M.sheet?.quiet && box.current) box.current.style.transform = `translateY(${d.dy}px)`;
    },
    onPointerUp: () => {
      const d = drag.current;
      if (!d) return;
      const y = d.dy;
      drag.current = null;
      if (y > 85 || (y > 29 && y / (performance.now() - d.t) > .55)) closeSheet();
      else if (box.current) {
        box.current.style.transform = "";
        if (!M.sheet?.quiet) choreo.fx(box.current, SPRING.map((x) => ({ transform: `translateY(${(1 - x) * y}px)` })), 400, 0, "linear");
      }
    },
  };

  // ---------- Scene actions (reference sceneAction) ----------
  function sceneAction(act: string, el: Element | null, v: number) {
    switch (act) {
      case "episode": case "meal": case "activity": case "exercise": case "bowel": case "entry": case "still": case "end": case "safety": sheetFor(act, v); break;
      case "backlog": sheetFor("episode"); break;
      case "dismiss": closeSheet(); break;
      case "calendar": go("review"); break;
      case "strength": M.strength = v; rerender(); break;
      case "save": saveSheet(); break;
      case "remove": saveSheet(true); break;
      case "chip": if (M.sheet) { const p = M.sheet.picked; M.sheet.picked = p.includes(v) ? p.filter((x) => x !== v) : [...p, v]; rerender(); } break;
      case "pick": M.picks[M.step] = v; rerender(); break;
      case "choice": case "duration": case "location": if (M.sheet) { M.sheet[act] = v; rerender(); } break;
      case "answer": answer(v); break;
      case "range": renderDays(v); break;
      case "bar": selectBar(v); break;
      case "day": dayDetail(v); break;
      case "backHistory": history(M.range, false); then(() => { if (view.current) view.current.scrollTop = M.fromScroll; choreo.fade(view.current?.firstElementChild); }); break;
      case "repeatBar": { const c = el?.closest<HTMLElement>(".s-compare"); if (c) compareMotion(c); break; }
      case "trendAgain": trendMotion(); break;
      case "hourAgain": hourMotion(); break;
      case "confirm": confirmReview(); break;
      case "addback": expStep(1); break;
      case "result": expStep(2); break;
      case "expReset": expStep(0); break;
      case "begin": go("setup"); break;
      case "prevStep": step(M.step - 1); break;
      case "nextStep": step(M.step + 1); break;
      case "feedback": feedback(); break;
      case "article": expand(v); break;
      case "price": price(v); break;
      case "reportType": reports(!!v); break;
    }
  }

  // ---------- The player (reference player.js) ----------
  type Cue = [string, number, (() => void) | undefined];
  const sequence = useRef<Cue[]>([]);
  function cueRun(id: SceneId, i: number): (() => void) | undefined {
    const typeMeal = () => {
      const text = "Yogurt, banana, oats";
      [...text].forEach((x, k) => schedule(k * 73, () => {
        if (M.sheet?.kind !== "meal") return;
        M.sheet.meal += x;
        rerender();
        if (x === "," || k === text.length - 1) suggestions();
      }));
    };
    const table: Partial<Record<SceneId, Array<(() => void) | undefined>>> = {
      home: [undefined, () => autoTap("[data-episode]", () => { saveStatus(false); schedule(620, () => startLog(7)); }), undefined, () => changeLog(3), () => changeLog(3, true)],
      today: [undefined, () => demoAct("episode"), () => { demoAct("strength", 7); schedule(700, () => demoAct("location", 1)); }, () => demoAct("save"),
        () => { demoAct("episode"); schedule(950, () => demoAct("still")); schedule(1750, () => demoAct("strength", 2)); }, () => demoAct("save"),
        () => { demoAct("episode"); schedule(930, () => demoAct("end")); schedule(2160, () => demoAct("save")); }],
      meal: [() => schedule(380, () => demoAct("meal")), typeMeal, () => demoAct("save")],
      review: [undefined, () => demoAct("confirm")],
      history: [undefined, () => demoAct("bar", 37), () => demoAct("range", 1), () => demoAct("day", 39)],
      patterns: [undefined, () => guidedScroll(250)],
      journey: [undefined, trendMotion, () => { guidedScroll(80); hourMotion(); }],
      experiments: [undefined, () => demoAct("answer", 0), () => demoAct("addback"), () => demoAct("result")],
      setup: [undefined, () => demoAct("nextStep"), () => { demoAct("nextStep"); schedule(740, () => demoAct("pick", 1)); }, () => demoAct("prevStep")],
      card: [undefined, () => demoAct("feedback", 0)],
      learn: [undefined, () => demoAct("article", 0), () => demoAct("article", 0)],
      upgrade: [undefined, () => demoAct("price", 1), () => demoAct("price", 0)],
      report: [undefined, () => demoAct("reportType", 1)],
      offline: [undefined],
    };
    return table[id]?.[i];
  }
  function animateCue(i: number) {
    const cue = sequence.current[i];
    if (!cue) return;
    M.cursor = i;
    M.cueElapsed = 0;
    if (status.current) status.current.textContent = cue[0];
    marks.current.forEach((e, j) => { if (e) e.style.transform = `scaleX(${j < i ? 1 : 0})`; });
    cue[2]?.();
  }
  function nextCue() {
    if (M.cursor < sequence.current.length - 1) { animateCue(M.cursor + 1); return; }
    if (M.mode === "home") {
      M.resetSample();
      today(false);
      then(() => { choreo.fade(view.current?.firstElementChild, 220); animateCue(0); });
    } else if (M.mode === "tour") nextTour();
    else finishAuto();
  }
  function progress(dt: number) {
    const cue = sequence.current[M.cursor];
    if (M.mode === "idle" || !cue) return;
    M.cueElapsed += dt;
    const p = Math.min(M.cueElapsed / cue[1], 1);
    const mark = marks.current[M.cursor];
    if (mark) mark.style.transform = `scaleX(${p})`;
    if (p === 1) nextCue();
  }
  choreo.onTick = progress;

  function openScene(id: SceneId) {
    switch (id) {
      case "home": case "today": today(); break;
      case "meal": today(); if (M.mode === "idle") sheetFor("meal"); break;
      case "review": review(); break;
      case "history": history(); break;
      case "patterns": patterns(); break;
      case "journey": journey(); break;
      case "experiments": experiments(); break;
      case "card": card(); break;
      case "learn": learn(); break;
      case "setup": setup(); break;
      case "start": page("start", "fade"); break;
      case "upgrade": upgrade(); break;
      case "report": reports(); break;
      case "offline": page("offline", "fade"); break;
      case "loading": loading(); break;
      case "you": page("you", "fade"); break;
    }
  }
  function intro(animate = true) {
    rerender();
    if (!animate) return;
    then(() => {
      const r = root.current;
      if (!r) return;
      if (M.scene === "home") {
        allIn(".h-mask b", r).forEach((b, i) => choreo.fx(b, [{ transform: "translateY(107%)" }, { transform: "translateY(0)" }], 700, 85 * i));
        choreo.fade(r.querySelector(".h-intro .h-sub"), 400, 245);
        choreo.fade(r.querySelector(".h-actions"), 410, 340);
        choreo.fade(r.querySelector(".h-playback"), 310, 400);
      } else choreo.fade(r.querySelector(".h-intro"), 220);
    });
  }
  function go(id: SceneId, kind: Mode = "idle", seek = 0) {
    if (!SCREENS[id] || !available(id)) return;
    const fromAutoplay = M.mode !== "idle";
    M.menu = "";
    choreo.clear();
    if (touch.current) touch.current.hidden = true;
    forceClose();
    M.stream++;
    M.paused = false;
    choreo.paused = false;
    M.scene = id;
    if (M.reduced) kind = "idle"; else if (id === "home") kind = "home";
    if (kind !== "idle" && !CUES[id]) kind = "idle";
    M.mode = kind;
    sequence.current = (CUES[id] ?? []).map(([n, d], i) => [n, d, cueRun(id, i)] as Cue);
    marks.current = [];
    if (M.mode !== "idle" || id === "home" || fromAutoplay) M.resetSample();
    const st = stage.current;
    if (window.scrollY > 0 && (!mobile() || M.mode !== "tour" || (st && window.scrollY > st.offsetHeight * .52))) window.scrollTo(0, 0);
    intro();
    openScene(id);
    ping(SCREENS[id][0]);
    if (id === "home") M.storyKey++;
    choreo.keepAlive = M.mode !== "idle";
    if (M.mode !== "idle") then(() => { if (seek) prepareCue(id, seek); animateCue(seek); });
    choreo.wake();
    rerender();
  }
  function prepareCue(id: SceneId, i: number) {
    if (id === "home") { if (i >= 2) startLog(7); if (i >= 4) changeLog(3); }
    if (id === "today") {
      if (i === 2 || i === 3) { sheetFor("episode"); if (i === 3) { M.strength = 7; rerender(); } }
      if (i >= 4) startLog(7);
      if (i === 5) { sheetFor("still"); M.strength = 2; rerender(); }
      if (i === 6) changeLog(2);
    }
    if (id === "meal") { sheetFor("meal"); if (i === 2 && M.sheet) { M.sheet.meal = "Yogurt, banana, oats"; rerender(); } }
    if (id === "setup" && i >= 2) step(i - 1);
    if (id === "learn" && i === 2) expand(0);
    if (id === "upgrade" && i === 2) price(1);
    if (id === "experiments" && i === 3) expStep(1);
  }
  function finishAuto() {
    if (M.mode === "idle") return;
    const before = M.mode;
    M.mode = "idle";
    M.stream++;
    M.paused = false;
    choreo.paused = false;
    sequence.current = [];
    if (touch.current) touch.current.hidden = true;
    if (before === "home" && M.saved === "saving") M.saved = "";
    if (modal()) box.current?.focus({ preventScroll: true });
    choreo.keepAlive = false;
    choreo.sync();
    if (before === "tour") intro(false); else rerender();
  }
  function togglePause() {
    if (M.mode === "idle") return;
    M.paused = !M.paused;
    choreo.paused = M.paused;
    choreo.sync();
    rerender();
  }
  function nextTour() {
    const i = tour.indexOf(M.scene) + 1;
    const next = tour[i]; if (next) go(next, "tour"); else go("home");
  }
  function interact() {
    if (M.mode === "idle") return;
    const fromHome = M.scene === "home";
    finishAuto();
    if (fromHome) { M.scene = "today"; intro(false); }
  }
  function replay() {
    if (M.scene === "home") { go("home"); return; }
    if (M.scene === "review") M.confirmed = false;
    if (M.scene === "experiments") M.answered = "";
    go(M.scene, M.mode === "tour" ? "tour" : CUES[M.scene] ? "example" : "idle");
  }
  function setRate(r: number) {
    const was = M.reduced;
    M.reduced = r === 0;
    M.speed = r || 1;
    choreo.speed = M.speed;
    choreo.forceReduced = M.reduced;
    choreo.sync();
    if (was !== M.reduced) { finishAuto(); go(M.scene, "idle"); } else rerender();
  }
  function closeMenus() { if (M.menu) { M.menu = ""; rerender(); } }
  function toggleMenu(id: "more" | "speed") {
    const closed = M.menu !== id;
    M.menu = closed ? id : "";
    rerender();
    if (closed) then(() => choreo.fx(root.current?.querySelector(id === "speed" ? ".h-speeds" : ".h-more"), [{ opacity: 0, transform: "translateY(-5px)" }, { opacity: 1, transform: "none" }], 150, 0, EASE, true));
  }
  function handleButton(b: HTMLElement) {
    const { go: id, act, v: raw } = b.dataset, v = Number(raw);
    if (act !== "speed" && act !== "more") closeMenus();
    if (id) { go(id as SceneId); return; }
    switch (act) {
      case "more": case "speed": toggleMenu(act); break;
      case "rate": setRate(v); break;
      case "replay": replay(); break;
      case "toggle": togglePause(); break;
      case "tour": if (tour[0]) go(tour[0], "tour"); break;
      case "skip": nextTour(); break;
      case "stop": finishAuto(); break;
      case "example": go(M.scene, "example"); break;
      case "seek": go(M.scene, M.mode, v); break;
      case "explore": case "reset": M.resetSample(); go("today"); break;
      case "how": if (M.scene !== "home") go("home"); then(() => root.current?.querySelector("#how")?.scrollIntoView({ behavior: M.reduced || choreo.reduced() ? "instant" : "smooth" })); rerender(); break;
      default: if (act) sceneAction(act, b, v);
    }
  }
  const onClick = (e: React.MouseEvent) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-go],[data-act]");
    if (!b || (b as HTMLButtonElement).disabled || !root.current?.contains(b)) return;
    if (b.closest(".h-phone") && !b.dataset.go) interact();
    handleButton(b);
  };
  const onPointerDownCapture = (e: React.PointerEvent) => {
    const t = e.target as Element;
    if (M.menu && !t.closest(".h-pop,.h-other,.h-speed,[data-act=more]")) closeMenus();
    if (t.closest(".h-phone") && M.mode !== "idle" && M.scene !== "home" && t.closest("input,.h-grip")) interact();
  };

  // ---------- Effects: run queued choreography after each render, clocks, observers, keys ----------
  useLayoutEffect(() => {
    const q = post.current.splice(0);
    q.forEach((f) => f());
  });
  const handlers = useRef({ go, setRate, interact, closeSheet, finishAuto, togglePause, saveSheet, handleButton, closeMenus });
  handlers.current = { go, setRate, interact, closeSheet, finishAuto, togglePause, saveSheet, handleButton, closeMenus };

  useEffect(() => {
    const h = handlers.current;
    M.reduced = reducedMotion();
    choreo.forceReduced = M.reduced;
    if (location.hash === "#tour" && !M.reduced && tour[0]) h.go(tour[0], "tour"); else h.go("home");
    const onHash = () => { if (location.hash === "#tour" && !M.reduced && tour[0]) handlers.current.go(tour[0], "tour"); else handlers.current.go("home"); };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMedia = (e: MediaQueryListEvent) => handlers.current.setRate(e.matches ? 0 : 1);
    const onVis = () => { choreo.rest(); choreo.sync(); };
    const fit = () => {
      const d = device.current, p = phone.current;
      if (!d || !p) return;
      scale.current = d.clientWidth / 390;
      p.style.transform = `scale(${scale.current})`;
      alignTab();
    };
    const ro = new ResizeObserver(fit);
    if (device.current) ro.observe(device.current);
    const io = new IntersectionObserver(([e]) => { choreo.visible = !!e?.isIntersecting; choreo.sync(); }, { threshold: .025 });
    if (device.current) io.observe(device.current);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("resize", alignTab);
    media.addEventListener("change", onMedia);
    document.addEventListener("visibilitychange", onVis);
    document.fonts?.ready.then(alignTab).catch(() => undefined);
    return () => {
      ro.disconnect();
      io.disconnect();
      watchers.current.forEach((o) => o.disconnect());
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("resize", alignTab);
      media.removeEventListener("change", onMedia);
      document.removeEventListener("visibilitychange", onVis);
      choreo.destroy();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const h = handlers.current, t = e.target as HTMLElement;
      if (e.key === "Escape") {
        if (M.menu) {
          const el = root.current?.querySelector<HTMLElement>(M.menu === "speed" ? ".h-speed" : ".h-other");
          h.closeMenus();
          el?.focus();
          return;
        }
        if (modal()) { h.interact(); h.closeSheet(); } else if (M.mode === "tour" || M.mode === "example") h.finishAuto();
        return;
      }
      if (modal() && M.mode === "idle" && e.key === "Tab") {
        const list = Array.from(layer.current?.querySelectorAll<HTMLElement>("button:not(:disabled),input:not(:disabled)") ?? []);
        const first = list[0], last = list.at(-1);
        if (!first || !last) { e.preventDefault(); return; }
        if (e.shiftKey && (t === first || t === box.current)) { e.preventDefault(); last.focus(); }
        else if ((!e.shiftKey && t === last) || !layer.current?.contains(t)) { e.preventDefault(); first.focus(); }
        return;
      }
      if (t.closest?.("input,textarea")) { if (e.key === "Enter" && M.sheet?.kind === "meal" && root.current?.contains(t)) h.saveSheet(); return; }
      if ((e.key === "Enter" || e.key === " ") && t.matches?.("g[role=button]") && root.current?.contains(t)) { e.preventDefault(); h.interact(); h.handleButton(t); }
      else if (e.key === " " && !t.closest?.("button,a,select") && M.mode !== "idle") { e.preventDefault(); h.togglePause(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The header's sliding line under the current item (reference alignTab).
  function alignTab() {
    const r = runner.current, a = tabs.current?.querySelector<HTMLElement>("[aria-current]");
    if (!a || !r) return;
    const old = r.style.transform;
    r.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`;
    if (old && old !== r.style.transform) choreo.fx(r, [{ transform: old }, { transform: r.style.transform }], 180, 0, EASE, true);
  }
  const navActive = (["home", "today", "history", "journey", "patterns"] as SceneId[]).includes(M.scene) ? M.scene : "other";
  const dockId: SceneId = (["home", "meal", "loading", "review"] as SceneId[]).includes(M.scene) ? "today" : (["today", "history", "patterns", "journey"] as SceneId[]).includes(M.scene) ? M.scene : "you";
  const dockHidden = M.scene === "setup" || M.scene === "offline" || M.scene === "start";
  useLayoutEffect(alignTab, [navActive]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastLine = useRef<number | null>(null);
  useLayoutEffect(() => {
    const line = tabline.current, b = dock.current?.querySelector<HTMLElement>("button[aria-current]");
    if (!line || !b || dockHidden) return;
    const left = b.offsetLeft + (b.offsetWidth - 30) / 2, from = lastLine.current;
    line.style.left = left + "px";
    lastLine.current = left;
    if (from != null && from !== left) {
      choreo.fx(line, [{ transform: `translateX(${from - left}px)` }, { transform: "none" }]);
      choreo.fx(b.querySelector("svg"), [{ transform: "scale(.86)" }, { transform: "none" }], 150);
    }
  }, [dockId, dockHidden]); // eslint-disable-line react-hooks/exhaustive-deps

  // The story sections reveal once each time the home page is shown (reference homeStory).
  useEffect(() => {
    const r = root.current;
    if (!r || M.scene !== "home") return;
    const obs: IntersectionObserver[] = [];
    const reveal = (el: Element | null, fn: (el: Element) => void) => {
      if (!el) return;
      const o = new IntersectionObserver(([e]) => { if (e?.isIntersecting && e.intersectionRatio >= .2) { o.disconnect(); fn(el); } }, { threshold: .2 });
      obs.push(o);
      o.observe(el);
    };
    r.querySelectorAll(".h-trio > a, .h-trio > button").forEach((el, i) => reveal(el, () => {
      choreo.fx(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 550, i * 85, EASE, true);
      if (i === 0) {
        choreo.fx(el.querySelector(".h-fing"), [{ transform: "translate(130px,85px) scale(2.2)" }, { transform: "translate(115px,55px) scale(2.2)" }], 450, 100, EASE, true);
        choreo.fx(el.querySelector(".h-tapcircle"), [{ opacity: 0, transform: "scale(.56)" }, { opacity: 1, transform: "scale(1)" }], 320, 410, EASE, true);
      }
      if (i === 1) choreo.fx(el.querySelector(".h-typenote span"), [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], 600, 200, "steps(16)", true);
      if (i === 2) el.querySelectorAll("rect").forEach((b, j) => choreo.fx(b, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450, j * 15 + 210, EASE, true));
    }));
    reveal(r.querySelector(".h-example"), (el) => {
      el.querySelectorAll(".h-sampleday span").forEach((s, i) => choreo.fx(s, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 220, i * 130, EASE, true));
      choreo.fx(el.querySelector(".h-am"), [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 400, 550, EASE, true);
      choreo.draw(el.querySelector<SVGElement>(".s-arc"), 560, 860, true);
      choreo.fx(el.querySelector(".s-ring > div"), [{ opacity: 0 }, { opacity: 1 }], 220, 980, EASE, true);
    });
    reveal(r.querySelector(".h-plans tbody"), (el) => el.querySelectorAll("tr").forEach((row, i) => {
      choreo.fx(row, [{ opacity: 0 }, { opacity: 1 }], 220, i * 30, EASE, true);
      choreo.draw(row.querySelector<SVGElement>("td:last-child path"), 220, 120 + i * 30, true);
    }));
    return () => obs.forEach((o) => o.disconnect());
  }, [M.storyKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Drawing ----------
  const ctx: Ctx = { m: M, choreo, offered, prices, pro: plans.filter((p) => !p.free).map((p) => p.label) };
  const [, title, text] = SCREENS[M.scene];
  const touring = M.mode === "tour", isHome = M.scene === "home", example = M.mode === "example";
  const tourAt = tour.indexOf(M.scene);
  const eyebrow = touring ? `Motion tour   ${tourAt + 1} / ${tour.length}` : isHome ? "Interactive preview" : "Motion preview";
  const playable = !!CUES[M.scene] && !M.reduced;
  const mainLabel = touring ? (tourAt === tour.length - 1 ? "Finish tour" : "Next screen") : isHome ? "Try the demo" : example ? "Take control" : playable ? "Play example" : "Replay screen";
  const mainAct = touring ? "skip" : isHome ? "explore" : example ? "stop" : playable ? "example" : "replay";
  const hint = M.reduced ? "Reduced motion · Still preview" : M.scene === "offline" ? "Pauses when the tab is hidden" : M.scene === "loading" ? "Sample data only" : "Try it on the phone · Sample data";
  const hintIcon: IconName = M.reduced ? "setup" : M.scene === "offline" || M.scene === "loading" ? "info" : "tap";
  const menuScreens = (ids: SceneId[], cl = "") => ids.filter(available).map((id) => (
    <button type="button" key={id} className={cl} data-go={id}><SIcon name={SCREENS[id][3]} />{SCREENS[id][0]}</button>
  ));
  const rates: Array<[number, string]> = [[.25, "0.25× · Very slow"], [.5, "0.5× · Slow"], [1, "1× · Normal"], [0, "Reduce motion"]];
  const current = M.reduced ? 0 : M.speed;
  const pageEl = (() => {
    switch (M.page) {
      case "today": return <TodayPage {...ctx} />;
      case "review": return <ReviewPage {...ctx} />;
      case "history": return <HistoryPage {...ctx} />;
      case "detail": return <DetailPage {...ctx} />;
      case "patterns": return <PatternsPage {...ctx} />;
      case "journey": return <JourneyPage {...ctx} />;
      case "experiments": return <ExperimentsPage {...ctx} />;
      case "setup": return <SetupPage {...ctx} />;
      case "start": return <StartPage {...ctx} />;
      case "card": return <CardPage {...ctx} />;
      case "learn": return <LearnPage {...ctx} />;
      case "upgrade": return <UpgradePage {...ctx} />;
      case "report": return <ReportPage {...ctx} />;
      case "offline": return <OfflinePage {...ctx} />;
      case "loading": return <LoadingPage {...ctx} />;
      case "you": return <YouPage {...ctx} />;
    }
  })();
  const dockItems = ([["today", "Today"], ["history", "History"], ["patterns", "Patterns"], ["journey", "Journey"], ["you", "You"]] as Array<[SceneId & IconName, string]>).filter(([s]) => available(s));
  const sheet = M.sheet;

  return (
    <div ref={root} className={"h-home" + (M.reduced ? " h-reduced" : "")} style={{ ["--h-fast" as string]: M.reduced ? "0ms" : 150 / M.speed + "ms" }}
      onClick={onClick} onPointerDownCapture={onPointerDownCapture}>
      <header className="h-mast">
        <div className="h-navin">
          <button type="button" className="h-logo" data-go="home" aria-label="Bloat Buddy home"><span><BrandMark /></span>Bloat Buddy</button>
          <nav className="h-mainnav" aria-label="Demo screens" ref={tabs}>
            <span className="h-runner" ref={runner} />
            {(["home", "today", "history", "patterns", "journey"] as SceneId[]).filter(available).map((id) => (
              <button type="button" key={id} data-go={id} aria-current={navActive === id ? "page" : undefined}>{id === "home" ? "Home" : SCREENS[id][0] === "Your journey" ? "Journey" : SCREENS[id][0]}</button>
            ))}
            <button type="button" className="h-other" data-act="more" aria-expanded={M.menu === "more"} aria-controls="h-more" aria-current={navActive === "other" ? "page" : undefined}>
              <span className="h-wide">More</span><span className="h-compact">Screens</span><i><SIcon name="down" /></i>
            </button>
          </nav>
          <div className="h-tools">
            <button type="button" className="h-replay" data-act="replay" aria-label="Replay current screen" title="Replay current screen"><i><SIcon name="replay" /></i><span className="h-wide">Replay</span></button>
            <span className="h-sep" />
            <button type="button" className="h-speed" data-act="speed" aria-expanded={M.menu === "speed"} aria-controls="h-speeds" title="Motion settings"><span>{M.reduced ? "Still" : M.speed + "×"}</span><i><SIcon name="down" /></i></button>
            <span className="h-sep" />
            <Link className="h-signin" href={cta.href}>{cta.label}</Link>
          </div>
          <div className="h-pop h-more" id="h-more" hidden={M.menu !== "more"}>
            <p className="h-mobileitems">Main screens</p>
            {menuScreens(PRIMARY, "h-mobileitems")}
            <p>More screens</p>
            {menuScreens(EXTRA)}
            <p>Preview</p>
            <button type="button" data-act="how"><SIcon name="info" />How it works</button>
            <button type="button" data-act="reset"><SIcon name="replay" />Reset sample data</button>
          </div>
          <div className="h-pop h-speeds" id="h-speeds" hidden={M.menu !== "speed"}>
            <p>Motion</p>
            {rates.map(([x, t]) => <button type="button" key={x} data-act="rate" data-v={x} aria-pressed={current === x}>{t}{current === x ? <SIcon name="check" /> : null}</button>)}
          </div>
        </div>
      </header>

      <main>
        <section ref={stage} className={"h-stage" + (isHome ? " h-onhome" : "") + (touring ? " h-tour" : "")} aria-label="Interactive animation preview">
          <div className="h-wavesclip" aria-hidden="true"><div className="h-waves"><Waves id="h-silver" /></div></div>
          <div className="h-stagein">
            <div className="h-intro">
              <div>
                <div className="h-eyebrow">{eyebrow}</div>
                <h1 className="h-title">{title.split("|").map((x, i) => <span key={i + x} className="h-mask"><b>{x}</b></span>)}</h1>
                <p className="h-sub">{text}</p>
              </div>
              <div className="h-actions">
                <button type="button" className="h-btn s-black" data-act={mainAct}>{mainLabel}</button>
                <button type="button" className="h-btn s-white" data-act={touring ? "stop" : M.reduced ? "more" : "tour"}>
                  {touring ? <><SIcon name="stop" />Exit tour</> : M.reduced ? "All screens" : <><SIcon name="play" />Play tour</>}
                </button>
                <Link className="h-signin-m" href={cta.href}>{cta.label}</Link>
              </div>
              <div className="h-playback">
                {M.mode === "idle" ? (
                  <span className="h-hint"><SIcon name={hintIcon} />{hint}</span>
                ) : (
                  <>
                    <button type="button" className="h-ptoggle" data-act="toggle" aria-label={(M.paused ? "Resume" : "Pause") + " animation"} title={M.paused ? "Resume" : "Pause"}><SIcon name={M.paused ? "play" : "pause"} /></button>
                    <div className="h-timeline">
                      {sequence.current.map(([n], i) => (
                        <button type="button" key={M.stream + ":" + i} data-act="seek" data-v={i} aria-label={`Play from ${n}`} title={n}><span ref={(el) => { marks.current[i] = el; }} /></button>
                      ))}
                    </div>
                    <span className="h-pstatus" ref={status} />
                  </>
                )}
              </div>
            </div>
            <div className="h-device" ref={device}>
              <div className="h-phone" ref={phone}>
                <div className="h-metal" /><div className="h-sidekeys" />
                <div className="h-glass" ref={glass}>
                  <div className="h-os" aria-hidden="true"><b>9:41</b><div className="h-island" />
                    <svg width="70" height="16" fill="currentColor" viewBox="0 0 70 16"><path d="M1 10h3v4H1zm4.5-3h3v7h-3zm4.5-3h3v10h-3zm4.5-3h3v13h-3z" /><path fill="none" stroke="currentColor" strokeWidth="2.5" d="M23 5.3Q31 0 39 5.3M25.7 8.5q5.3-3.9 10.6 0m-8 3q2.7-2 5.4 0" /><path d="m28 11 3 3.6 3-3.6z" /><rect x="44" y="2.5" width="23" height="11.4" rx="3" stroke="currentColor" fill="none" opacity=".45" /><path d="M68.5 6q2 2 0 4" opacity=".55" /><rect x="45.6" y="4" width="19.8" height="8.4" rx="1.7" /></svg>
                  </div>
                  <div className="h-app" role="region" aria-label="Interactive sample phone" inert={!!sheet}>
                    <div className="h-view" tabIndex={-1} ref={view}><div key={M.pageKey} style={{ display: "contents" }}>{pageEl}</div></div>
                    <nav className="h-dock" aria-label="App tabs" ref={dock} hidden={dockHidden}>
                      <span className="s-tabline" ref={tabline} />
                      {dockItems.map(([s, t]) => <button type="button" key={s} data-go={s} aria-current={s === dockId ? "page" : undefined}><SIcon name={s} />{t}</button>)}
                    </nav>
                  </div>
                  <div className="h-layer" ref={layer} hidden={!sheet}>
                    {sheet ? (
                      <>
                        <div className="h-veil" data-act="dismiss" ref={veil} />
                        <div key={sheetKey.current} className="h-sheet" role="dialog" aria-modal="true" tabIndex={-1} aria-labelledby="h-sheettitle" ref={box}>
                          <div className="h-grip" {...grip} onPointerCancel={grip.onPointerUp} />
                          <div className="h-shead s-between"><h3 id="h-sheettitle">{SHEET_TITLE[sheet.kind]}</h3>
                            <button type="button" className="s-round" data-act="dismiss" aria-label="Close" title="Close"><SIcon name="close" /></button>
                          </div>
                          <SheetBody sheet={sheet} m={M} choreo={choreo} onMeal={onMeal} />
                        </div>
                      </>
                    ) : null}
                  </div>
                  <div className="h-homebar" />
                  <div className="h-touch" ref={touch} hidden />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div hidden={!isHome}>
          <Story offered={offered} plans={plans} cta={cta} />
        </div>
      </main>

      <footer className="h-footer">
        <div><Link className="h-logo" href="/"><BrandMark />Bloat Buddy</Link></div>
        <div>{links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>
        <p className="h-legal">{legal}</p>
      </footer>
      <div className="h-sr sr-only" aria-live="polite">{announce.current}</div>
    </div>
  );
}

/** "How it works", "A day in review" and "Free and Pro" (reference homeStory). Reveals run in SilverHome. */
function Story({ offered, plans, cta }: { offered: Offered; plans: PlanRow[]; cta: { href: string; label: string } }) {
  const tapArt = (
    <svg viewBox="0 0 240 126" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="120" cy="54" r="26" fill="var(--s-story-ink)" />
      <path stroke="var(--s-story-plus)" d="M120 42v24m-12-12h24" />
      <circle className="h-tapcircle" cx="120" cy="54" r="39" stroke="var(--s-story-ring)" />
      <g className="h-fing" transform="translate(115 55) scale(2.2)"><path d={FINGER} fill="var(--surface)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" /></g>
    </svg>
  );
  const mealArt = <div className="h-typenote"><SIcon name="meal" /><span>Oats and berries</span></div>;
  const bars = <svg viewBox="0 0 240 126">{[42, 65, 35, 85, 58, 74, 43].map((h, i) => <rect key={i} x={25 + i * 28} y={109 - h} width="19" height={h} rx="4" fill="var(--s-story-bar)" />)}</svg>;
  const trio: Array<[ReactNode, string, string, SceneId]> = [
    [tapArt, "Log a feeling", "Choose a strength from 1 to 10 when you feel bloated.", "today"],
    [mealArt, "Note a meal", "Add what you ate in a few words.", "meal"],
    [bars, "Look for patterns", "Compare your entries across days.", offered.patterns ? "patterns" : "history"],
  ];
  return (
    <>
      <section className="h-story" id="how">
        <p className="h-eyebrow">The daily routine</p>
        <h2>How it works</h2>
        <div className="h-trio">
          {trio.map(([art, h, p, d], i) => (
            <button type="button" key={h} data-go={d}>
              <div className="h-storypic" aria-hidden="true">{art}</div>
              <h3><span>0{i + 1}</span>{h}</h3>
              <p>{p}</p>
            </button>
          ))}
        </div>
      </section>
      <section className="h-story h-scorestory" id="explainer">
        <div>
          <p className="h-eyebrow">Bloat Score</p><h2>A day in review</h2>
          <p className="h-sub">Log how you feel throughout the day. The next morning, review your entries and confirm the day’s score.</p>
          <button type="button" className="h-btn s-white" data-go="review">Try morning review</button>
        </div>
        <div className="h-example">
          <div className="h-sampleday">{([["9 AM", 3], ["1 PM", 5], ["5 PM", 4]] as const).map(([t, n]) => <span key={t}><i className="s-numtag">{n}</i>{t}</span>)}</div>
          <div className="h-am">
            <div><b>Morning review</b><p>Score confirmed</p></div>
            <div className="s-ring" role="img" aria-label="Bloat Score 5">
              <svg viewBox="0 0 150 150" fill="none" aria-hidden="true">
                <circle className="s-ring-track" cx="75" cy="75" r="72" strokeWidth="2" />
                <circle className="s-arc" cx="75" cy="75" r="72" pathLength={1} strokeLinecap="round" strokeWidth="2.4" strokeDasharray="1" strokeDashoffset={0} transform="rotate(-90 75 75)" />
              </svg>
              <div aria-hidden="true"><b>5</b></div>
            </div>
          </div>
        </div>
      </section>
      <section className="h-story h-plans" id="plans">
        <p className="h-eyebrow">Plans</p><h2>Free and Pro</h2>
        <table>
          <thead><tr><th>Features</th><th>Free</th><th>Pro</th></tr></thead>
          <tbody>
            {plans.map((r) => (
              <tr key={r.label}>
                <td>{r.label}</td>
                <td aria-label={r.free ? "Included" : "Unavailable"}>{r.free ? <SIcon name="check" /> : "–"}</td>
                <td aria-label="Included"><SIcon name="check" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="h-planactions">
          <button type="button" className="h-btn s-black" data-go="upgrade">Preview plan options</button>
          <Link className="h-btn s-white" href={cta.href}>{cta.label}</Link>
        </div>
      </section>
    </>
  );
}
