"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CalendarDays, ChartNoAxesColumn, House, Plus, UserRound } from "lucide-react";
import { cx } from "./ui";
import { m } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { useDiaryLog } from "@/lib/client/diary-log";
import { ownerOf, type Owner } from "@/lib/nav-owner";
import { onTrailChange, previousScreen } from "@/lib/client/nav";

const TABS: Array<{ id: Owner; href: string; label: string; icon: typeof House }> = [
  { id: "today", href: "/today", label: "Today", icon: House },
  { id: "history", href: "/history", label: "History", icon: CalendarDays },
  { id: "insights", href: "/insights", label: "Patterns", icon: ChartNoAxesColumn },
  { id: "me", href: "/me", label: "You", icon: UserRound },
];

function useOwner(): Owner | null {
  const path = usePathname();
  // The previous screen only matters for a review opened from History; read after the page is ready.
  const from = useSyncExternalStore(onTrailChange, () => previousScreen(), () => null);
  return ownerOf(path, from);
}

function TabLink({ id, href, label, icon: Icon, on }: (typeof TABS)[number] & { on: boolean }) {
  return (
    <Link href={href} data-press aria-current={on ? "page" : undefined}
      className={cx("diary-tab relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-[2px] rounded-md px-0.5 select-none no-underline", on ? "font-bold text-brand-text" : "font-medium text-ink-muted")}
      data-tab={id}>
      {/* Full redesign (9 Dec 2026): the current tab's icon sits on a soft brand-tint pill, which grows in from the
          middle (base duration, no overshoot). The pill idea comes from the 21st.dev Bottom Nav Bar reference; the
          labels stay visible on every tab (docs/review/2026-12-09-redesign/SOURCES.md). */}
      <span className="diary-tab-icon">
        {on && <span aria-hidden className="tab-pill" />}
        <Icon size={22} strokeWidth={on ? 2.4 : 1.9} aria-hidden />
      </span>
      <span className="diary-nav-label">{label}</span>
    </Link>
  );
}

export function TabBar() {
  const owner = useOwner();
  const open = useDiaryLog();
  const reduced = useReduceMotion();
  return <nav aria-label="Main" className="diary-tab-bar">
    <ul>
      {TABS.slice(0, 2).map(tab => <li key={tab.id}><TabLink {...tab} on={owner === tab.id} /></li>)}
      <li className="flex justify-center">
        <m.button data-motion-press type="button" data-focus-key="log-main" aria-label="Log something" aria-haspopup="dialog"
          className="diary-log-button" whileTap={reduced ? undefined : { scale: .97 }}
          onClick={() => {
            const path = window.location.pathname;
            const date = path === "/today" || path === "/history"
              ? new URLSearchParams(window.location.search).get("date")
              : /^\/day\/(\d{4}-\d{2}-\d{2})$/.exec(path)?.[1];
            open("choose", date);
          }}>
          <Plus size={26} strokeWidth={2.4} aria-hidden />
        </m.button>
      </li>
      {TABS.slice(2).map(tab => <li key={tab.id}><TabLink {...tab} on={owner === tab.id} /></li>)}
    </ul>
  </nav>;
}
