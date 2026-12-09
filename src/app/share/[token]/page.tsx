import { createHash } from "node:crypto";
import { Card, Caption } from "@/components/ui";
import { AuthPage, Wordmark } from "@/components/public";
import { DoctorReportView } from "@/components/report/doctor-report";
import { privateDoctorSnapshot } from "@/lib/domain/report-privacy";
import { srv } from "@/server/db";
import type { DoctorSnapshot } from "@/server/reports";

export const metadata = { title: "Shared report", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// A report shared by link. Only a live, unrevoked, unexpired link shows anything at all.
export default async function Shared({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const hash = createHash("sha256").update(token).digest("hex");
  const row = await srv<{ snapshot: DoctorSnapshot; expires_at: string } | null>("srv_share_lookup", { p_token_hash: hash }).catch(() => null);
  if (!row) {
    // The same frame as the other entry pages (an expired sign-in link looks the same).
    return (
      <AuthPage title="This link no longer works" eyebrow="Shared report">
        <Card><p>It has expired or was withdrawn by the person who shared it. Ask them for a new link.</p></Card>
      </AuthPage>
    );
  }
  // A report read by someone else, often printed: the name of the app, a plain title and the report itself
  // (without its own repeat of the title), with no menu or dark panels (a printer leaves backgrounds out).
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <Wordmark />
      <div className="flex flex-col gap-1.5 border-b border-line pb-4">
        <h1 className="t-headline">Bloating diary summary</h1>
        <Caption>Shared until {row.expires_at.slice(0, 10)}</Caption>
      </div>
      <DoctorReportView snapshot={privateDoctorSnapshot(row.snapshot)} titled={false} />
    </main>
  );
}
