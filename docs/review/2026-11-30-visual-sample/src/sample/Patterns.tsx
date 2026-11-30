import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Footprints, Info, MessageCircle, Minus, Timer } from "lucide-react";
import { cn } from "cn";
import { BALLOON, COMPARISON_LINE, FOLLOWED_ONLY_NOTE, HALVES_SENTENCE, HALVES_SHORT, TRIGGERS_FOOTER, balloonPosition, needText, waitingText } from "@/lib/wording";
import { halvesState, type HalvesState } from "@/lib/balloons";
import { range, triggers, type Day, type Item } from "../../../2026-11-30-prototype/src/data";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { Balloon, GroupLabel, MiniPair, Row, SquareAction, signed, tween, useSample } from "./parts";

function ItemGlyph({ id, className = "size-[20px] text-ink" }: { id: string; className?: string }) {
  const p = { className, strokeWidth: 2, "aria-hidden": true } as const;
  return id === "ate_quickly" ? <Timer {...p} /> : id === "talked_while_eating" ? <MessageCircle {...p} /> : <Footprints {...p} />;
}

/** Possible triggers in the same system: white header with the tabs, then the Balloons first. */
export function Patterns({ days, info }: { days: Day[]; info: (w: string) => void }) {
  const [tab, setTab] = useState("triggers");
  const t = triggers(days);
  const deck = [...t.worth, ...t.noClear];
  const [i, setI] = useState(0);
  const waiting = deck.length === 0;
  return (
    <div className="pb-32">
      <header className="border-b border-hair bg-card px-[18px] pb-3.5 pt-5">
        <h1 className="text-[27px] font-[700] leading-[32px] tracking-[-0.028em]">Patterns</h1>
        <p className="mt-0.5 text-[15px] font-medium text-ink-2">{range(t.from, t.to) ?? "No finished days yet"}</p>
        <Tabs value={tab} onValueChange={(v) => { setTab(v); if (v !== "triggers") info(v === "journey" ? "Your journey" : "Weekly report"); }} className="mt-4">
          <TabsList className="h-[38px] w-full rounded-[12px] bg-fill p-[3px]">
            {[["triggers", "Possible triggers"], ["journey", "Your journey"], ["report", "Weekly report"]].map(([v, l]) => (
              <TabsTrigger key={v} value={v!} className="h-full rounded-[9px] px-1 text-[13.5px] font-semibold text-ink-2 data-[state=active]:bg-card data-[state=active]:text-ink data-[state=active]:shadow-card">{l}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </header>

      {tab !== "triggers" ? (
        <div className="px-[18px] pt-6"><p className="rounded-[16px] bg-card p-4 text-[15px] text-ink-2 shadow-card">This screen is not part of the sample. Possible triggers is the screen under review.</p></div>
      ) : (
        <div className="flex flex-col gap-6 px-[18px] pt-4">
          <p className="px-0.5 text-[13.5px] leading-[18px] text-ink-2">{t.examined} groups examined; differences can appear by chance.</p>
          {waiting ? <Waiting confirmed={t.confirmed} needed={t.needed} /> : <Deck items={deck} i={i} setI={setI} info={info} />}
          {!waiting && (
            <section aria-labelledby="ww" className="flex flex-col gap-2">
              <GroupLabel><span id="ww">{BALLOON.worth} · {t.worth.length}</span></GroupLabel>
              {deck.map((it, k) => (
                <Row key={it.id} icon={<ItemGlyph id={it.id} />} title={it.label} selected={k === i} onClick={() => setI(k)}
                  sub={<span className="tnum">{it.mean_with?.toFixed(1)} with it, {it.mean_without?.toFixed(1)} without</span>}
                  value={<span className="flex items-center gap-2.5"><MiniPair a={it.mean_with} b={it.mean_without} /><span className="w-10 text-right font-semibold text-ink">{signed(it.difference)}</span></span>} />
              ))}
            </section>
          )}
          <NotEnough items={t.notEnough} />
          <div className="flex flex-col gap-2 px-0.5 pb-2">
            <p className="text-[13.5px] leading-[19px] text-ink-2">{FOLLOWED_ONLY_NOTE} <button type="button" className="font-semibold text-ink underline underline-offset-4" onClick={() => info("Change habits in You")}>Change habits in You</button></p>
            <p className="text-[13.5px] leading-[19px] text-ink">{TRIGGERS_FOOTER}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function HalvesChip({ state }: { state: HalvesState }) {
  const Icon = state === "same" ? Check : state === "differ" ? ArrowLeftRight : state === "unavailable" ? Info : Minus;
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold", state === "same" ? "bg-fill text-ink" : "bg-fill text-ink-2")}><Icon className="size-3.5" strokeWidth={2.6} aria-hidden />{HALVES_SHORT[state]}</span>;
}

/** One balloon card at a time: arrows, position, swipe and the arrow keys. Every number is printed. */
function Deck({ items, i, setI, info }: { items: Item[]; i: number; setI: (n: number) => void; info: (w: string) => void }) {
  const { reduce, hideCharts } = useSample();
  const [dir, setDir] = useState(1);
  const it = items[i];
  if (!it) return null;
  const go = (n: number) => { if (n < 0 || n >= items.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const halves = halvesState(it.first_half, it.second_half);
  return (
    <section aria-roledescription="carousel" aria-label="Compared items" className="flex flex-col gap-3"
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}>
      <div className="relative" style={{ touchAction: "pan-y" }}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.article key={it.id} aria-label={balloonPosition(i + 1, items.length, it.label)} tabIndex={0}
            initial={reduce ? false : { opacity: 0, x: dir * 36 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: dir * -36 }} transition={tween(reduce)}
            drag={hideCharts ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.22} dragSnapToOrigin
            onDragEnd={(_, d) => { if (d.offset.x < -70) go(i + 1); else if (d.offset.x > 70) go(i - 1); }}
            className="bcard flex flex-col gap-4 rounded-[22px] bg-card p-5 shadow-lift">
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5"><ItemGlyph id={it.id} className="size-[22px] text-ink" /><h2 className="truncate text-[18px] font-semibold tracking-[-0.015em]">{it.label}</h2></span>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-semibold", it.section === "worth_watching" ? "bg-[#e3f1ee] text-[#0b5f56]" : "bg-fill text-ink-2")}>{it.section === "worth_watching" ? BALLOON.worth : BALLOON.noClear}</span>
            </div>
            {hideCharts ? (
              <div className="flex flex-col gap-1.5 rounded-[14px] bg-fill p-3.5 text-[15px] tnum">
                <p className="text-[13px] text-ink-2">{BALLOON.hidden}</p>
                <p>{BALLOON.with}: {it.mean_with?.toFixed(1)} on {it.with_days} days</p>
                <p>{BALLOON.without}: {it.mean_without?.toFixed(1)} on {it.without_days} days</p>
                <p className="text-[13px] text-ink-2">{HALVES_SENTENCE[halves]} First half {signed(it.first_half)}, second half {signed(it.second_half)}.</p>
              </div>
            ) : (
              <div role="img" aria-label={`Average Bloat Score ${it.mean_with?.toFixed(1)} on ${it.with_days} days with it, ${it.mean_without?.toFixed(1)} on ${it.without_days} days without. Difference ${signed(it.difference)}.`}
                className="flex items-end justify-around gap-2 rounded-[16px] bg-[linear-gradient(180deg,#f7f8f9,#ffffff)] px-2 pb-1 pt-4" style={{ minHeight: 136 + 8 + 28 + 40 }}>
                <Balloon value={it.mean_with} label={BALLOON.with} days={it.with_days} />
                <Balloon value={it.mean_without} label={BALLOON.without} days={it.without_days} flip />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hair pt-3.5">
              <span className="flex items-baseline gap-1.5"><span className="text-[28px] font-[680] leading-none tracking-[-0.03em] tnum">{signed(it.difference)}</span><span className="text-[14px] text-ink-2">{BALLOON.withIt}</span></span>
              <HalvesChip state={halves} />
            </div>
            {it.experiment && (
              <button type="button" onClick={() => info("Experiments")} className="press flex items-center justify-between rounded-[14px] bg-fill px-3.5 py-3 text-left text-[15px] font-semibold text-ink hover:bg-[#e8eaed]">
                Try an experiment: {it.experiment.name}<ArrowRight className="size-4 shrink-0" aria-hidden />
              </button>
            )}
            <p className="text-[13px] leading-[18px] text-ink-2">{COMPARISON_LINE}</p>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between px-0.5">
        <SquareAction label={BALLOON.previous} disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft /></SquareAction>
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex gap-1.5" aria-hidden>{items.map((x, k) => <span key={x.id} className={cn("h-1.5 rounded-full transition-all duration-200", k === i ? "w-5 bg-ink" : "w-1.5 bg-[#cfd3d8]")} />)}</div>
          <span className="text-[13px] font-medium text-ink-2 tnum" aria-live="polite">{i + 1} of {items.length}</span>
        </div>
        <SquareAction label={BALLOON.next} disabled={i === items.length - 1} onClick={() => go(i + 1)}><ChevronRight /></SquareAction>
      </div>
    </section>
  );
}

function NotEnough({ items }: { items: Item[] }) {
  const { reduce } = useSample();
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="ned" className="flex flex-col gap-2">
      <GroupLabel><span id="ned">Not enough data yet</span></GroupLabel>
      <div className="overflow-hidden rounded-[16px] bg-card shadow-card">
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="press flex min-h-[56px] w-full items-center justify-between gap-3 px-4 text-left text-[16px] font-semibold">
          {items.length} {items.length === 1 ? "item waits" : "items wait"} for more days
          <ChevronDown className={cn("size-5 text-ink-2 transition-transform duration-150", open && "rotate-180")} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }} transition={tween(reduce)} className="border-t border-hair">
              {items.map((it) => (
                <li key={it.id} className="border-b border-hair px-4 py-3 last:border-0">
                  <p className="text-[15px] font-semibold">{it.label}</p>
                  <p className="text-[13.5px] leading-[18px] text-ink-2">{needText(it)}</p>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/** Before anything is compared: the app's waiting balloon and wording. */
function Waiting({ confirmed, needed }: { confirmed: number; needed: number }) {
  const share = Math.min(1, confirmed / needed);
  return (
    <section className="flex flex-col items-center gap-3 rounded-[22px] bg-card px-6 pb-6 pt-7 text-center shadow-lift">
      <div role="img" aria-label={`${confirmed} of ${needed} confirmed days`} className="flex flex-col items-center">
        <div className="relative size-[112px] overflow-hidden rounded-full border-2 border-[#0b7a6e] bg-[#e3f1ee]"><span className="absolute inset-x-0 bottom-0 bg-[#16786c]" style={{ height: `${share * 100}%` }} /></div>
        <span aria-hidden className="-mt-px h-0 w-0 border-x-[7px] border-t-[9px] border-x-transparent border-t-[#16786c]" />
        <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden><path d="M12 0 C 5 9, 19 18, 12 30" fill="none" stroke="#9aa3ad" strokeWidth={1.25} /></svg>
      </div>
      <h2 className="text-[19px] font-semibold tracking-[-0.015em]">Your patterns are on their way</h2>
      <p><span className="text-[34px] font-[680] tracking-[-0.03em] tnum">{confirmed}</span> <span className="text-[15px] text-ink-2">of {needed} confirmed days</span></p>
      <p className="max-w-[32ch] text-[14.5px] leading-5 text-ink-2">{waitingText(confirmed, needed)}</p>
    </section>
  );
}
