import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, CircleAlert, Clock, X } from "lucide-react";
import { cn } from "cn";
import { question } from "../../../2026-11-30-prototype/src/registry-lite";
import { NOW_LABEL, toMinutes, type Entry } from "../../../2026-11-30-prototype/src/data";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "../ui/drawer";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { Button } from "../ui/button";

export type SaveMode = "saves" | "lost-saved" | "lost-unsaved" | "fails";
type State = "idle" | "saving" | "unknown" | "checking" | "error";

const RECENT = ["Poha with peanuts", "Rajma chawal", "Masala chai and biscuits", "Curd rice"];
const TIMES = ["8:10 am", "11:30 am", "1:10 pm", "4:30 pm", "8:05 pm"];
const SERVER_MS = 1200; // the pretend server's answer time (not motion: it stays with reduce motion on)

/** Answer tiles in the stoic. composition, built on shadcn Toggle Group (Radix). Tapping the chosen one clears it. */
function Choice({ id, value, onChange, options, disabled, cols = 2 }: { id: string; value: string; onChange: (v: string) => void; options: Array<{ value: string; label: string }>; disabled: boolean; cols?: number }) {
  return (
    <ToggleGroup type="single" value={value} onValueChange={onChange} disabled={disabled} aria-labelledby={id} spacing={2}
      className={cn("grid w-full gap-2", cols === 2 ? "grid-cols-2" : "grid-cols-3")}>
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value}
          className="press h-[48px] w-full justify-center gap-1.5 rounded-[14px] border border-edge bg-card px-3 text-[15px] font-semibold text-ink shadow-[0_1px_1px_rgb(16_24_40/0.03)] hover:bg-fill data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-white">
          {value === o.value && <Check className="size-4" strokeWidth={3} aria-hidden />}{o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

const pill = "press relative inline-flex h-[38px] items-center gap-1.5 rounded-full bg-fill pl-3.5 pr-8 text-[15px] font-semibold text-ink";

/**
 * Add meal. Questions and options come from the app's question file (ML-01, ML-02, ML-04, ML-05, ML-06).
 * The sheet is the shadcn Drawer (Vaul), as the app's sheets are. With unsaved input Vaul's swipe-to-close is
 * off, and any attempt to close (swipe on the handle, X, Escape, a tap outside) asks first. While saving it cannot close.
 * The sheet itself is the scrolling element (header and Save pinned with sticky): Vaul only starts a swipe when the first
 * scrollable element above the finger is at its top, and otherwise checks every ancestor, including a scrolled page.
 */
export function AddMeal({ open, onClose, onSaved, mode, container }: { open: boolean; onClose: () => void; onSaved: (e: Entry) => void; mode: SaveMode; container: HTMLElement | null }) {
  const [text, setText] = useState("");
  const [day, setDay] = useState("Today");
  const [time, setTime] = useState(NOW_LABEL);
  const [portion, setPortion] = useState("");
  const [pace, setPace] = useState("");
  const [origin, setOrigin] = useState("");
  const [count, setCount] = useState("");
  const [unit, setUnit] = useState("pieces");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const attempts = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragY = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const ml01 = question("ML-01"), ml02 = question("ML-02"), ml04 = question("ML-04"), ml05 = question("ML-05", ["skip"]), ml06 = question("ML-06", ["skip"]);
  const dirty = !!text.trim() || !!portion || !!pace || !!origin || !!count || day !== "Today" || time !== NOW_LABEL;
  const busy = state === "saving" || state === "checking";
  const request = () => { if (busy) return; if (dirty) setConfirming(true); else onClose(); };
  const finish = () => onSaved({ kind: "meal", time, text: text.trim() });

  const save = () => {
    if (!text.trim() || busy) return;
    attempts.current += 1;
    const first = attempts.current === 1;
    setState("saving"); setMessage(null);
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

  return (
    <Drawer open={open} onOpenChange={(o) => { if (!o) onClose(); }} dismissible={!dirty && !busy} container={container} repositionInputs={false} autoFocus>
      <DrawerContent
        onEscapeKeyDown={(e) => { if (dirty || busy) { e.preventDefault(); request(); } }}
        onPointerDownOutside={(e) => { if (dirty || busy) { e.preventDefault(); request(); } }}
        className="sample max-h-[92%] overflow-y-auto overscroll-contain rounded-t-[26px] border-0 bg-card text-ink data-[vaul-drawer-direction=bottom]:max-h-[92%]">
        <div
          onPointerDown={(e) => { dragY.current = e.clientY; if (dirty && !busy && !(e.target as HTMLElement).closest("button")) e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (dragY.current !== null && dirty && !busy && e.clientY - dragY.current > 36) { dragY.current = null; setConfirming(true); } }}
          onPointerUp={(e) => { dragY.current = null; if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
          className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-card px-5 pb-1 pt-3" style={{ touchAction: "none" }}>
          <DrawerTitle className="text-[21px] font-[700] tracking-[-0.025em] text-ink">Add meal</DrawerTitle>
          <button type="button" aria-label="Close" onClick={request} disabled={busy} className="press inline-flex size-9 items-center justify-center rounded-full bg-fill text-ink disabled:opacity-40"><X className="size-[18px]" strokeWidth={2.4} aria-hidden /></button>
        </div>
        <DrawerDescription className="sr-only">Add a meal to today. Only what you had is needed.</DrawerDescription>

        {confirming ? (
          <div role="alert" className="mx-5 my-4 flex flex-col gap-3 rounded-[18px] bg-fill p-4">
            <p className="text-[17px] font-semibold">Close without saving?</p>
            <p className="text-[14.5px] text-ink-2">What you entered here hasn&apos;t been saved yet.</p>
            <Button variant="outline" autoFocus onClick={() => setConfirming(false)} className="press h-[48px] rounded-[14px] border-edge bg-card text-[16px] font-semibold active:translate-y-0">Keep editing</Button>
            <Button onClick={() => { setConfirming(false); onClose(); }} className="press h-[48px] rounded-[14px] bg-alert text-[16px] font-semibold text-white hover:bg-alert/90 active:translate-y-0">Close without saving</Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-6 px-5 pb-5 pt-2">
              <div className="flex flex-col gap-2.5">
                <span id="ml02" className="text-[14px] font-semibold text-ink-2">{ml02.prompt}</span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="ml02">
                  <label className={pill}>
                    <span className="sr-only">Day</span>
                    <select value={day} onChange={(e) => setDay(e.target.value)} disabled={busy} className="absolute inset-0 cursor-pointer opacity-0"><option>Today</option><option>Yesterday</option></select>
                    {day}<ChevronDown className="pointer-events-none absolute right-3 size-4 text-ink-2" aria-hidden />
                  </label>
                  <label className={pill}>
                    <span className="sr-only">Time</span>
                    <Clock className="size-4 text-ink-2" aria-hidden />
                    <select value={time} onChange={(e) => setTime(e.target.value)} disabled={busy} className="absolute inset-0 cursor-pointer opacity-0">
                      {[...new Set([...TIMES, NOW_LABEL])].sort((a, b) => toMinutes(a) - toMinutes(b)).map((t) => <option key={t} value={t}>{t}{t === NOW_LABEL ? " (now)" : ""}</option>)}
                    </select>
                    <span>{time}{time === NOW_LABEL && <span className="font-medium text-ink-2">, now</span>}</span><ChevronDown className="pointer-events-none absolute right-3 size-4 text-ink-2" aria-hidden />
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <label htmlFor="ml01" className="text-[14px] font-semibold text-ink-2">{ml01.prompt}</label>
                <textarea id="ml01" rows={2} maxLength={300} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} placeholder="For example: chicken burrito with beans"
                  className="w-full resize-none rounded-[16px] border-0 bg-fill px-4 py-3.5 text-[17px] leading-6 text-ink outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-ink disabled:opacity-60" />
                <div className="flex items-center justify-between text-[12.5px] text-ink-2"><span>Recent</span><span className="tnum">{text.length}/300</span></div>
                <div className="flex flex-wrap gap-2">
                  {RECENT.map((r) => (
                    <button key={r} type="button" disabled={busy} onClick={() => setText(r)} aria-pressed={text === r}
                      className={cn("press h-[38px] rounded-[12px] border px-3 text-[14.5px] font-semibold", text === r ? "border-ink bg-ink text-white" : "border-edge bg-card text-ink hover:bg-fill")}>{r}</button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span id="ml04" className="text-[14px] font-semibold text-ink-2">{ml04.prompt} <span className="font-normal">(optional)</span></span>
                <Choice id="ml04" value={portion} onChange={setPortion} options={ml04.options} disabled={busy} />
                <div className="flex gap-2">
                  <label className="flex-1"><span className="sr-only">Amount (optional)</span><input inputMode="decimal" placeholder="Amount (optional)" value={count} disabled={busy} onChange={(e) => setCount(e.target.value.replace(/[^0-9.]/g, ""))} className="h-[48px] w-full rounded-[14px] border-0 bg-fill px-4 text-[15px] outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-ink" /></label>
                  <label className="relative flex-1"><span className="sr-only">Unit</span><select value={unit} disabled={busy} onChange={(e) => setUnit(e.target.value)} className="h-[48px] w-full appearance-none rounded-[14px] border-0 bg-fill px-4 text-[15px] font-medium outline-none focus:ring-2 focus:ring-ink">{ml04.units.map((u) => <option key={u} value={u}>{u.replace(/_/g, " ")}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-2" aria-hidden /></label>
                </div>
              </div>
              <div className="flex flex-col gap-2.5"><span id="ml05" className="text-[14px] font-semibold text-ink-2">{ml05.prompt} <span className="font-normal">(optional)</span></span><Choice id="ml05" value={pace} onChange={setPace} options={ml05.options} disabled={busy} /></div>
              <div className="flex flex-col gap-2.5"><span id="ml06" className="text-[14px] font-semibold text-ink-2">{ml06.prompt} <span className="font-normal">(optional)</span></span><Choice id="ml06" value={origin} onChange={setOrigin} options={ml06.options} disabled={busy} /></div>
            </div>

            <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-t border-hair bg-card px-5 pb-5 pt-3">
              <div role="status" aria-live="polite" className="flex flex-col gap-2">
                {state === "saving" && <p className="text-[14px] text-ink-2">Saving…</p>}
                {state === "checking" && <p className="text-[14px] text-ink-2">Checking…</p>}
                {state === "unknown" && (
                  <div className="flex flex-col gap-2.5 rounded-[14px] bg-fill p-3.5">
                    <p className="flex gap-2 text-[14.5px] leading-5 text-ink"><CircleAlert className="mt-0.5 size-[18px] shrink-0" aria-hidden />Connection lost. We can&apos;t tell yet whether this was saved.</p>
                    <Button variant="outline" onClick={checkStatus} className="press h-[44px] rounded-[12px] border-edge bg-card text-[15px] font-semibold active:translate-y-0">Check save status</Button>
                  </div>
                )}
                {state === "error" && message && <p className="flex gap-2 text-[14.5px] leading-5 text-ink"><CircleAlert className="mt-0.5 size-[18px] shrink-0" aria-hidden />{message}</p>}
              </div>
              {state !== "unknown" && (
                <Button onClick={save} disabled={!text.trim() || busy} aria-busy={state === "saving" || undefined}
                  className="press h-[54px] w-full rounded-[16px] bg-ink text-[17px] font-semibold text-white hover:bg-ink/90 active:translate-y-0 disabled:opacity-35">
                  {state === "saving" && <span className="spin size-4 rounded-full border-2 border-white/50 border-t-transparent" aria-hidden />}
                  {state === "saving" ? "Saving…" : "Save"}
                </Button>
              )}
              {!text.trim() && state === "idle" && <p className="text-center text-[13px] text-ink-2">Type what you had to save.</p>}
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
