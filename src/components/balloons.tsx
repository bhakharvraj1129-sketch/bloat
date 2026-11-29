"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, Info, Link2, Minus } from "lucide-react";
import { LazyMotion, animate, domMax, m, useMotionValue, type PanInfo } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { Card, cx } from "./ui";
import { TableView, scoreFill, scoreInk, scoreOutline, useChartsHidden } from "./chart-kit";
import { ItemIcon } from "./item-icon";
import { signed } from "./pro";
import { BALLOON_LABEL_INSIDE, BALLOON_MAX, balloonDeck, balloonSummary, balloonWidth, halvesState, usuallyWith, type BalloonSource, type CoOccurrence, type HalvesState } from "@/lib/balloons";
import { BALLOON, HALVES_SENTENCE, HALVES_SHORT, balloonPosition, daysWord, usuallyWithLabel, waitingText } from "@/lib/wording";
import { DUR, EASE_OUT } from "@/lib/motion";

// Balloons on Possible triggers (owner's choice from the design canvas, 29 Nov 2026). Each card shows two
// balloons, days with the item and days without it. A balloon's AREA follows its average Bloat Score on one
// fixed 0 to 10 scale for every card (so its width follows the square root), it wears the score ramp, and
// the exact average is printed inside it or, when it is too small to hold the number, just above it. Every
// number comes from the server; the order is the server's (Worth watching, then No clear difference, each
// alphabetical). Phones get one card at a time (swipe, or the arrows, or the list); computers get a grid.
// With Hide charts the same numbers show as text. With reduce motion nothing moves.

export type BalloonItem = BalloonSource & {
  confounding_note: string | null; your_suspicion: boolean; experiment: { key: string; name: string } | null;
};
type Section = "worth_watching" | "no_clear_difference";
type Props = { worth: BalloonItem[]; noClear: BalloonItem[]; pairs: CoOccurrence[] | undefined; line: string };

const STRING_H = 26;
/** Room for the widest balloon, its knot and string, so the two balloons' strings always line up. */
const PAIR_H = BALLOON_MAX + 8 + STRING_H + 24;

/** True on screens at least 1024px wide, where every card shows at once in a grid. */
function useWide(): boolean {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
}

function Balloon({ value, label, days, flip }: { value: number | null; label: string; days: number; flip?: boolean }) {
  const reduce = useReduceMotion();
  const w = balloonWidth(value);
  const text = value === null ? BALLOON.noAverage : value.toFixed(1);
  const inside = w !== null && w >= BALLOON_LABEL_INSIDE;
  const knot = value !== null && value > 0 ? (scoreOutline(value) === "none" ? scoreFill(value) : scoreOutline(value)) : "var(--control)";
  return (
    <div className="flex flex-col items-center" data-balloon={label} data-average={value ?? ""} data-width={w === null ? "" : w.toFixed(2)}>
      {!inside && <span className="mb-1 font-display text-lg font-extrabold leading-none tabular text-ink">{text}</span>}
      {w === null ? null : w === 0 ? (
        // An average of 0.0 has no area to draw: an empty dashed outline, with its number above.
        <span aria-hidden className="block h-5 w-5 rounded-full border-2 border-dashed border-control" />
      ) : (
        <m.span aria-hidden className="flex items-center justify-center rounded-full font-display font-extrabold tabular leading-none"
          style={{ width: w, height: w, background: scoreFill(value), color: scoreInk(value), border: scoreOutline(value) === "none" ? undefined : `1.5px solid ${scoreOutline(value)}`, fontSize: Math.min(30, Math.max(15, Math.round(w * 0.26))) }}
          initial={reduce ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1, width: w, height: w }}
          transition={{ duration: reduce ? 0 : 0.18, ease: EASE_OUT }}>
          {inside ? text : null}
        </m.span>
      )}
      {w !== null && w > 0 && <span aria-hidden className="h-0 w-0 border-x-[6px] border-t-8 border-x-transparent" style={{ borderTopColor: knot, marginTop: -1 }} />}
      {w !== null && (
        <svg width="20" height={STRING_H} viewBox={`0 0 20 ${STRING_H}`} aria-hidden className="block">
          <path d={flip ? `M10 0 C 16 8, 4 14, 10 ${STRING_H}` : `M10 0 C 4 8, 16 14, 10 ${STRING_H}`} fill="none" stroke="var(--control)" strokeWidth={1.25} />
        </svg>
      )}
      <span className="mt-1.5 text-sm font-semibold text-ink">{label}</span>
      <span className="text-xs text-ink-muted">{daysWord(days)}</span>
    </div>
  );
}

