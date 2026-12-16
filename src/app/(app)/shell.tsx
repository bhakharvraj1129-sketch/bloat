"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { SideNav, TabBar } from "@/components/tabs";
import { ConnectionBanner } from "@/components/pwa";
import { DiaryLogContext, type LogKind } from "@/lib/client/diary-log";
import type { State } from "@/components/today/types";

// Once its code has arrived, the sheet is used directly, so the first tap does not wait a frame for it to load.
let ready: typeof import("@/components/today/log-drawer").LogDrawer | null = null;
const loadLogDrawer = () => import("@/components/today/log-drawer").then(module => { ready = module.LogDrawer; return module; });
const LazyLogDrawer = dynamic(() => loadLogDrawer().then(module => module.LogDrawer));

export function DiaryShell({ children }: { children: ReactNode }) {
  // `direct` is decided once per opening, so a sheet never switches component (and loses what was typed) while open.
  const [log, setLog] = useState<{ kind: LogKind; date: string | null; seed?: State; direct: boolean } | null>(null);
  const open = useCallback((kind: LogKind = "choose", date: string | null = null, seed?: State) => {
    setLog(current => current ?? { kind, date, seed, direct: ready !== null });
  }, []);
  const close = useCallback(() => setLog(null), []);
  // Fetch the logging sheets' code once the screen is idle, so the first sheet rises at the tap, as the reference's
  // does, instead of waiting for a download (choice 54 (21)). Nothing is shown or saved by this. It starts only after
  // the page's load event, so it never holds back the page's own loading.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id: number | undefined;
    const start = () => { id = idle(() => { void loadLogDrawer().catch(() => {}); }); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (id !== undefined) cancel(id);
    };
  }, []);

  return <DiaryLogContext.Provider value={open}>
    <div className="app-shell">
      {/* Computers: the sidebar first (with a skip link); phones: the bottom bar after the page. Only one shows. */}
      <SideNav />
      <div id="app-content" tabIndex={-1} className="app-content">{children}</div>
      <TabBar />
      <ConnectionBanner />
      {log && <OpenLog {...log} close={close} />}
    </div>
  </DiaryLogContext.Provider>;
}

function OpenLog({ direct, ...props }: { kind: LogKind; date: string | null; seed?: State; direct: boolean; close: () => void }) {
  const LogDrawer = direct && ready ? ready : LazyLogDrawer;
  return <LogDrawer {...props} />;
}
