"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, Caption, Card, Chip, Field, Label, SaveStatus, Screen, inputClass } from "@/components/ui";
import { ProScreen } from "@/components/pro";
import { useLoad, useSave } from "@/lib/client/hooks";
import { savedToast } from "@/lib/client/feedback";
import { addDays, diffDays, isDate } from "@/lib/time";
import { question } from "@/lib/registry";
import type { State } from "@/components/today/types";
import { DoctorReportView } from "@/components/report/doctor-report";
import { COLLECTED_DOCTOR_SECTIONS, DOCTOR_SECTION_NAMES } from "@/lib/domain/report-privacy";

const SECTIONS: Array<[string, string]> = COLLECTED_DOCTOR_SECTIONS.map((k) => [k, DOCTOR_SECTION_NAMES[k]]);
type Made = { id: string; snapshot: Parameters<typeof DoctorReportView>[0]["snapshot"]; pdf_url: string };
type Share = { url: string; expires_at: string; share_id: string; note: string };

// Screen 37: the doctor-ready report. Page 1 is a one-page summary.
export function Doctor() {
  const q = useSearchParams();
  const st = useLoad<State>("/v1/me/state");
  const [fromEdit, setFrom] = useState<string | null>(null);
  const [toEdit, setTo] = useState<string | null>(null);
  const lastFinishedDay = st.data?.today.date ? addDays(st.data.today.date, -1) : null;
  const from = fromEdit ?? q.get("from") ?? (lastFinishedDay ? addDays(lastFinishedDay, -29) : "");
  const to = toEdit ?? q.get("to") ?? lastFinishedDay ?? "";
  const validDates = isDate(from) && isDate(to) && from <= to && diffDays(to, from) <= 91 && !!lastFinishedDay && to <= lastFinishedDay;
  const [questions, setQuestions] = useState("");
  const [off, setOff] = useState<string[]>([]);
  const [made, setMade] = useState<Made | null>(null);
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [days, setDays] = useState(7);
  const [agree, setAgree] = useState(false);
  const [share, setShare] = useState<Share | null>(null);
  const [revoked, setRevoked] = useState(false);
  const make = useSave<Made>();
  const shareSave = useSave<Share>();
  const revoke = useSave();
  const [shareNotice, setShareNotice] = useState("");
  const showReport = (out: Made) => { setMade(out); setShare(null); setRevoked(false); setShareNotice(""); };

  if (st.data && st.data.plan !== "pro") {
    return <Screen title="Doctor report" back="/reports"><Card><p>Doctor reports are part of Bloat Buddy Pro.</p><Link href="/upgrade">See Pro</Link></Card></Screen>;
  }

  return (
    <ProScreen title="Doctor report" back="/reports" load={st}>
      {() => (
        <>
          <Caption>Your self-reported records for an appointment.</Caption>
          <section className="report-form-section" aria-labelledby="range">
            <Label id="range" heading>Date range</Label>
            <div className="flex flex-wrap gap-2">
              {[7, 30].map((length) => <Button key={length} full={false} variant="secondary" disabled={!lastFinishedDay || make.saving} onClick={() => {
                if (lastFinishedDay) { setFrom(addDays(lastFinishedDay, 1 - length)); setTo(lastFinishedDay); setMade(null); }
              }}>Last {length} days</Button>)}
            </div>
            <div className="grid grid-cols-1 gap-2 min-[390px]:grid-cols-2">
              <Field label="From"><input type="date" className={inputClass} value={from} max={to} disabled={make.saving} onChange={(e) => { setFrom(e.target.value); setMade(null); }} /></Field>
              <Field label="To"><input type="date" className={inputClass} value={to} min={from} max={lastFinishedDay ?? undefined} disabled={make.saving} onChange={(e) => { setTo(e.target.value); setMade(null); }} /></Field>
            </div>
            <Caption>Choose up to 92 finished days.</Caption>
          </section>
          <Field label={question("PD-01").prompt} hint={`${questions.length}/600`}>
            <textarea className={`${inputClass} min-h-28 py-3`} maxLength={600} disabled={make.saving} value={questions} onChange={(e) => { setQuestions(e.target.value); setMade(null); }} />
          </Field>
          <section className="report-form-section" aria-labelledby="sections">
            <Label id="sections" heading>Sections to include</Label>
            <div className="flex flex-wrap gap-2">{SECTIONS.map(([k, name]) => <Chip key={k} disabled={make.saving} selected={!off.includes(k)} onClick={() => { setOff((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k])); setMade(null); }}>{name}</Chip>)}</div>
          </section>
          <SaveStatus state={make.state === "saved" ? "idle" : make.state} error={make.error} onCheck={async () => { const result = await make.check(); if (result.value) showReport(result.value); }} />
          {!made && (
            <Button disabled={make.saving || make.state === "unknown" || !validDates} onClick={async () => {
              const out = await make.run("POST", "/v1/reports", { kind: "doctor", from, to, ...(questions.trim() ? { questions: questions.trim() } : {}), sections: Object.fromEntries(off.map((k) => [k, false])) });
              if (out) showReport(out);
            }}>{make.saving ? "Preparing…" : "Preview report"}</Button>
          )}

          {made && (
            <>
              <section className="flex flex-col gap-2" aria-labelledby="preview">
                <Label id="preview">Report preview</Label>
                <Caption>Sections you switched off are left out of every part of the report, including the summary.</Caption>
                <Card className="flex flex-col gap-2"><DoctorReportView snapshot={made.snapshot} /></Card>
              </section>
              <PdfDownload url={made.pdf_url} />
              <Caption>Downloaded copies can&apos;t be recalled. Once you save or send the file, Bloat Buddy can no longer remove it.</Caption>

              <section className="flex flex-col gap-3" aria-labelledby="share">
                <Label id="share">Share by link</Label>
                <Link href="/reports">Manage shared links</Link>
                {shareNotice && <p role="status">{shareNotice}</p>}
                {share && !revoked ? (
                  <Card className="flex flex-col gap-2">
                    <p className="t-body-strong">Link ready</p>
                    <p className="break-all tabular">{typeof location !== "undefined" ? location.origin : ""}{share.url}</p>
                    <CopyLink text={`${typeof location !== "undefined" ? location.origin : ""}${share.url}`} />
                    <Caption>Works until {new Date(share.expires_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}. This link is shown once: copy it now. {share.note}</Caption>
                    <SaveStatus state={revoke.state === "saved" ? "idle" : revoke.state} error={revoke.error} onCheck={async () => { if ((await revoke.check()).ok) setRevoked(true); }} />
                    <Button variant="danger" disabled={revoke.saving} onClick={async () => { if ((await revoke.run("DELETE", `/v1/reports/${made.id}/shares?share=${share.share_id}`)) !== null) setRevoked(true); }}>{revoke.saving ? "Revoking…" : "Revoke link"}</Button>
                  </Card>
                ) : (
                  <>
                    {revoked && <Card><p role="status">The link has been revoked. It no longer opens the report.</p></Card>}
                    <Field label="Who is it for?"><input className={inputClass} maxLength={120} value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="For example: my GP" /></Field>
                    <Field label="What is it for?"><input className={inputClass} maxLength={200} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="For example: appointment on Friday" /></Field>
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Link works for">{[1, 7, 14, 30].map((n) => <Chip key={n} role="radio" selected={days === n} onClick={() => setDays(n)}>{n} {n === 1 ? "day" : "days"}</Chip>)}</div>
                    <label className="flex items-start gap-3">
                      <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-(--brand)" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                      <span>I agree to share this report with {recipient || "this person"} through a link that works for {days} {days === 1 ? "day" : "days"}. Anyone with the link can read it until it expires or I revoke it.</span>
                    </label>
                    <SaveStatus state={shareSave.state === "saved" ? "idle" : shareSave.state} error={shareSave.error} onCheck={async () => {
                      const result = await shareSave.check();
                      if (result.value?.url) setShare(result.value);
                      else if (result.ok) setShareNotice("The link was created, but its address can only be shown once. Revoke it in Reports before creating another.");
                      if (result.ok) setAgree(false);
                    }} />
                    <Button variant="secondary" disabled={!agree || !recipient.trim() || !purpose.trim() || shareSave.saving || shareSave.state === "unknown"} onClick={async () => {
                      const out = await shareSave.run("POST", `/v1/reports/${made.id}/shares`, { recipient: recipient.trim(), purpose: purpose.trim(), expires_in_days: days, consent: true });
                      if (out) { setShare(out); setRevoked(false); setAgree(false); }
                    }}>{shareSave.saving ? "Creating link…" : "Create share link"}</Button>
                  </>
                )}
              </section>
            </>
          )}
        </>
      )}
    </ProScreen>
  );
}

