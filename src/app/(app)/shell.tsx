"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, type ReactNode } from "react";
import { SideNav, TabBar } from "@/components/tabs";
import { ConnectionBanner } from "@/components/pwa";
import { DiaryLogContext, type LogKind } from "@/lib/client/diary-log";
import type { State } from "@/components/today/types";

const LogDrawer = dynamic(() => import("@/components/today/log-drawer").then(module => module.LogDrawer));

export function DiaryShell({ children }: { children: ReactNode }) {
  const [log, setLog] = useState<{ kind: LogKind; date: string | null; seed?: State } | null>(null);
  const open = useCallback((kind: LogKind = "choose", date: string | null = null, seed?: State) => {
    setLog(current => current ?? { kind, date, seed });
  }, []);
  const close = useCallback(() => setLog(null), []);

  return <DiaryLogContext.Provider value={open}>
    <div className="app-shell">
      {/* Computers: the sidebar first (with a skip link); phones: the bottom bar after the page. Only one shows. */}
      <SideNav />
      <div id="app-content" tabIndex={-1} className="app-content">{children}</div>
      <TabBar />
      <ConnectionBanner />
      {log && <LogDrawer {...log} close={close} />}
    </div>
  </DiaryLogContext.Provider>;
}