function HalvesChip({ state }: { state: HalvesState }) {
  const Icon = state === "same" ? Check : state === "differ" ? ArrowLeftRight : state === "unavailable" ? Info : Minus;
  return (
    <span className={cx("flex items-center gap-1.5 text-[0.8125rem]", state === "same" ? "text-ink" : "text-ink-muted")}>
      <Icon size={16} strokeWidth={state === "same" ? 2.4 : 2} aria-hidden className={state === "same" ? "text-brand-text" : undefined} />
      {HALVES_SHORT[state]}
    </span>
  );
}

function Tag({ section }: { section: Section }) {
  return section === "worth_watching"
    ? <span className="shrink-0 rounded-pill bg-brand-tint px-2.5 py-1 text-xs font-semibold text-brand-text">{BALLOON.worth}</span>
    : <span className="shrink-0 rounded-pill bg-subtle px-2.5 py-1 text-xs font-semibold text-ink-muted">{BALLOON.noClear}</span>;
}

/** One item: two balloons, the difference, the halves check and its context. */
export function BalloonCard({ item, section, pairs, line }: { item: BalloonItem; section: Section; pairs: CoOccurrence[] | undefined; line: string }) {
  const together = usuallyWith(item.target.label, pairs);
  const quiet = section === "no_clear_difference";
  return (
    <article aria-label={item.target.label} className="flex h-full flex-col gap-4 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-subtle text-ink"><ItemIcon id={item.target.id} /></span>
          <h3 className="t-body-strong min-w-0 text-[1.0625rem] leading-6">{item.target.label}</h3>
        </div>
        <Tag section={section} />
      </div>
      <div role="img" aria-label={balloonSummary(item)} className="flex flex-wrap items-end justify-around gap-x-2 gap-y-4" style={{ minHeight: PAIR_H }}>
        <Balloon value={item.mean_with} label={BALLOON.with} days={item.with_days} />
        <Balloon value={item.mean_without} label={BALLOON.without} days={item.without_days} flip />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3.5">
        <span className="flex items-baseline gap-1.5">
          <span className={cx("font-display text-[1.625rem] font-extrabold tabular leading-none", quiet ? "text-ink-muted" : "text-ink")}>{signed(item.difference)}</span>
          <span className="text-[0.8125rem] text-ink-muted">{BALLOON.withIt}</span>
        </span>
        <HalvesChip state={halvesState(item.first_half, item.second_half)} />
      </div>
      {(together.length > 0 || item.your_suspicion) && (
        <ul className="-mt-1 flex list-none flex-wrap gap-2 p-0">
          {together.map((t) => (
            <li key={t.label} className="flex items-start gap-1.5 rounded-[0.875rem] bg-subtle px-2.5 py-1.5 text-[0.8125rem] leading-5 text-ink">
              <Link2 size={14} strokeWidth={2} aria-hidden className="mt-[3px] shrink-0" />{usuallyWithLabel(t.label)} · {daysWord(t.both)}
            </li>
          ))}
          {item.your_suspicion && <li className="rounded-pill bg-subtle px-2.5 py-1.5 text-[0.8125rem] text-ink">{BALLOON.suspected}</li>}
        </ul>
      )}
      {item.confounding_note && <p className="flex items-start gap-2 text-[0.8125rem] leading-5 text-ink"><Info size={16} aria-hidden className="mt-0.5 shrink-0 text-ink-muted" />{item.confounding_note}</p>}
      {item.experiment && <Link href={`/experiments?start=${item.experiment.key}`} className="self-start font-semibold">Try an experiment: {item.experiment.name}</Link>}
      <p className="t-caption mt-auto">{line}</p>
    </article>
  );
}

