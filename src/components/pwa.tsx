"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { RefreshCw, WifiOff } from "lucide-react";
import { hasUnsaved } from "@/lib/client/nav";
import { Button, Caption, Card } from "./ui";

// The installed web app (29 Nov 2026 audit). The service worker caches the public shell only; private
// screens and /v1 answers are never stored (plan B01, B04), and sign-out clears every cache. It takes over at
// once, and app code is never cached by it, so a reload always brings the newest build.

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let installEvent: InstallEvent | null = null;
const installListeners = new Set<() => void>();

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
 * comes back to the front and every 30 minutes while it is open. It never reloads by itself, never appears
 * while something is unsaved or a sheet is open, and asks once per newer build.
 */
function useUpdateNotice() {
  useEffect(() => {
    if (!MINE || MINE === "local") return;
    let last = 0;
    let offered: string | null = null;
    let waiting: string | null = null;
    const busy = () => hasUnsaved() || !!document.querySelector('[role="dialog"]');
    const offer = (build: string) => {
      if (offered === build) return;
      if (busy()) { waiting = build; return; }
      offered = build;
      waiting = null;
      toast("A newer version of Bloat Buddy is ready.", {
        id: "update", duration: Infinity, icon: <RefreshCw size={18} strokeWidth={2.4} aria-hidden />,
        action: { label: "Reload", onClick: () => { if (!hasUnsaved()) location.reload(); } },
        cancel: { label: "Later", onClick: () => {} },
      });
    };
    const check = async () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 60_000) return;
      last = Date.now();
      try {
        const r = await fetch("/v1/version", { cache: "no-store", credentials: "same-origin" });
        const build = r.ok ? ((await r.json()) as { build: string | null }).build : null;
        if (build && build !== MINE) offer(build);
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

// ---------- Install ----------
const HIDE_KEY = "bb-install-hidden";
const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
function hiddenByChoice(): boolean {
  try { return localStorage.getItem(HIDE_KEY) === "1"; } catch { return false; }
}
type InstallWay = "none" | "prompt" | "ios" | "menu";
function installWay(): InstallWay {
  if (standalone() || hiddenByChoice()) return "none";
  if (installEvent) return "prompt";
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "menu";
}
function subscribeInstall(cb: () => void) { installListeners.add(cb); return () => { installListeners.delete(cb); }; }

/**
 * In You: how to keep Bloat Buddy on the home screen, in the way this browser offers it. "Not now" hides it
 * on this device for good, so it never nags; it is gone once the app is installed.
 */
export function InstallCard() {
  const way = useSyncExternalStore(subscribeInstall, installWay, () => "none" as InstallWay);
  if (way === "none") return null;
  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, "1"); } catch { /* hidden until the page is closed */ }
    installListeners.forEach((l) => l());
  };
  return (
    <Card className="flex flex-col gap-3">
      <p className="t-body-strong">Keep Bloat Buddy on your home screen</p>
      <Caption>
        {way === "prompt" && "It opens like an app, in its own window. Your records stay on the server, not on this device."}
        {way === "ios" && "In Safari, tap Share, then Add to Home Screen. It opens like an app, and your records stay on the server."}
        {way === "menu" && "If your browser's menu offers Install app or Add to Home screen, Bloat Buddy opens like an app from there."}
      </Caption>
      <div className="flex flex-wrap gap-2">
        {way === "prompt" && (
          <Button full={false} onClick={async () => { const e = installEvent; if (!e) return; await e.prompt(); await e.userChoice.catch(() => null); installEvent = null; installListeners.forEach((l) => l()); }}>Install</Button>
        )}
        <Button variant="secondary" full={false} onClick={hide}>Not now</Button>
      </div>
    </Card>
  );
}
