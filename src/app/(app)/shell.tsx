"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { PatternsNav } from "@/components/patterns-nav";
import { useCallback, useState, type ReactNode } from "react";
import { TabBar } from "@/components/tabs";
import { ConnectionBanner } from "@/components/pwa";
import { DiaryLogContext, type LogKind } from "@/lib/client/diary-log";

const LogDrawer = dynamic(() => import("@/components/today/log-drawer").then(module => module.LogDrawer));

export function DiaryShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const analysis = path === "/insights" ? "triggers" : path === "/journey" ? "journey" : path === "/reports" ? "report" : null;
  const [log, setLog] = useState<{ kind: LogKind; date: string | null } | null>(null);
  const open = useCallback((kind: LogKind = "choose", date: string | null = null) => {
    setLog(current => current ?? { kind, date });
  }, []);
  const close = useCallback(() => setLog(null), []);

  return <DiaryLogContext.Provider value={open}>
    <div className="app-shell">
      {analysis && <div className="insight-scope"><PatternsNav current={analysis} /></div>}
      {children}
      <TabBar />
      <ConnectionBanner />
      {log && <LogDrawer {...log} close={close} />}
    </div>
  </DiaryLogContext.Provider>;
}
