"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { RefreshCw, WifiOff } from "lucide-react";
import { hasUnsaved } from "@/lib/client/nav";
import { savesInFlight } from "@/lib/client/api";

// The installed web app (29 Nov 2026 audit). The service worker caches the public shell only; private
// screens and /v1 answers are never stored (plan B01, B04), and sign-out clears every cache. It takes over at
// once, and app code is never cached by it, so a reload always brings the newest build.

export type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let installEvent: InstallEvent | null = null;
const installListeners = new Set<() => void>();

/** The browser's install offer, kept from page load (it is only offered once). */
export function currentInstallEvent(): InstallEvent | null { return installEvent; }
export function clearInstallEvent() { installEvent = null; installListeners.forEach((l) => l()); }
export function onInstallChange(cb: () => void) { installListeners.add(cb); return () => { installListeners.delete(cb); }; }

/** Registers the service worker, keeps the browser's install offer for later, and watches for a newer build. */
export function PwaRegister() {
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); installEvent = e as InstallEvent; installListeners.forEach((l) => l()); };
    const onInstalled = () => { installEvent = null; installListeners.forEach((l) => l()); };
    addEventListener("beforeinstallprompt", onPrompt);
    addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => { removeEventListener("beforeinstallprompt", onPrompt); removeEventListener("appinstalled", onInstalled); };
  }, []);
  useUpdateNotice();
  return null;
}

// ---------- A newer build ----------
const MINE = process.env.NEXT_PUBLIC_BLOAT_BUILD ?? null;
const EVERY_MS = 30 * 60_000;

/**
 * When the page was loaded from an older build than the one now served, offer a reload: checked when the app
 * comes back to the front and every 30 minutes while it is open (at most once a minute). A failed or offline
 * check, or an answer without a build name, offers nothing. The notice never reloads by itself and never appears
 * while something is unsaved, a save is still on the network or a sheet is open (it waits). "Reload" checks all
 * of that again at the moment of the tap, so work started after the notice appeared is kept: the notice stays and
 * says what to do. "Later" closes it, and it is not offered again for that build on this page.
 */
function useUpdateNotice() {
  useEffect(() => {
    if (!MINE || MINE === "local") return;
    let last = 0;
    let offered: string | null = null;
    let waiting: string | null = null;
    const busy = () => hasUnsaved() || savesInFlight() || !!document.querySelector('[role="dialog"]');
    const offer = (build: string) => {
      if (offered === build) return;
      if (busy()) { waiting = build; return; }
      offered = build;
      waiting = null;
      toast("A newer version of Bloat Buddy is ready.", {
        id: "update", duration: Infinity, icon: <RefreshCw size={18} strokeWidth={2.4} aria-hidden />,
        action: {
          label: "Reload",
          onClick: (event) => {
            if (busy()) {
              event.preventDefault(); // keep the notice: nothing is reloaded over unfinished work
              toast("Save or close what you're working on first, then tap Reload.", { id: "update-wait" });
              return;
            }
            location.reload();
          },
        },
        cancel: { label: "Later", onClick: () => {} },
      });
    };
    const check = async () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 60_000) return;
      last = Date.now();
      try {
        const r = await fetch("/v1/version", { cache: "no-store", credentials: "same-origin" });
        const build = r.ok ? ((await r.json()) as { build?: unknown }).build : null;
        if (typeof build === "string" && build && build !== "local" && build !== MINE) offer(build);
      } catch {
        /* offline: try again later */
      }
    };
    const retry = () => { if (waiting && !busy()) offer(waiting); };
    const onVisible = () => { void check(); };
    document.addEventListener("visibilitychange", onVisible);
    const t = window.setInterval(() => { void check(); retry(); }, EVERY_MS);
    const r = window.setInterval(retry, 5_000);
    return () => { document.removeEventListener("visibilitychange", onVisible); window.clearInterval(t); window.clearInterval(r); };
  }, []);
}

// ---------- Offline ----------
function subscribeOnline(cb: () => void) {
  addEventListener("online", cb);
  addEventListener("offline", cb);
  return () => { removeEventListener("online", cb); removeEventListener("offline", cb); };
}

/** A quiet line at the top while the connection is lost, and a short "Back online" when it returns. */
export function ConnectionBanner() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [back, setBack] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);
  if (!online && !wasOffline) setWasOffline(true);
  if (online && wasOffline) { setWasOffline(false); setBack(true); }
  useEffect(() => {
    if (!back) return;
    const t = window.setTimeout(() => setBack(false), 3000);
    return () => window.clearTimeout(t);
  }, [back]);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-[max(env(safe-area-inset-top),0.5rem)]">
      {!online && (
        <p className="pointer-events-auto flex max-w-md items-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-ground">
          <WifiOff size={16} strokeWidth={2.2} aria-hidden className="shrink-0" />
          You&apos;re offline. Saving needs a connection; nothing you saved is lost.
        </p>
      )}
      {online && back && <p className="pointer-events-auto rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-ground">Back online.</p>}
    </div>
  );
}