/** A small pair for the list and the desktop rows: the same square-root mapping, a fifth of the size. */
function MiniPair({ item }: { item: BalloonItem }) {
  const dot = (v: number | null) => {
    const w = balloonWidth(v);
    if (w === null) return <span className="text-xs text-ink-muted">–</span>;
    const s = Math.max(0, w * 0.22);
    return s === 0 ? <span className="h-2 w-2 rounded-full border border-dashed border-control" />
      : <span className="rounded-full" style={{ width: s, height: s, background: scoreFill(v), border: scoreOutline(v) === "none" ? undefined : `1px solid ${scoreOutline(v)}` }} />;
  };
  return <span aria-hidden className="hidden w-[4.5rem] items-center justify-center gap-1.5 min-[360px]:flex">{dot(item.mean_with)}{dot(item.mean_without)}</span>;
}

function rowLabel(i: BalloonItem) {
  return `${i.target.label}: average ${i.mean_with?.toFixed(1) ?? "none"} with it, ${i.mean_without?.toFixed(1) ?? "none"} without. Difference ${signed(i.difference)}.`;
}

/** Phones: one card at a time. Swipe sideways (vertical scrolling still works), use the arrows, or pick from the list. */
function BalloonDeck({ worth, noClear, pairs, line }: Props) {
  const entries = balloonDeck(worth, noClear);
  const n = entries.length;
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, Math.max(0, n - 1)); // if the list gets shorter, stay on its last card
  const [width, setWidth] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const GAP = 12;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const go = (k: number) => setIndex(Math.min(n - 1, Math.max(0, k)));
  const step = width + GAP;
  // The deck's sideways position: moves to the chosen card in 180ms (at once with reduce motion), and settles back after a short swipe.
  const x = useMotionValue(0);
  const settle = () => animate(x, -index * step, { duration: reduce ? 0 : 0.18, ease: EASE_OUT });
  useEffect(() => { const c = animate(x, -index * step, { duration: reduce ? 0 : 0.18, ease: EASE_OUT }); return () => c.stop(); }, [index, step, reduce, x]);
  const end = (_: unknown, info: PanInfo) => {
    const far = width * 0.2;
    if (info.offset.x < -far || info.velocity.x < -500) go(index + 1);
    else if (info.offset.x > far || info.velocity.x > 500) go(index - 1);
    else settle(); // too short a swipe: back to the same card
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
  };
  const pick = (k: number) => { go(k); box.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); };
  const current = entries[index];
  if (!current) return null;
  const nav = "flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink disabled:opacity-35";
  const list = (section: Section, title: string) => {
    const rows = entries.map((e, k) => ({ e, k })).filter((r) => r.e.section === section);
    if (!rows.length) return null;
    return (
      <div className="flex flex-col">
        <h3 className={cx("pb-1 text-[0.8125rem] font-semibold", section === "worth_watching" ? "text-brand-text" : "text-ink-muted")}>{title}</h3>
        <ul className="m-0 flex list-none flex-col p-0">
          {rows.map(({ e, k }) => (
            <li key={e.item.target.id}>
              <button type="button" onClick={() => pick(k)} aria-current={k === index ? "true" : undefined} aria-label={`${rowLabel(e.item)} Show this card.`}
                className={cx("-mx-2 grid min-h-[3.25rem] w-[calc(100%+1rem)] grid-cols-[1.25rem_minmax(0,1fr)_auto_auto] items-center gap-2 rounded-sm px-2 min-[360px]:grid-cols-[1.5rem_minmax(0,1fr)_auto_auto] min-[360px]:gap-2.5 text-left", k === index ? "bg-subtle" : "hover:bg-subtle")}>
                <ItemIcon id={e.item.target.id} className={section === "worth_watching" ? "text-ink" : "text-ink-muted"} />
                <span className={cx("text-[0.9375rem] leading-5 [overflow-wrap:break-word]", section === "worth_watching" ? "text-ink" : "text-ink-muted")}>{e.item.target.label}</span>
                <MiniPair item={e.item} />
                <span className={cx("text-right font-display font-extrabold tabular min-[360px]:min-w-[3.25rem]", section === "worth_watching" ? "text-ink" : "text-ink-muted")}>{signed(e.item.difference)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <section aria-roledescription="carousel" aria-label="Possible triggers, one at a time" className="flex flex-col gap-3" onKeyDown={keys}>
      <div ref={box} className="overflow-hidden">
          <m.div className="flex items-stretch" style={{ gap: GAP, x }} drag={n > 1 ? "x" : false} dragDirectionLock dragMomentum={false} dragElastic={0.12}
            dragConstraints={{ left: -(n - 1) * step, right: 0 }} onDragEnd={end}>
            {entries.map((e, k) => (
              <div key={e.item.target.id} role="group" aria-roledescription="slide" aria-label={balloonPosition(k + 1, n, e.item.target.label)}
                aria-hidden={k !== index} inert={k !== index} className="shrink-0" style={{ width: width || "100%" }}>
                <BalloonCard item={e.item} section={e.section} pairs={pairs} line={line} />
              </div>
            ))}
          </m.div>
      </div>
      {n > 1 && (
        <div className="flex items-center justify-between">
          <button type="button" className={nav} aria-label={BALLOON.previous} disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft size={20} aria-hidden /></button>
          <span className="flex flex-col items-center gap-1.5">
            <span className="flex items-center gap-1.5" aria-hidden>
              {entries.map((e, k) => <span key={e.item.target.id} className={cx("h-1.5 rounded-pill transition-[width,background-color] duration-150", k === index ? "w-[1.125rem] bg-brand" : "w-1.5 bg-control")} />)}
            </span>
            <span className="text-xs tabular text-ink-muted">{index + 1} of {n}</span>
          </span>
          <button type="button" className={nav} aria-label={BALLOON.next} disabled={index === n - 1} onClick={() => go(index + 1)}><ChevronRight size={20} aria-hidden /></button>
        </div>
      )}
      <p className="sr-only" aria-live="polite">{balloonPosition(index + 1, n, current.item.target.label)}</p>
      <div className="flex flex-col gap-3 pt-1">
        {list("worth_watching", BALLOON.worth)}
        {list("no_clear_difference", BALLOON.noClear)}
      </div>
    </section>
  );
}

/** Computers: every card at once. Worth watching as full balloon cards, No clear difference as quiet rows. */
function BalloonGrid({ worth, noClear, pairs, line }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="bw" className="flex flex-col gap-3">
        <h2 id="bw" className="text-sm font-semibold text-brand-text">{BALLOON.worth}</h2>
        {worth.length ? (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4 p-0">
            {worth.map((i) => <li key={i.target.id}><BalloonCard item={i} section="worth_watching" pairs={pairs} line={line} /></li>)}
          </ul>
        ) : <Card><p className="t-caption">{BALLOON.worthEmpty}</p></Card>}
      </section>
      {noClear.length > 0 && (
        <section aria-labelledby="bn" className="flex flex-col gap-3">
          <h2 id="bn" className="text-sm font-semibold text-ink-muted">{BALLOON.noClear}</h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4 p-0">
            {noClear.map((i) => (
              <li key={i.target.id} className="flex flex-col gap-1.5 rounded-lg border border-line px-5 py-4" aria-label={i.target.label}>
                <span className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto_3.25rem] items-center gap-2.5">
                  <ItemIcon id={i.target.id} className="text-ink-muted" />
                  <span className="text-[0.9375rem] text-ink-muted">{i.target.label}</span>
                  <span role="img" aria-label={balloonSummary(i)}><MiniPair item={i} /></span>
                  <span className="text-right font-display font-extrabold tabular text-ink-muted">{signed(i.difference)}</span>
                </span>
                <span className="pl-9 text-[0.8125rem] tabular text-ink-muted">{i.mean_with?.toFixed(1)} {BALLOON.withIt} on {daysWord(i.with_days)}, {i.mean_without?.toFixed(1)} without on {daysWord(i.without_days)} · {HALVES_SHORT[halvesState(i.first_half, i.second_half)]}</span>
              </li>
            ))}
          </ul>
          <p className="t-caption">{line}</p>
        </section>
      )}
    </div>
  );
}

/** Hide charts: the same results as text, every number kept. */
function BalloonText({ worth, noClear, pairs, line }: Props) {
  const card = (i: BalloonItem, section: Section) => {
    const together = usuallyWith(i.target.label, pairs);
    return (
      <Card as="li" key={i.target.id} className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2"><p className="t-title">{i.target.label}</p><Tag section={section} /></div>
        <p>Average {i.mean_with!.toFixed(1)} on {i.with_days} days with, {i.mean_without!.toFixed(1)} on {i.without_days} days without. Difference {signed(i.difference)}.</p>
        <p className="t-caption text-ink">{HALVES_SENTENCE[halvesState(i.first_half, i.second_half)]} First half {signed(i.first_half)}, second half {signed(i.second_half)}.</p>
        {together.map((t) => <p key={t.label} className="t-caption">{usuallyWithLabel(t.label)}: together on {daysWord(t.both)}.</p>)}
        {i.your_suspicion && <p className="t-caption">{BALLOON.suspected}</p>}
        {i.confounding_note && <p className="t-caption">{i.confounding_note}</p>}
        <p className="t-caption">{line}</p>
      </Card>
    );
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="t-caption">{BALLOON.hidden}</p>
      <section aria-labelledby="tw" className="flex flex-col gap-2">
        <h2 id="tw" className="text-sm font-semibold text-brand-text">{BALLOON.worth}</h2>
        {worth.length ? <ul className="m-0 flex list-none flex-col gap-3 p-0">{worth.map((i) => card(i, "worth_watching"))}</ul> : <Card><p className="t-caption">{BALLOON.worthEmpty}</p></Card>}
      </section>
      {noClear.length > 0 && (
        <section aria-labelledby="tn" className="flex flex-col gap-2">
          <h2 id="tn" className="text-sm font-semibold text-ink-muted">{BALLOON.noClear}</h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">{noClear.map((i) => card(i, "no_clear_difference"))}</ul>
        </section>
      )}
    </div>
  );
}

/** Possible triggers as balloons: a deck on phones, a grid on computers, text when charts are hidden. */
export function Balloons(props: Props) {
  const hidden = useChartsHidden();
  const wide = useWide();
  const all = [...props.worth, ...props.noClear];
  if (!all.length) return null;
  // Until the account's choice is known (or if it can't be read) the numbers show as text: never a chart by mistake, never no numbers.
  if (hidden !== false) return <BalloonText {...props} />;
  return (
    <LazyMotion features={domMax} strict>
    <div className="flex flex-col gap-3">
      {!wide && !props.worth.length && <Card><p className="t-caption">{BALLOON.worthEmpty}</p></Card>}
      {wide ? <BalloonGrid {...props} /> : <BalloonDeck {...props} />}
      <TableView caption={BALLOON.tableCaption} head={[...BALLOON.tableHead]} rows={all.map((i) => [
        i.target.label, i.mean_with?.toFixed(1) ?? "–", i.with_days, i.mean_without?.toFixed(1) ?? "–", i.without_days, signed(i.difference),
        `${HALVES_SENTENCE[halvesState(i.first_half, i.second_half)]} (${signed(i.first_half)}, ${signed(i.second_half)})`,
      ])} />
    </div>
    </LazyMotion>
  );
}

/** Before anything is compared: one balloon that fills with confirmed days. Reaching the fewest is not a promise. */
export function WaitingBalloon({ confirmed, needed }: { confirmed: number; needed: number }) {
  const reduce = useReduceMotion();
  const share = Math.min(1, Math.max(0, confirmed / needed));
  const label = confirmed >= needed ? `${confirmed} confirmed days` : `${confirmed} of ${needed} confirmed days`;
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <LazyMotion features={domMax} strict>
        <div role="img" aria-label={label} className="flex flex-col items-center pt-2">
          <span className="relative block h-32 w-32 overflow-hidden rounded-full border-2 border-brand bg-brand-tint">
            <m.span className="absolute inset-x-0 bottom-0 origin-bottom bg-brand" style={{ height: `${share * 100}%` }}
              initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reduce ? 0 : DUR.fast + 0.03, ease: EASE_OUT }} />
          </span>
          <span aria-hidden className="h-0 w-0 border-x-[7px] border-t-[9px] border-x-transparent border-t-brand" style={{ marginTop: -1 }} />
          <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden className="block"><path d="M12 0 C 5 9, 19 18, 12 30" fill="none" stroke="var(--control)" strokeWidth={1.25} /></svg>
        </div>
      </LazyMotion>
      <h2 className="t-title">Your patterns are on their way</h2>
      <p className="flex items-baseline gap-2"><span className="font-display text-[2.5rem] font-extrabold leading-none tabular">{confirmed}</span><span className="text-ink-muted">{confirmed >= needed ? "confirmed days" : `of ${needed} confirmed days`}</span></p>
      <p className="max-w-[34ch] text-[0.9375rem] leading-6 text-ink-muted">{waitingText(confirmed, needed)}</p>
    </Card>
  );
}

