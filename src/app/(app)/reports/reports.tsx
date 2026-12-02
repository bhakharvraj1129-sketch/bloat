"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Caption, Card, ErrorState, Loading, SaveStatus, Screen } from "@/components/ui";
import { PatternsNav } from "@/components/patterns-nav";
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
        <Card className="flex flex-col divide-y divide-line px-4 py-1">
          <Link href={state.data.plan === "pro" ? "/report" : "/upgrade"} className="flex min-h-12 items-center py-2 font-semibold">Weekly report</Link>
          {!(state.data.unavailable ?? []).includes("doctor_pdf") && <Link href={state.data.plan === "pro" ? "/doctor" : "/upgrade"} className="flex min-h-12 items-center py-2 font-semibold">Doctor report</Link>}
        </Card>
      )}
      <section aria-labelledby="shared-links" className="flex flex-col gap-3">
        <h2 id="shared-links" className="t-section">Shared links</h2>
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
        ) : <Card><p>No active shared links.</p></Card>}
      </section>
    </Screen>
  );
}
