import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Scenario } from "../data";
import type { SaveMode } from "../proto/AddMeal";
import { ProtoApp, type ProtoApi, type Screen } from "../proto/App";
import { ABOUT, type Ref } from "./about";

type Opt<T extends string> = { value: T; label: string };

function Choice<T extends string>({ label, value, onChange, options, id }: { label: string; value: T; onChange: (v: T) => void; options: Opt<T>[]; id: string }) {
  return (
    <fieldset className="choice" id={id}>
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o.value} className={value === o.value ? "on" : undefined}>
            <input type="radio" name={id} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function useDeviceReduce() {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return r;
}

const PHONE = { w: 390, h: 800 };
const DESK = { w: 1240, h: 800 };

export function Shell() {
  const [scenario, setScenario] = useState<Scenario>("full");
  const [device, setDevice] = useState<"phone" | "desk">("phone");
  const [saveMode, setSaveMode] = useState<SaveMode>("saves");
  const [hideCharts, setHideCharts] = useState(false);
  const [reduceSetting, setReduceSetting] = useState(false);
  const deviceReduce = useDeviceReduce();
  const reduce = reduceSetting || deviceReduce;
  const [about, setAbout] = useState<Screen | "meal">("today");
  const [run, setRun] = useState(0);
  const [zoom, setZoom] = useState<Ref | null>(null);
  const api = useRef<ProtoApi | null>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(PHONE.w);

  useLayoutEffect(() => {
    const el = holder.current; if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el); setAvail(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    (window as unknown as { __proto: unknown }).__proto = {
      api: () => api.current,
      set: (s: { scenario?: Scenario; device?: "phone" | "desk"; saveMode?: SaveMode; hideCharts?: boolean; reduce?: boolean }) => {
        if (s.scenario) setScenario(s.scenario);
        if (s.device) setDevice(s.device);
        if (s.saveMode) setSaveMode(s.saveMode);
        if (s.hideCharts !== undefined) setHideCharts(s.hideCharts);
        if (s.reduce !== undefined) setReduceSetting(s.reduce);
      },
    };
  }, []);

  const onAbout = useCallback((k: Screen | "meal") => setAbout(k), []);
  const size = device === "phone" ? PHONE : DESK;
  const scale = Math.min(1, avail / size.w);
  const a = ABOUT[about];

  return (
    <>
      <div className="toolbar" role="group" aria-label="Prototype settings">
        <Choice id="dev" label="Screen" value={device} onChange={setDevice} options={[{ value: "phone", label: "Phone" }, { value: "desk", label: "Computer" }]} />
        <Choice id="data" label="Made-up data" value={scenario} onChange={(v) => { setScenario(v); setRun((n) => n + 1); }} options={[{ value: "full", label: "Full diary" }, { value: "twoWeeks", label: "Two weeks in" }, { value: "new", label: "New account" }]} />
        <Choice id="save" label="First save attempt" value={saveMode} onChange={setSaveMode} options={[{ value: "saves", label: "Saves" }, { value: "lost-saved", label: "Connection lost, was saved" }, { value: "lost-unsaved", label: "Connection lost, not saved" }, { value: "fails", label: "Fails" }]} />
        <fieldset className="choice">
          <legend>Settings in You</legend>
          <div className="choice-row">
            <label className={hideCharts ? "on" : undefined}><input type="checkbox" checked={hideCharts} onChange={(e) => setHideCharts(e.target.checked)} />Hide charts</label>
            <label className={reduce ? "on" : undefined}><input type="checkbox" checked={reduce} disabled={deviceReduce} onChange={(e) => setReduceSetting(e.target.checked)} />Reduce motion{deviceReduce ? " (your device)" : ""}</label>
          </div>
        </fieldset>
        <button type="button" className="reset" onClick={() => setRun((n) => n + 1)}>Start again</button>
      </div>

      <div className={`stage ${device}`}>
        <div className="frame-col" ref={holder}>
          <div className="frame-box" style={{ width: size.w * scale, height: size.h * scale }}>
            <div className={`frame ${device}`} style={{ width: size.w, height: size.h, transform: `scale(${scale})` }}>
              <ProtoApp key={`${scenario}-${run}`} settings={{ scenario, desk: device === "desk", saveMode, hideCharts, reduce }} onAbout={onAbout} apiRef={api} />
            </div>
          </div>
          <p className="hint">{device === "phone" ? "Try: Meal in Today so far, swipe the sheet down, the arrows under the balloons, a day in the week strip." : "Shown at " + Math.round(scale * 100) + "% to fit. Choose Phone for full size."}</p>
        </div>

        <aside className="about" aria-live="polite" aria-label={`About this screen: ${a.title}`}>
          <p className="eyebrow">On screen now</p>
          <h2>{a.title}</h2>
          <h3>References it adapts</h3>
          <div className="refs">
            {a.refs.map((r) => (
              <button key={r.src} type="button" className="ref" onClick={() => setZoom(r)}>
                {r.video ? <video src={r.src} muted loop playsInline autoPlay={!reduce} aria-label={r.label} /> : <img src={r.src} alt={r.label} loading="lazy" />}
                <span className="ref-label">{r.label}</span>
                <span className="ref-src">{r.source}</span>
              </button>
            ))}
          </div>
          <h3>Principles adapted</h3>
          <ul>{a.adapted.map((t) => <li key={t}>{t}</li>)}</ul>
          <h3>What changed from the current screen</h3>
          <button type="button" className="current" onClick={() => setZoom({ src: a.current, label: a.currentLabel, source: "Bloat Buddy candidate, branch patterns-charts" })}>
            <img src={a.current} alt={a.currentLabel} loading="lazy" /><span>{a.currentLabel}</span>
          </button>
          <ul>{a.changed.map((t) => <li key={t}>{t}</li>)}</ul>
        </aside>
      </div>

      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={zoom.label} onClick={() => setZoom(null)} onKeyDown={(e) => { if (e.key === "Escape") setZoom(null); }}>
          <figure onClick={(e) => e.stopPropagation()}>
            {zoom.video ? <video src={zoom.src} controls autoPlay={!reduce} loop muted playsInline /> : <img src={zoom.src} alt={zoom.label} />}
            <figcaption>{zoom.label}<br /><span>{zoom.source}</span></figcaption>
            <button type="button" autoFocus onClick={() => setZoom(null)}>Close</button>
          </figure>
        </div>
      )}
    </>
  );
}
