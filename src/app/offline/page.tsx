import { OfflineBalloon } from "@/components/silver/art";

export const metadata = { title: "Offline" };

// The reference's offline scene: the floating balloon (paused when hidden, still under reduced motion), the title,
// two plain lines and one black button. The app's own wording is kept.
export default function Offline() {
  return (
    <main className="s-page s-center s-offline mx-auto flex min-h-dvh max-w-md flex-col justify-center">
      <OfflineBalloon />
      <h1 className="s-h4">You&apos;re offline</h1>
      <p className="s-lead mt-3">Bloat Buddy needs a connection to open your diary. Nothing has been lost.</p>
      <p className="s-sm mt-2">Your records are kept on the server, not on this device, so they stay private on a shared phone.</p>
      <a className="s-mainbtn s-black mt-8" href="/today">Try again</a>
    </main>
  );
}
