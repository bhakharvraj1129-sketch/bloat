"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { CalendarDays, ChartNoAxesColumn, FileText, House, LifeBuoy, Plus, UserRound } from "lucide-react";
import { cx } from "./ui";
import { m } from "motion/react";
import { LogoMark } from "./logo";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { useDiaryLog, type LogKind } from "@/lib/client/diary-log";
import { useLoad } from "@/lib/client/hooks";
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

/** Opens "What do you want to log?" for the day on screen: Today or History's chosen day, or the day page's date. */
function openChooser(open: (kind?: LogKind, date?: string | null) => void) {
  const path = window.location.pathname;
  const date = path === "/today" || path === "/history"
    ? new URLSearchParams(window.location.search).get("date")
    : /^\/day\/(\d{4}-\d{2}-\d{2})$/.exec(path)?.[1];
  open("choose", date ?? null);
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
          onClick={() => openChooser(open)}>
          <Plus size={26} strokeWidth={2.4} aria-hidden />
        </m.button>
      </li>
      {TABS.slice(2).map(tab => <li key={tab.id}><TabLink {...tab} on={owner === tab.id} /></li>)}
    </ul>
  </nav>;
}

// ---------- Computers: the sidebar ----------
// The owner's answer of 9 Dec 2026 ("yes build the approved sidebar"), from the approved prototype (D43,
// docs/review/2026-11-30-complete/proto/src/shell.tsx, Sidebar): the logo, a Log button, the main places with the
// current one on a brand-tint fill, and the person's name at the foot. In the app: real links with aria-current,
// Reports as its own place (the weekly and doctor reports open from it), the same log chooser as the bottom bar,
// and "When to get medical help" kept one click away. It shows from 64rem wide (a computer, or a tablet on its
// side); narrower, and at 200% text on a computer, the bottom bar takes over. Only one of the two is ever shown,
// so there is one "Main" navigation at a time.
type Place = "today" | "history" | "insights" | "reports" | "me";
const PLACES: Array<{ id: Place; href: string; label: string; icon: typeof House }> = [
  { id: "today", href: "/today", label: "Today", icon: House },
  { id: "history", href: "/history", label: "History", icon: CalendarDays },
  { id: "insights", href: "/insights", label: "Patterns", icon: ChartNoAxesColumn },
  { id: "reports", href: "/reports", label: "Reports", icon: FileText },
  { id: "me", href: "/me", label: "You", icon: UserRound },
];
const WIDE = "(min-width: 64rem)";
const onWide = (fn: () => void) => { const q = matchMedia(WIDE); q.addEventListener("change", fn); return () => q.removeEventListener("change", fn); };

export function SideNav() {
  const path = usePathname();
  const owner = useOwner();
  const place: Place | null = /^\/(reports|report|doctor)(\/|$)/.test(path) ? "reports" : owner;
  const open = useDiaryLog();
  // The name at the foot is read only where the sidebar shows, and again after a visit to You (where it is edited).
  const wide = useSyncExternalStore(onWide, () => matchMedia(WIDE).matches, () => false);
  const state = useLoad<{ profile: { preferred_name: string | null } }>(wide ? "/v1/me/state" : null);
  const reload = state.reload;
  const last = useRef(path);
  useEffect(() => {
    const was = last.current;
    last.current = path;
    if (wide && was.startsWith("/me") && !path.startsWith("/me")) reload();
  }, [path, wide, reload]);
  const name = state.data?.profile.preferred_name ?? null;
  return <div className="diary-side-nav">
    {/* Moves focus without changing the address: a "#app-content" in it added a Back step, and a sheet's own
        history step then sent focus back to the page instead of to the button that opened the sheet. */}
    <a href="#app-content" className="skip-link" onClick={(event) => {
      event.preventDefault();
      const content = document.getElementById("app-content");
      content?.focus({ preventScroll: true }); content?.scrollIntoView({ block: "start" });
    }}>Skip to content</a>
    <Link href="/today" className="diary-side-logo no-underline" aria-label="Bloat Buddy, Today">
      <LogoMark size={32} /><span className="font-display">Bloat Buddy</span>
    </Link>
    <button type="button" data-press data-focus-key="log-side" aria-haspopup="dialog" className="diary-side-log" onClick={() => openChooser(open)}>
      <Plus size={20} strokeWidth={2.4} aria-hidden />Log something
    </button>
    <nav aria-label="Main" className="diary-side-main">
      <ul>
        {PLACES.map(({ id, href, label, icon: Icon }) => {
          const on = place === id;
          return <li key={id}>
            <Link href={href} data-press aria-current={on ? "page" : undefined} className={cx("diary-side-link no-underline", on && "is-current")}>
              <Icon size={20} strokeWidth={on ? 2.3 : 1.9} aria-hidden />{label}
            </Link>
          </li>;
        })}
      </ul>
      <div className="diary-side-foot">
      <Link href="/help" className="diary-side-link no-underline"><LifeBuoy size={20} strokeWidth={1.9} aria-hidden />When to get medical help</Link>
      <Link href="/me/profile" data-press className="diary-side-profile no-underline">
        <span aria-hidden className="diary-side-avatar">{name ? name.slice(0, 1).toUpperCase() : <UserRound size={18} />}</span>
        <span className="min-w-0"><span className="block truncate font-semibold text-ink">{name || "Your account"}</span><span className="block truncate t-caption">Edit profile</span></span>
      </Link>
      </div>
    </nav>
  </div>;
}