/**
 * The PDF, fetched first so the button can say it is working and say plainly if it failed; only a finished
 * file is handed to the browser to save. Nothing is kept by the app afterwards.
 */
function PdfDownload({ url }: { url: string }) {
  const [state, setState] = useState<"idle" | "busy" | "failed" | "offline">("idle");
  return (
    <div className="flex flex-col gap-2">
      <Button disabled={state === "busy"} onClick={async () => {
        setState("busy");
        try {
          const r = await fetch(url, { credentials: "same-origin", cache: "no-store" });
          if (!r.ok) { setState("failed"); return; }
          const blob = await r.blob();
          const name = /filename="?([^";]+)"?/.exec(r.headers.get("content-disposition") ?? "")?.[1] ?? "bloat-buddy-report.pdf";
          const href = URL.createObjectURL(blob);
          const a = Object.assign(document.createElement("a"), { href, download: name });
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(href), 10_000);
          setState("idle");
          savedToast("PDF downloaded.");
        } catch {
          setState("offline");
        }
      }}>{state === "busy" ? "Preparing PDF…" : "Download PDF"}</Button>
      {state === "failed" && <p role="alert" className="t-caption text-ink">The PDF couldn&apos;t be made just now. Nothing was downloaded. Try again.</p>}
      {state === "offline" && <p role="alert" className="t-caption text-ink">Connection lost. Nothing was downloaded. Check your connection and try again.</p>}
    </div>
  );
}

/** Copies the share link (shown once), with a confirmation, or a plain way out if copying is blocked. */
function CopyLink({ text }: { text: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <Button variant="secondary" onClick={async () => {
        try { await navigator.clipboard.writeText(text); setFailed(false); savedToast("Link copied."); } catch { setFailed(true); }
      }}>Copy link</Button>
      {failed && <p role="alert" className="t-caption text-ink">Copying isn&apos;t allowed here. Select the link above and copy it.</p>}
    </div>
  );
}
