import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Scenario } from "../../../2026-11-30-prototype/src/data";
import type { SaveMode } from "../sample/AddMeal";
import { SampleApp, type SampleApi, type Screen } from "../sample/App";
import { NOTES } from "./notes";

type Opt<T extends string> = { value: T; label: string };
function Choice<T extends string>({ label, value, onChange, options, id }: { label: string; value: T; onChange: (v: T) => void; options: Opt<T>[]; id: string }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o.value} className={value === o.value ? "on" : undefined}>
            <input type="radio" name={id} checked={value === o.value} onChange={() => onChange(o.value)} />{o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function useDeviceReduce() {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => { const q = window.matchMedia("(prefers-reduced-motion: reduce)"); const on = () => setR(q.matches); q.addEventListener("change", on); return () => q.removeEventListener("change", on); }, []);
  return r;
}

const W = 390, H = 844;

export function Review() {
  const [scenario, setScenario] = useState<Scenario>("full");
  const [saveMode, setSaveMode] = useState<SaveMode>("saves");
  const [hideCharts, setHideCharts] = useState(false);
  const [reduceSetting, setReduceSetting] = useState(false);
  const deviceReduce = useDeviceReduce();
  const reduce = reduceSetting || deviceReduce;
  const [screen, setScreen] = useState<Screen | "meal">("today");
  const [refIdx, setRefIdx] = useState(0);
  const [run, setRun] = useState(0);
  const api = useRef<SampleApi | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(W);

  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setAvail(el.clientWidth)); ro.observe(el); setAvail(el.clientWidth); return () => ro.disconnect(); }, []);
  useEffect(() => {
    (window as unknown as { __sample: unknown }).__sample = {
      api: () => api.current,
      set: (s: { scenario?: Scenario; saveMode?: SaveMode; hideCharts?: boolean; reduce?: boolean }) => {
        if (s.scenario) { setScenario(s.scenario); setRun((n) => n + 1); }
        if (s.saveMode) setSaveMode(s.saveMode);
        if (s.hideCharts !== undefined) setHideCharts(s.hideCharts);
        if (s.reduce !== undefined) setReduceSetting(s.reduce);
      },
    };
  }, []);
  const onScreen = useCallback((k: Screen | "meal") => { setScreen(k); setRefIdx(0); }, []);
  const note = NOTES[screen];
  const ref = note.refs[Math.min(refIdx, note.refs.length - 1)] ?? note.refs[0];
  const scale = Math.min(1, avail / W);

  return (
    <>
      <div className="toolbar" role="group" aria-label="Sample settings">
        <Choice id="data" label="Made-up data" value={scenario} onChange={(v) => { setScenario(v); setRun((n) => n + 1); }} options={[{ value: "full", label: "Full diary" }, { value: "twoWeeks", label: "Two weeks in" }, { value: "new", label: "New account" }]} />
        <Choice id="save" label="First save attempt" value={saveMode} onChange={setSaveMode} options={[{ value: "saves", label: "Saves" }, { value: "lost-saved", label: "Connection lost, was saved" }, { value: "lost-unsaved", label: "Connection lost, not saved" }, { value: "fails", label: "Fails" }]} />
        <fieldset className="choice"><legend>Settings in You</legend><div className="choice-row">
          <label className={hideCharts ? "on" : undefined}><input type="checkbox" checked={hideCharts} onChange={(e) => setHideCharts(e.target.checked)} />Hide charts</label>
          <label className={reduce ? "on" : undefined}><input type="checkbox" checked={reduce} disabled={deviceReduce} onChange={(e) => setReduceSetting(e.target.checked)} />Reduce motion{deviceReduce ? " (your device)" : ""}</label>
        </div></fieldset>
        <button type="button" className="reset" onClick={() => setRun((n) => n + 1)}>Start again</button>
      </div>

      <div className="stage">
        <section className="col live-col" aria-label="The sample (interactive)">
          <p className="col-label">Proposed, interactive, no phone frame</p>
          <div ref={box} className="fit">
            <div className="screen-box" style={{ width: W * scale, height: H * scale }}>
              <div className="screen" style={{ width: W, height: H, transform: `scale(${scale})` }}>
                <SampleApp key={`${scenario}-${run}`} settings={{ scenario, saveMode, hideCharts, reduce }} onScreen={onScreen} apiRef={api} />
              </div>
            </div>
          </div>
          <p className="hint">Try: the Meal row, Save, a swipe on the sheet&apos;s top after typing, Patterns, the balloon arrows or a swipe on the card.</p>
        </section>

        <section className="col ref-col" aria-label="Reference for this screen">
          <p className="col-label">Reference, at the same size</p>
          {note.refs.length > 1 && (
            <div className="ref-tabs" role="tablist" aria-label="References">
              {note.refs.map((r, k) => <button key={r.src} type="button" role="tab" aria-selected={k === refIdx} onClick={() => setRefIdx(k)}>{r.label}</button>)}
            </div>
          )}
          {ref && <div className="fit"><img className="ref-img" src={ref.src} alt={`Reference: ${ref.label}`} style={{ width: W * scale, height: H * scale }} /></div>}
          {ref && <p className="hint">{ref.source}. Shown for this private review only.</p>}
        </section>

        <aside className="col notes" aria-live="polite">
          <p className="eyebrow">On screen now</p>
          <h2>{note.title}</h2>
          <h3>Taken from the reference</h3>
          <ul>{note.taken.map((t) => <li key={t}>{t}</li>)}</ul>
          <h3>Different on purpose, for Bloat</h3>
          <ul>{note.different.map((t) => <li key={t}>{t}</li>)}</ul>
        </aside>
      </div>
    </>
  );
}
