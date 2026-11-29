"use client";
import { useSyncExternalStore } from "react";
import { Button, Caption, Card } from "./ui";
import { clearInstallEvent, currentInstallEvent, onInstallChange } from "./pwa";

const HIDE_KEY = "bb-install-hidden";
const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
function hiddenByChoice(): boolean {
  try { return localStorage.getItem(HIDE_KEY) === "1"; } catch { return false; }
}
type InstallWay = "none" | "prompt" | "ios" | "menu";
function installWay(): InstallWay {
  if (standalone() || hiddenByChoice()) return "none";
  if (currentInstallEvent()) return "prompt";
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "menu";
}

/**
 * In You: how to keep Bloat Buddy on the home screen, in the way this browser offers it. "Not now" hides it
 * on this device for good, so it never nags; so does any answer to the browser's own install prompt (installed,
 * or declined there: it is not asked again); it is gone once the app runs installed.
 */
export function InstallCard() {
  const way = useSyncExternalStore(onInstallChange, installWay, () => "none" as InstallWay);
  if (way === "none") return null;
  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, "1"); } catch { /* hidden until the page is closed */ }
    clearInstallEvent();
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
          <Button full={false} onClick={async () => { const e = currentInstallEvent(); if (!e) return; await e.prompt(); await e.userChoice.catch(() => null); hide(); }}>Install</Button>
        )}
        <Button variant="secondary" full={false} onClick={hide}>Not now</Button>
      </div>
    </Card>
  );
}
