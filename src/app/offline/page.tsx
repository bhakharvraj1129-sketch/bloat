import { Card, Caption } from "@/components/ui";
import { Wordmark } from "@/components/public";

export const metadata = { title: "Offline" };

export default function Offline() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-5">
      <Wordmark />
      {/* The same title panel as the sign-in and link pages. */}
      <div className="journal-hero"><h1 className="t-headline">You&apos;re offline</h1></div>
      <Card>
        <p>Bloat Buddy needs a connection to open your diary. Nothing has been lost.</p>
        <Caption className="mt-2">Your records are kept on the server, not on this device, so they stay private on a shared phone.</Caption>
      </Card>
      <a className="inline-flex min-h-12 items-center justify-center rounded-sm bg-brand px-5 font-semibold text-on-brand no-underline" href="/today">Try again</a>
    </main>
  );
}
