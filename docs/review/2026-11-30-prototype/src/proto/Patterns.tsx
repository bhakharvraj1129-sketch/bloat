import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, Check, ArrowLeftRight, Info, Minus, Timer, MessageCircle, Footprints } from "lucide-react";
import { BALLOON, COMPARISON_LINE, FOLLOWED_ONLY_NOTE, HALVES_SHORT, HALVES_SENTENCE, TRIGGERS_FOOTER, needText, waitingText, balloonPosition } from "@/lib/wording";
import { halvesState, type HalvesState } from "@/lib/balloons";
import { range, triggers, type Day, type Item } from "../data";
import { Balloon, Button, MiniPair, cx, signed, tween, useProto } from "./ui";

type Tab = "triggers" | "journey" | "report";

export function Patterns({ days, info }: { days: Day[]; info: (w: string) => void }) {
  const { desk, reduce } = useProto();
  const [tab, setTab] = useState<Tab>("triggers");
  const t = triggers(days);
  const deck = [...t.worth, ...t.noClear];
  const [i, setI] = useState(0);
  const waiting = deck.length === 0;
  const head = (
    <>
      <header className="head-text"><h1 className="t-title">Patterns</h1></header>
      <div className="subtabs" role="tablist" aria-label="Patterns">
        {([["triggers", "Possible triggers"], ["journey", "Your journey"], ["report", "Weekly report"]] as const).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); if (k !== "triggers") info(label); }}>
            {tab === k && <motion.span layoutId="subtab" className="pill" transition={tween(reduce)} />}{label}
          </button>
        ))}
      </div>
    </>
  );
  if (tab !== "triggers") {
    return <div className="page">{head}<div className="card"><p className="t-meta">This screen is not part of the prototype. Possible triggers is the screen under review.</p><Button variant="tonal" className="full" style={{ marginTop: 12 }} onClick={() => setTab("triggers")}>Back to Possible triggers</Button></div></div>;
  }
  const caption = <p className="t-cap">{`${t.examined} groups examined; differences can appear by chance.`} {range(t.from, t.to) ?? "No finished days yet"}.</p>;
  const summary = !waiting && (
    <div style={{ display: "flex", gap: 12 }}>
      <button type="button" className="stat" onClick={() => setI(0)}><span className="t-big">{t.worth.length}</span><span className="t-meta">{BALLOON.worth}</span></button>
      <a className="stat" href="#ned" onClick={(e) => { e.preventDefault(); document.getElementById("ned")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }}>
        <span className="t-big" style={{ color: "var(--ink)" }}>{t.notEnough.length}</span><span className="t-meta" style={{ fontWeight: 400 }}>Not enough data yet</span></a>
    </div>
  );
  const list = !waiting && (
    <section className="stack" aria-labelledby="ww">
      <h2 className="t-label" id="ww">{BALLOON.worth}</h2>
      <div className="group">
        {deck.map((it, k) => (
          <button key={it.id} type="button" className={cx("rowi", k === i && "sel")} aria-current={k === i || undefined} onClick={() => setI(k)}>
            <ItemIcon id={it.id} />
            <span className="grow"><span className="t-strong">{it.label}</span><span className="t-cap tab">{it.mean_with?.toFixed(1)} with it on {it.with_days} days, {it.mean_without?.toFixed(1)} without on {it.without_days}</span></span>
            <MiniPair a={it.mean_with} b={it.mean_without} />
            <span className="t-strong tab" style={{ width: 44, textAlign: "right" }}>{signed(it.difference)}</span>
          </button>
        ))}
      </div>
    </section>
  );
  const rest = (
    <>
      <section className="stack" aria-labelledby="ned" id="ned" style={{ scrollMarginTop: 16 }}>
        <h2 className="t-label" id="ned-t">Not enough data yet</h2>
        <details className="fold">
          <summary><span>{t.notEnough.length} {t.notEnough.length === 1 ? "item waits" : "items wait"} for more days</span><ChevronDown size={20} aria-hidden /></summary>
          <div>{t.notEnough.map((it) => (
            <div key={it.id} className="rowi" style={{ alignItems: "flex-start" }}><span className="grow"><span className="t-strong">{it.label}</span><span className="t-cap">{needText(it)}</span></span></div>
          ))}</div>
        </details>
      </section>
      <p className="t-cap">{FOLLOWED_ONLY_NOTE} <button type="button" className="link" onClick={() => info("Change habits in You")}>Change habits in You</button></p>
      <p className="t-cap" style={{ color: "var(--ink)" }}>{TRIGGERS_FOOTER}</p>
    </>
  );
  const body = waiting ? <Waiting confirmed={t.confirmed} needed={t.needed} /> : <Deck items={deck} i={i} setI={setI} info={info} />;

  if (desk) {
    return (
      <div className="page" style={{ maxWidth: 1040 }}>
        {head}{caption}
        {waiting ? <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 24, alignItems: "start" }}>{body}<div className="stack">{rest}</div></div> : (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 0.9fr) minmax(0, 1.1fr)", gap: 24, alignItems: "start" }}>
            <div className="stack" style={{ gap: 24 }}>{summary}{list}{rest}</div>
            <div style={{ position: "sticky", top: 0 }}>{body}</div>
          </div>
        )}
      </div>
    );
  }
  return <div className="page">{head}{caption}{summary}{body}{list}{rest}</div>;
}

