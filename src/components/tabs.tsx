"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { cx } from "./ui";
import { BrandMark, SIcon } from "./silver/art";
import type { IconName } from "@/lib/silver/art";
import { motion as silver } from "@/lib/silver/motion";
import { useDiaryLog, type LogKind } from "@/lib/client/diary-log";
import { useLoad } from "@/lib/client/hooks";
import { ownerOf, type Owner } from "@/lib/nav-owner";
import { onTrailChange, previousScreen } from "@/lib/client/nav";

// Silver (owner, 15 Dec 2026): the reference's dock. Five places with the reference's icons and a 30px line that
// slides to the current one. Logging starts on Today itself (the episode button and the quick tiles); a past day is
// logged from History's chosen day and from the day page (their "Add entry" links), and on computers also from the
// sidebar's "Log something". Journey is Pro as a whole; its tab opens the same Pro screen as before.
const TABS: Array<{ id: Owner; href: string; label: string; icon: IconName }> = [
  { id: "today", href: "/today", label: "Today", icon: "today" },
  { id: "history", href: "/history", label: "History", icon: "history" },
  { id: "insights", href: "/insights", label: "Patterns", icon: "patterns" },
  { id: "journey", href: "/journey", label: "Journey", icon: "journey" },
  { id: "me", href: "/me", label: "You", icon: "you" },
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

function TabLink({ id, href, label, icon, on }: (typeof TABS)[number] & { on: boolean }) {
  return (
    <Link href={href} data-press aria-current={on ? "page" : undefined} data-tab={id} className="select-none">
      <SIcon name={icon} size={21} />
      <span className="diary-nav-label">{label}</span>
    </Link>
  );
}

export function TabBar() {
  const owner = useOwner();
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const placed = useRef<number | null>(null);
  // The line sits under the current tab; when the tab changes it slides across in 220ms and the new icon settles from
  // .86 to full size in 150ms (the reference's updateNav()).
  useLayoutEffect(() => {
    const place = () => {
      const nav = bar.current, l = line.current;
      const a = nav?.querySelector<HTMLAnchorElement>("a[aria-current]");
      if (!nav || !l) return null;
      if (!a) { l.style.opacity = "0"; placed.current = null; return null; }
      const left = a.getBoundingClientRect().left - nav.getBoundingClientRect().left + (a.offsetWidth - 30) / 2;
      const from = placed.current;
      l.style.opacity = "1";
      l.style.left = left + "px";
      placed.current = left;
      return { from, left, a };
    };
    const r = place();
    if (r && r.from != null && Math.abs(r.from - r.left) > .5) {
      silver.fx(line.current, [{ transform: "translateX(" + (r.from - r.left) + "px)" }, { transform: "none" }]);
      silver.fx(r.a.querySelector("svg"), [{ transform: "scale(.86)" }, { transform: "none" }], 150);
    }
    const ro = new ResizeObserver(() => { place(); });
    if (bar.current) ro.observe(bar.current);
    return () => ro.disconnect();
  }, [owner]);
  return <nav ref={bar} aria-label="Main" className="s-dock diary-tab-bar">
    <span ref={line} aria-hidden className="s-tabline" />
    <ul>
      {TABS.map(tab => <li key={tab.id}><TabLink {...tab} on={owner === tab.id} /></li>)}
    </ul>
  </nav>;
}

// ---------- Computers: the sidebar ----------
// The owner's answer of 9 Dec 2026 ("yes build the approved sidebar"), restyled in Silver (15 Dec 2026; the reference
// has no computer layout, so this is an adaptation in its language): the Bloat mark, a black Log button, the main
// places with the reference's icons and the current one on the soft grey, and the person's name at the foot. In the app: real links with aria-current,
// Reports as its own place (the weekly and doctor reports open from it), the same log chooser as the bottom bar,
// and "When to get medical help" kept one click away. It shows from 64rem wide (a computer, or a tablet on its
// side); narrower, and at 200% text on a computer, the bottom bar takes over. Only one of the two is ever shown,
// so there is one "Main" navigation at a time.
type Place = "today" | "history" | "insights" | "journey" | "reports" | "me";
const PLACES: Array<{ id: Place; href: string; label: string; icon: IconName }> = [
  { id: "today", href: "/today", label: "Today", icon: "today" },
  { id: "history", href: "/history", label: "History", icon: "history" },
  { id: "insights", href: "/insights", label: "Patterns", icon: "patterns" },
  { id: "journey", href: "/journey", label: "Journey", icon: "journey" },
  { id: "reports", href: "/reports", label: "Reports", icon: "report" },
  { id: "me", href: "/me", label: "You", icon: "you" },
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
      <BrandMark width={30} height={32} /><span>Bloat Buddy</span>
    </Link>
    <button type="button" data-press data-focus-key="log-side" aria-haspopup="dialog" className="s-mainbtn s-black diary-side-log" onClick={() => openChooser(open)}>
      <SIcon name="plus" size={20} />Log something
    </button>
    <nav aria-label="Main" className="diary-side-main">
      <ul>
        {PLACES.map(({ id, href, label, icon }) => {
          const on = place === id;
          return <li key={id}>
            <Link href={href} data-press aria-current={on ? "page" : undefined} className={cx("diary-side-link no-underline", on && "is-current")}>
              <SIcon name={icon} size={20} />{label}
            </Link>
          </li>;
        })}
      </ul>
      <div className="diary-side-foot">
      <Link href="/help" className="diary-side-link no-underline"><SIcon name="health" size={20} />When to get medical help</Link>
      <Link href="/me/profile" data-press className="diary-side-profile no-underline">
        <span aria-hidden className="diary-side-avatar">{name ? name.slice(0, 1).toUpperCase() : <SIcon name="you" size={18} />}</span>
        <span className="min-w-0"><span className="block truncate font-semibold text-ink">{name || "Your account"}</span><span className="block truncate t-caption">Edit profile</span></span>
      </Link>
      </div>
    </nav>
  </div>;
}
