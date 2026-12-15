"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, Chip, SaveStatus, StrengthScale } from "@/components/ui";
import { ProScreen } from "@/components/pro";
import { SIcon } from "@/components/silver/art";
import { useLoad, useSave } from "@/lib/client/hooks";
import { motion as choreo } from "@/lib/silver/motion";

type Data = {
  card: null | { id: string; kind: "tip" | "mind_body"; title: string; text: string; label: string; sources: Array<{ name: string; url: string }> };
  why: string; footer: string; feedback: null | { tried: string | null; result: string | null; other: string | null };
};

// The reference's card entrance: the paper rises 13px with a -1.7deg tilt and settles flat over 300ms; the
// feedback fades in 220ms after 170ms. Once per card, never on a data refresh.
function Paper({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const paper = ref.current;
    choreo.fx(paper, [{ transform: "translateY(13px) rotate(-1.7deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 300);
    choreo.fade(paper?.parentElement?.querySelector("#card-feedback"), 220, 170);
  }, [id]);
  return <article ref={ref} className="s-paper">{children}</article>;
}

// Screen 34: one card a day. Each card restates one sentence from its source, linked underneath.
export function CardToday() {
  const load = useLoad<Data>("/v1/cards/today");
  const save = useSave<{ hidden: boolean }>();
  const [tried, setTried] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [scores, setScores] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  return (
    <ProScreen title="Today's card" back="/today" load={load}>
      {(d) => {
        if (!d.card) return <section className="s-card"><p>No card today.</p><p className="s-sm mt-2">Every card is hidden for you. You can un-hide cards in the Learn library.</p><Link href="/learn" className="s-plainlink mt-3 inline-block">Open the Learn library</Link></section>;
        const c = d.card;
        const send = async (body: Record<string, unknown>, message: string) => { const out = await save.run("POST", `/v1/cards/${c.id}/feedback`, body); if (out) setDone(out.hidden ? "This card is hidden for you. You can un-hide it in the Learn library." : message); };
        return (
          <>
            <Paper id={c.id}>
              <div className="s-sketch"><SIcon name={c.kind === "mind_body" ? "health" : "card"} size={52} /></div>
              <p className="s-label !mb-2">{c.kind === "mind_body" ? "Mind and body" : "Tip"} · {c.label}</p>
              <h2 className="s-midtitle">{c.title}</h2>
              <p className="s-lead mt-4">{c.text}</p>
              <p className="s-sm mt-4">Source: {c.sources.map((s, i) => <span key={s.url}>{i > 0 ? ", " : ""}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p>
              <p className="s-sm mt-2">{d.footer}</p>
            </Paper>
            <section className="s-card"><h3 className="s-h4">Why you&apos;re seeing this</h3><p>{d.why}</p></section>

            <div id="card-feedback" className="mt-1">
            {done ? <section className="fade-in"><h3 role="status" className="s-h4">{done}</h3><Link href="/learn" className="s-mainbtn s-white mt-4">All cards and articles</Link></section> : (
              <section className="flex flex-col gap-4" aria-labelledby="fb">
                <h3 id="fb" className="s-h4 !mb-0">Your feedback</h3>
                <div className="s-chips" role="radiogroup" aria-label="Did you try it?">
                  <Chip role="radio" selected={tried === "tried"} onClick={() => setTried("tried")}>Tried</Chip>
                  <Chip role="radio" selected={tried === "not_today"} onClick={() => setTried("not_today")}>Not today</Chip>
                </div>
                {tried === "tried" && (
                  <div className="s-chips rise-in" role="radiogroup" aria-label="How was it?">
                    {[["helpful", "Helpful"], ["no_difference", "No difference"], ["worse", "Worse"]].map(([v, l]) => <Chip key={v} role="radio" selected={result === v} onClick={() => setResult(v!)}>{l}</Chip>)}
                  </div>
                )}
                {tried === "tried" && c.kind === "mind_body" && (
                  scores ? (
                    <div className="flex flex-col gap-3 rise-in">
                      <p className="s-label">How bloated did you feel before?</p>
                      <StrengthScale name="Before, 0 to 10" min={0} value={before} onChange={setBefore} />
                      <p className="s-label">And after?</p>
                      <StrengthScale name="After, 0 to 10" min={0} value={after} onChange={setAfter} />
                    </div>
                  ) : <button type="button" className="s-plainlink self-start" onClick={() => setScores(true)}>Add before and after scores (optional)</button>
                )}
                <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} />
                <div className="flex flex-col gap-[9px]">
                  <Button disabled={!tried || save.saving} onClick={() => send({ tried, ...(result ? { result } : {}), ...(before !== null ? { before_score: before } : {}), ...(after !== null ? { after_score: after } : {}) }, "Thanks. Your feedback is saved.")}>Save feedback</Button>
                  <Button variant="secondary" disabled={save.saving} onClick={() => send({ other: "not_relevant" }, "Thanks. Your feedback is saved.")}>Not relevant</Button>
                  <Button variant="secondary" disabled={save.saving} onClick={() => send({ other: "hide_this_card" }, "")}>Hide this card</Button>
                </div>
              </section>
            )}
            </div>
            {!done && <Link href="/learn" className="s-plainlink self-start">All cards and articles</Link>}
          </>
        );
      }}
    </ProScreen>
  );
}
