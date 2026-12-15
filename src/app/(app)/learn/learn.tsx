"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SaveStatus } from "@/components/ui";
import { ProScreen } from "@/components/pro";
import { SIcon } from "@/components/silver/art";
import { useLoad, useSave } from "@/lib/client/hooks";
import { motion as choreo } from "@/lib/silver/motion";

type CardItem = { id: string; kind: string; title: string; text: string; label: string; sources: Array<{ name: string; url: string }>; hidden: boolean };
type Article = { id: string; title: string; covers: string; sources: string[]; category: string; links_help_page?: boolean };
type Data = { cards: CardItem[]; articles: Article[]; what_helps: Array<{ text: string }>; footer: string; articles_note: string };

// The reference's Learn rows: a full-width row with a chevron that turns over, the text rising in below, and the rows
// underneath sliding to their new places (FLIP, 220ms). Several rows can be open at once.
function Rows({ items }: { items: Array<{ id: string; title: string; body: ReactNode; extra?: ReactNode }> }) {
  const list = useRef<HTMLDivElement>(null);
  const before = useRef<{ tops: number[]; opened: string | null } | null>(null);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  useLayoutEffect(() => {
    const snap = before.current, root = list.current;
    if (!snap || !root) return;
    before.current = null;
    const rows = Array.from(root.querySelectorAll<HTMLElement>(":scope > .s-article"));
    rows.forEach((row, i) => { const y = (snap.tops[i] ?? row.offsetTop) - row.offsetTop; if (y) choreo.fx(row, [{ transform: `translateY(${y}px)` }, { transform: "none" }]); });
    if (snap.opened) choreo.rise(root.querySelector(`[data-body="${CSS.escape(snap.opened)}"]`));
  }, [open]);
  const toggle = (id: string) => {
    const rows = Array.from(list.current?.querySelectorAll<HTMLElement>(":scope > .s-article") ?? []);
    before.current = { tops: rows.map((r) => r.offsetTop), opened: open.has(id) ? null : id };
    setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };
  return (
    <div ref={list} className="relative">
      {items.map((it) => {
        const expanded = open.has(it.id);
        return (
          <div key={it.id} className="s-article">
            <button type="button" className="s-menuitem" aria-expanded={expanded} aria-controls={`learn-${it.id}`} onClick={() => toggle(it.id)}>
              <span className="min-w-0 [overflow-wrap:anywhere]">{it.title}</span><SIcon name="down" />
            </button>
            <div id={`learn-${it.id}`} data-body={it.id} className="s-article-body s-textbody" hidden={!expanded}>{it.body}</div>
            {it.extra && <div className="-mt-2 pb-3">{it.extra}</div>}
          </div>
        );
      })}
    </div>
  );
}

// Screen 35: every card and article, each with its source. Hidden cards can be un-hidden here.
export function Learn() {
  const load = useLoad<Data>("/v1/library");
  return (
    <ProScreen title="Learn" back="/me" load={load}>
      {(d) => {
        const categories = [...new Set(d.articles.map((a) => a.category))];
        const shown = d.cards.filter((c) => !c.hidden), hidden = d.cards.filter((c) => c.hidden);
        const cardRow = (c: CardItem) => ({
          id: `card-${c.id}`, title: c.title,
          body: <>
            <p className="s-label">{c.kind === "mind_body" ? "Mind and body" : "Tip"} · {c.label}</p>
            <p className="!pb-0">{c.text}</p>
            <p className="s-sm mt-2 !pb-0">Source: {c.sources.map((s, i) => <span key={s.url}>{i > 0 ? ", " : ""}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p>
          </>,
          extra: c.hidden ? <Unhide id={c.id} onDone={load.reload} /> : undefined,
        });
        return (
          <>
            {d.what_helps.length > 0 && (
              <section className="flex flex-col gap-2" aria-labelledby="helps">
                <h2 id="helps" className="s-label">What helps you</h2>
                {d.what_helps.map((w) => <div key={w.text} className="s-card"><p>{w.text}</p><p className="s-sm mt-2">This is a pattern in your own records, not a medical measure.</p></div>)}
              </section>
            )}
            {categories.map((cat, i) => (
              <section key={cat} aria-labelledby={`cat-${i}`}>
                <h2 id={`cat-${i}`} className="s-label !mb-0">{cat}</h2>
                <Rows items={d.articles.filter((a) => a.category === cat).map((a) => ({
                  id: a.id, title: a.title,
                  body: <>
                    <p className="!pb-0">{a.covers}</p>
                    <p className="s-sm mt-2 !pb-0">Sources: {a.sources.join(", ")}</p>
                    {a.links_help_page && <Link href="/help" className="s-plainlink mt-2 inline-block">When to get medical help</Link>}
                  </>,
                }))} />
              </section>
            ))}
            <p className="s-sm">{d.articles_note}</p>
            <section aria-labelledby="cards">
              <h2 id="cards" className="s-label !mb-0">Cards</h2>
              <Rows items={shown.map(cardRow)} />
            </section>
            {hidden.length > 0 && (
              <section aria-labelledby="hidden">
                <h2 id="hidden" className="s-label !mb-0">Hidden cards</h2>
                <Rows items={hidden.map(cardRow)} />
              </section>
            )}
            <p className="s-sm">{d.footer}</p>
          </>
        );
      }}
    </ProScreen>
  );
}

function Unhide({ id, onDone }: { id: string; onDone: () => void }) {
  const save = useSave();
  return (
    <>
      <button type="button" disabled={save.saving} className="s-plainlink min-h-11 disabled:opacity-60" onClick={async () => { if ((await save.run("POST", `/v1/cards/${id}/feedback`, { unhide: true })) !== null) onDone(); }}>{save.saving ? "Un-hiding…" : "Un-hide"}</button>
      <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) onDone(); }} />
    </>
  );
}