/** The fields a short "worth watching" row needs (Your journey and the weekly report send these). */
export type BalloonPairRow = {
  label: string; with_days: number; without_days: number; mean_with: number | null; mean_without: number | null;
  difference?: number | null; first_half: number | null; second_half: number | null;
};

/** Small balloons for a row, on the SAME fixed 0 to 10 area scale as Possible triggers, only smaller (0.3x). */
const MINI = 0.3;
function MiniBalloon({ value }: { value: number | null }) {
  const w = balloonWidth(value);
  if (w === null) return <span className="w-3 text-center text-xs text-ink-muted">–</span>;
  const s = w * MINI;
  if (s === 0) return <span className="h-2.5 w-2.5 rounded-full border border-dashed border-control" />;
  return <span className="rounded-full" style={{ width: s, height: s, background: scoreFill(value), border: scoreOutline(value) === "none" ? undefined : `1px solid ${scoreOutline(value)}` }} />;
}

/**
 * Worth-watching items as short rows: the exact averages and day counts in words, the server's difference,
 * the halves result, and two small balloons on the fixed scale (left: with it, right: without). The balloons
 * are hidden with Hide charts and on very narrow screens; the words never are. Static, so it prints.
 */
export function BalloonPairList({ rows, label }: { rows: BalloonPairRow[]; label: string }) {
  const hidden = useChartsHidden();
  return (
    <div className="flex flex-col gap-2">
    <ul className="m-0 flex list-none flex-col p-0" aria-label={label}>
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
          <span className="flex min-w-0 grow flex-col gap-0.5 [overflow-wrap:anywhere]">
            <span className="font-semibold text-ink">{r.label}</span>
            <span className="t-caption tabular">
              {r.mean_with === null ? BALLOON.noAverage : r.mean_with.toFixed(1)} on {daysWord(r.with_days)} with, {r.mean_without === null ? BALLOON.noAverage : r.mean_without.toFixed(1)} on {daysWord(r.without_days)} without
            </span>
            <span className="t-caption">{HALVES_SHORT[halvesState(r.first_half, r.second_half)]}</span>
          </span>
          {hidden === false && (
            <span aria-hidden className="hidden h-11 w-[5.5rem] shrink-0 items-end justify-center gap-2 min-[360px]:flex">
              <MiniBalloon value={r.mean_with} /><MiniBalloon value={r.mean_without} />
            </span>
          )}
          {r.difference !== undefined && r.difference !== null && <span className="w-12 shrink-0 text-right font-display font-extrabold tabular text-ink">{signed(r.difference)}</span>}
        </li>
      ))}
    </ul>
    {hidden === false && <p className="t-caption hidden min-[360px]:block">Small balloons: with it on the left, without on the right, on the same scale as Possible triggers.</p>}
    </div>
  );
}
