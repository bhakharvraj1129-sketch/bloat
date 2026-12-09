"use client";

import { PatternsNav } from "@/components/patterns-nav";
import Link from "next/link";
import { ChevronRight, CalendarDays, FileText, Link2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Button, Caption, Card, ErrorState, Loading, SaveStatus, Screen } from "@/components/ui";
import { useLoad, useSave } from "@/lib/client/hooks";
import type { State } from "@/components/today/types";
import { formatDate, localDate } from "@/lib/time";

type Share = { id: string; report_id: string; recipient: string; purpose: string; expires_at: string };

export function Reports() {
  const state = useLoad<State>("/v1/me/state");
  const links = useLoad<{ shares: Share[] }>("/v1/reports/shares");
  const revoke = useSave();
  const [selected, select] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const finish = () => { select(null); setNotice("Link revoked."); links.reload(); };
  const profile = state.data?.profile;

  return (
    <Screen title="Reports" tabs={<PatternsNav current="report" />}>
      {state.error ? <ErrorState error={state.error} onRetry={state.reload} /> : state.loading && !state.data ? <Loading /> : state.data && (
        <section className="report-choices" aria-label="Available reports">
          <Link href={state.data.plan === "pro" ? "/report" : "/upgrade"} className="report-choice" aria-labelledby="weekly-choice" aria-describedby="weekly-choice-detail" data-press>
            <span className="report-choice-icon"><CalendarDays size={21} aria-hidden /></span>
            <span><strong id="weekly-choice">Weekly report</strong><small id="weekly-choice-detail">Your week of scores and diary records{state.data.plan === "pro" ? "" : " · Pro"}</small></span>
            {state.data.plan === "pro" ? <ChevronRight aria-hidden size={18} /> : <LockKeyhole aria-hidden size={16} />}
          </Link>
          {!(state.data.unavailable ?? []).includes("doctor_pdf") && <Link href={state.data.plan === "pro" ? "/doctor" : "/upgrade"} className="report-choice" aria-labelledby="doctor-choice" aria-describedby="doctor-choice-detail" data-press>
            <span className="report-choice-icon"><FileText size={21} aria-hidden /></span>
            <span><strong id="doctor-choice">Doctor report</strong><small id="doctor-choice-detail">Choose a date range, then preview or share{state.data.plan === "pro" ? "" : " · Pro"}</small></span>
            {state.data.plan === "pro" ? <ChevronRight aria-hidden size={18} /> : <LockKeyhole aria-hidden size={16} />}
          </Link>}
        </section>
      )}
      <section aria-labelledby="shared-links" className="flex flex-col gap-3">
        <h2 id="shared-links" className="t-section report-heading"><Link2 size={19} aria-hidden />Shared links</h2>
        {notice && <p role="status">{notice}</p>}
        {links.error ? <ErrorState error={links.error} onRetry={links.reload} /> : links.loading && !links.data ? <Loading /> : links.data?.shares.length ? (
          <ul className="flex flex-col gap-3">
            {links.data.shares.map((link) => (
              <Card as="li" key={link.id} className="flex flex-col gap-2 [overflow-wrap:anywhere]">
                <p className="t-body-strong">{link.recipient}</p>
                <p>{link.purpose}</p>
                {profile && <Caption>Expires {formatDate(localDate(Date.parse(link.expires_at), profile.time_zone), profile.date_format)}.</Caption>}
                {selected === link.id ? (
                  <>
                    <Caption>Anyone with this link will lose access. Copies already downloaded stay with the recipient.</Caption>
                    <SaveStatus state={revoke.state} error={revoke.error} onCheck={async () => { if ((await revoke.check()).ok) finish(); }} />
                    <Button variant="danger" disabled={revoke.saving || revoke.state === "unknown"} onClick={async () => {
                      if (await revoke.run("DELETE", `/v1/reports/${link.report_id}/shares?share=${link.id}`)) finish();
                    }}>Confirm revoke</Button>
                    <Button variant="quiet" disabled={revoke.saving} onClick={() => select(null)}>Keep link</Button>
                  </>
                ) : <Button variant="secondary" disabled={revoke.saving} onClick={() => { revoke.reset(); select(link.id); setNotice(""); }}>Revoke link</Button>}
              </Card>
            ))}
          </ul>
        ) : <div className="report-empty"><p>No active shared links.</p></div>}
      </section>
    </Screen>
  );
}
