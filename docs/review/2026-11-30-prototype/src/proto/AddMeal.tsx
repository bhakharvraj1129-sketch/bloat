import { useEffect, useRef, useState } from "react";
import { CircleAlert, Clock } from "lucide-react";
import { question } from "../registry-lite";
import { NOW_LABEL, toMinutes, type Entry } from "../data";
import { Sheet } from "./Sheet";
import { Button, Chips } from "./ui";

export type SaveMode = "saves" | "lost-saved" | "lost-unsaved" | "fails";
type State = "idle" | "saving" | "unknown" | "checking" | "error";

const RECENT = ["Poha with peanuts", "Rajma chawal", "Masala chai and biscuits", "Curd rice"];
const TIMES = ["8:10 am", "11:30 am", "1:10 pm", "2:35 pm", "4:30 pm", "8:05 pm"];
const SERVER_MS = 1200; // pretend network: the answer takes this long, with or without reduce motion

/**
 * Add meal. Every question and option comes from the app's question file (ML-01, ML-02, ML-04, ML-05, ML-06).
 * The first save attempt behaves as "Next save" says in the review bar; a retry then succeeds. A meal only
 * counts as saved when the pretend server says so: the button's press response is not a save.
 */
export function AddMeal({ open, onClose, onSaved, mode }: { open: boolean; onClose: () => void; onSaved: (e: Entry) => void; mode: SaveMode }) {
  const [text, setText] = useState("");
  const [time, setTime] = useState(NOW_LABEL);
  const [mode2, setMode2] = useState<"now" | "choose">("now");
  const [when, setWhen] = useState<"today" | "yesterday">("today");
  const [count, setCount] = useState("");
  const [unit, setUnit] = useState("pieces");
  const [portion, setPortion] = useState<string | null>(null);
  const [pace, setPace] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const attempts = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A fresh form each time: the parent remounts this component when the sheet opens.
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const ml01 = question("ML-01"), ml02 = question("ML-02"), ml04 = question("ML-04"), ml05 = question("ML-05", ["skip"]), ml06 = question("ML-06", ["skip"]);
  const dirty = !!text.trim() || portion !== null || pace !== null || origin !== null || mode2 !== "now" || !!count;
  const busy = state === "saving" || state === "checking";
  const finish = () => { onSaved({ kind: "meal", time, text: text.trim() }); };

  const save = () => {
    if (!text.trim() || busy) return;
    attempts.current += 1;
    setState("saving"); setMessage(null);
    const first = attempts.current === 1;
    timer.current = setTimeout(() => {
      if (!first || mode === "saves") { finish(); return; }
      if (mode === "fails") { setState("error"); setMessage("Nothing was saved. Try again."); return; }
      setState("unknown");
    }, SERVER_MS);
  };

  const checkStatus = () => {
    setState("checking");
    timer.current = setTimeout(() => {
      if (mode === "lost-saved") { finish(); return; }
      setState("error"); setMessage("Nothing was saved. Try again.");
    }, 800);
  };

  const footer = (
    <>
      <div role="status" aria-live="polite" className="stack-s">
        {state === "saving" && <p className="status"><span>Saving…</span></p>}
        {state === "checking" && <p className="status"><span>Checking…</span></p>}
        {state === "unknown" && (
          <>
            <p className="status warn"><CircleAlert size={18} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />Connection lost. We can&apos;t tell yet whether this was saved.</p>
            <Button variant="tonal" className="full" onClick={checkStatus}>Check save status</Button>
          </>
        )}
        {state === "error" && message && <p className="status warn"><CircleAlert size={18} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />{message}</p>}
      </div>
      {state !== "unknown" && (
        <Button className="full lg" onClick={save} disabled={!text.trim() || busy} busy={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save"}
        </Button>
      )}
      {!text.trim() && state === "idle" && <p className="t-cap" style={{ textAlign: "center" }}>Type what you had to save.</p>}
    </>
  );

  return (
    <Sheet open={open} onClose={onClose} title="Add meal" dirty={dirty} locked={busy} footer={footer}>
      <div className="field">
        <span className="field-label" id="ml02">{ml02.prompt}</span>
        <Chips label={ml02.prompt} value={mode2} onChange={(v) => { setMode2((v as "now" | "choose" | null) ?? "now"); if (v !== "choose") { setWhen("today"); setTime(NOW_LABEL); } }} disabled={busy}
          options={[{ value: "now", label: `Now, ${NOW_LABEL}` }, { value: "choose", label: "Choose time" }]} />
        {mode2 === "choose" && (
          <div className="chips" role="group" aria-label="Time">
            <Chips label="Day" value={when} onChange={(v) => setWhen((v as "today" | "yesterday" | null) ?? "today")} disabled={busy}
              options={[{ value: "today", label: "Today" }, { value: "yesterday", label: "Yesterday" }]} />
            <label className="chip chip-quiet" style={{ cursor: busy ? "not-allowed" : "pointer" }}>
              <Clock size={16} aria-hidden />
              <select value={time} disabled={busy} onChange={(e) => setTime(e.target.value)} aria-label="Time"
                style={{ border: 0, background: "none", font: "inherit", fontWeight: 600, color: "var(--ink)", cursor: "inherit", paddingRight: 2 }}>
                {[...new Set([...TIMES, NOW_LABEL])].sort((a, b) => toMinutes(a) - toMinutes(b)).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          </div>
        )}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="ml01">{ml01.prompt}</label>
        <textarea id="ml01" data-autofocus className="input" rows={2} maxLength={300} value={text} disabled={busy}
          onChange={(e) => setText(e.target.value)} placeholder="For example: chicken burrito with beans" />
        <div className="row-between"><span className="t-cap">Recent</span><span className="t-cap tab">{text.length}/300</span></div>
        <div className="chips">
          {RECENT.map((r) => <button key={r} type="button" className="chip chip-quiet" disabled={busy} onClick={() => setText(r)}>{r}</button>)}
        </div>
      </div>

      <div className="field"><span className="field-label">{ml04.prompt} <span className="t-cap">(optional)</span></span><Chips label={ml04.prompt} value={portion} onChange={setPortion} options={ml04.options} disabled={busy} />
        <div style={{ display: "flex", gap: 8 }}>
          <label style={{ flex: 1 }}><span className="sr-only">Amount (optional)</span><input className="input" inputMode="decimal" placeholder="Amount (optional)" value={count} disabled={busy} onChange={(e) => setCount(e.target.value.replace(/[^0-9.]/g, ""))} /></label>
          <label style={{ flex: 1 }}><span className="sr-only">Unit</span><select className="input" value={unit} disabled={busy} onChange={(e) => setUnit(e.target.value)}>{ml04.units.map((u) => <option key={u} value={u}>{u.replace(/_/g, " ")}</option>)}</select></label>
        </div>
      </div>
      <div className="field"><span className="field-label">{ml05.prompt} <span className="t-cap">(optional)</span></span><Chips label={ml05.prompt} value={pace} onChange={setPace} options={ml05.options} disabled={busy} /></div>
      <div className="field"><span className="field-label">{ml06.prompt} <span className="t-cap">(optional)</span></span><Chips label={ml06.prompt} value={origin} onChange={setOrigin} options={ml06.options} disabled={busy} /></div>
    </Sheet>
  );
}