function ItemIcon({ id }: { id: string }) {
  const icon = id === "ate_quickly" ? <Timer size={18} /> : id === "talked_while_eating" ? <MessageCircle size={18} /> : <Footprints size={18} />;
  return <span className="icon-dot" aria-hidden>{icon}</span>;
}

function HalvesChip({ state }: { state: HalvesState }) {
  const Icon = state === "same" ? Check : state === "differ" ? ArrowLeftRight : state === "unavailable" ? Info : Minus;
  return <span className="t-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: state === "same" ? "var(--ink)" : undefined }}><Icon size={16} aria-hidden style={{ color: state === "same" ? "var(--brand-text)" : undefined }} />{HALVES_SHORT[state]}</span>;
}

/** One card at a time: arrows, position, swipe and keyboard arrows. Every number is printed. */
function Deck({ items, i, setI, info }: { items: Item[]; i: number; setI: (n: number) => void; info: (w: string) => void }) {
  const { reduce, hideCharts } = useProto();
  const [dir, setDir] = useState(1);
  const it = items[i];
  if (!it) return null;
  const go = (n: number) => { if (n < 0 || n >= items.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const section = it.section === "worth_watching" ? BALLOON.worth : BALLOON.noClear;
  const halves = halvesState(it.first_half, it.second_half);
  return (
    <section className="stack" aria-roledescription="carousel" aria-label="Compared items"
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}>
      <div className="deck">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.article key={it.id} className="card bcard" aria-label={balloonPosition(i + 1, items.length, it.label)} tabIndex={0}
            custom={dir}
            initial={reduce ? false : { opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: dir * -40 }} transition={tween(reduce)}
            drag={hideCharts ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} dragSnapToOrigin
            onDragEnd={(_, info2) => { if (info2.offset.x < -70) go(i + 1); else if (info2.offset.x > 70) go(i - 1); }}>
            <div className="row-between" style={{ alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}><ItemIcon id={it.id} /><h3 className="t-strong" style={{ fontSize: 17, margin: 0 }}>{it.label}</h3></span>
              <span className={cx("tag", it.section === "worth_watching" ? "tag-worth" : "tag-quiet")}>{section}</span>
            </div>
            {hideCharts ? (
              <div className="stack-s">
                <p className="t-cap">{BALLOON.hidden}</p>
                <p className="tab">{BALLOON.with}: {it.mean_with?.toFixed(1)} on {it.with_days} days</p>
                <p className="tab">{BALLOON.without}: {it.mean_without?.toFixed(1)} on {it.without_days} days</p>
              </div>
            ) : (
              <div role="img" aria-label={`Average Bloat Score ${it.mean_with?.toFixed(1)} on ${it.with_days} days with it, ${it.mean_without?.toFixed(1)} on ${it.without_days} days without. Difference ${signed(it.difference)}.`}
                className="pair" style={{ minHeight: 136 + 8 + 26 + 24 }}>
                <Balloon value={it.mean_with} label={BALLOON.with} days={it.with_days} />
                <Balloon value={it.mean_without} label={BALLOON.without} days={it.without_days} flip />
              </div>
            )}
            <hr className="divider" />
            <div className="row-between" style={{ alignItems: "center", flexWrap: "wrap" }}>
              <span><span className="t-big" style={{ fontSize: 26 }}>{signed(it.difference)}</span> <span className="t-meta">{BALLOON.withIt}</span></span>
              <HalvesChip state={halves} />
            </div>
            {hideCharts && <p className="t-cap">{HALVES_SENTENCE[halves]} First half {signed(it.first_half)}, second half {signed(it.second_half)}.</p>}
            {it.experiment && <button type="button" className="link" style={{ alignSelf: "flex-start", textAlign: "left" }} onClick={() => info("Experiments")}>Try an experiment: {it.experiment.name}</button>}
            <p className="t-cap">{COMPARISON_LINE}</p>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="deck-nav">
        <Button variant="icon" aria-label={BALLOON.previous} disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={22} aria-hidden /></Button>
        <div className="stack-s" style={{ alignItems: "center" }}>
          <div className="dots" aria-hidden>{items.map((x, k) => <span key={x.id} className={k === i ? "on" : undefined} />)}</div>
          <span className="t-cap tab" aria-live="polite">{i + 1} of {items.length}</span>
        </div>
        <Button variant="icon" aria-label={BALLOON.next} disabled={i === items.length - 1} onClick={() => go(i + 1)}><ChevronRight size={22} aria-hidden /></Button>
      </div>
    </section>
  );
}

/** Before anything is compared: the app's waiting balloon and wording, unchanged in meaning. */
function Waiting({ confirmed, needed }: { confirmed: number; needed: number }) {
  const share = Math.min(1, confirmed / needed);
  return (
    <section className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", padding: 24 }}>
      <div role="img" aria-label={`${confirmed} of ${needed} confirmed days`} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div className="waitball"><span style={{ height: `${share * 100}%` }} /></div>
        <span className="knot" style={{ borderTopColor: "var(--brand)" }} aria-hidden />
        <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden><path d="M12 0 C 5 9, 19 18, 12 30" fill="none" stroke="var(--control)" strokeWidth={1.25} /></svg>
      </div>
      <h2 className="t-section">Your patterns are on their way</h2>
      <p><span className="t-big">{confirmed}</span> <span className="t-meta">of {needed} confirmed days</span></p>
      <p className="t-meta" style={{ maxWidth: "34ch" }}>{waitingText(confirmed, needed)}</p>
    </section>
  );
}
