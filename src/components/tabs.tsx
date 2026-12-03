"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CalendarDays, ChartNoAxesColumn, House, LifeBuoy, Plus, UserRound } from "lucide-react";
import { cx } from "./ui";
import { Logo } from "./logo";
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

/** Opens the log chooser from anywhere (design v3): Today reads ?log=choose and opens "What do you want to log?".
 *  ?log=1 still opens Log bloating (or Bloating now) directly. On Today the link replaces the address, so Back leaves Today. */
export const LOG_HREF = "/today?log=choose";

function TabLink({ id, href, label, icon: Icon, on }: (typeof TABS)[number] & { on: boolean }) {
  return (
    <Link href={href} data-press aria-current={on ? "page" : undefined}
      className={cx("relative flex min-h-12 min-w-11 flex-col items-center justify-center gap-[3px] rounded-sm px-1 text-[0.75rem] no-underline", on ? "bg-brand-tint font-semibold text-brand-text" : "font-medium text-ink-muted hover:bg-subtle")}
      data-tab={id}>
      {/* Design v3: the current tab gets a short bar above its icon, which grows in from the middle (250ms). */}
      {on && <span aria-hidden className="tab-pill absolute top-0 h-0.5 w-5 rounded-pill bg-brand" />}
      <Icon size={22} strokeWidth={on ? 2.4 : 1.9} aria-hidden />
      <span className="whitespace-nowrap">{label}</span>
    </Link>
  );
}

// Phones: a floating bar with Today, History, a raised log button, Patterns, You (design v3). Each tab always shows
// its word. When the bar has little room (200% zoom or larger text, measured in rem) the four tabs share the row by
// their words' widths and the log button floats just above the bar's right end.
export function TabBar() {
  const owner = useOwner();
  const today = usePathname() === "/today";
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];
  return (
    <nav aria-label="Main" className="@container fixed inset-x-3 bottom-[max(env(safe-area-inset-bottom),0.75rem)] max-[20rem]:inset-x-1.5 z-30 rounded-lg border border-line bg-surface px-1 py-1.5 shadow-float md:hidden">
      <ul className={cx("relative mx-auto grid max-w-lg items-center px-1 @max-[19rem]:grid-cols-[repeat(4,auto)] @max-[19rem]:justify-between @max-[19rem]:px-3", today ? "grid-cols-4" : "grid-cols-5")}>
        {left.map((t) => <li key={t.id}><TabLink {...t} on={owner === t.id} /></li>)}
        {!today && <li className="flex justify-center @max-[19rem]:absolute @max-[19rem]:bottom-full @max-[19rem]:right-3 @max-[19rem]:mb-5">
          <Link href={LOG_HREF} replace={owner === "today"} data-press className="group -mt-1 inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-brand text-on-brand no-underline shadow-lift hover:brightness-110 @max-[19rem]:mt-0">
            <Plus size={26} strokeWidth={2.4} className="transition-transform duration-150 group-active:rotate-90" aria-hidden />
            <span className="sr-only">Log something</span>
          </Link>
        </li>}
        {right.map((t) => <li key={t.id}><TabLink {...t} on={owner === t.id} /></li>)}
      </ul>
    </nav>
  );
}

// Tablets and desktops: a sidebar with the log button and the same four destinations.
export function SideNav() {
  const owner = useOwner();
  const today = usePathname() === "/today";
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line bg-surface px-4 py-7 md:flex lg:px-4">
      <div className="flex flex-col gap-1 px-2">
        <Link href="/today" className="no-underline" aria-label="Bloat Buddy, Today"><Logo size={28} /></Link>
      </div>
      {!today && <Link href={LOG_HREF} replace={owner === "today"} data-press className="group flex min-h-11 items-center justify-center gap-2 rounded-pill bg-brand px-4 font-semibold text-on-brand no-underline hover:brightness-110">
        <Plus size={20} strokeWidth={2.2} className="transition-transform duration-150 group-hover:rotate-90" aria-hidden />
        Log something
      </Link>}
      <nav aria-label="Main" className="mt-1">
        <ul className="flex flex-col gap-1">
          {TABS.map(({ id, href, label, icon: Icon }) => {
            const on = owner === id;
            return (
              <li key={id}>
                <Link href={href} data-press aria-current={on ? "page" : undefined}
                  className={cx("flex min-h-11 items-center gap-3 rounded-[12px] px-3 font-semibold no-underline transition-colors duration-150", on ? "bg-brand-tint text-brand-text" : "text-ink-muted hover:bg-subtle hover:text-ink")}>
                  <Icon size={20} strokeWidth={on ? 2 : 1.5} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Link href="/help" className="mt-auto flex min-h-11 items-center gap-3 rounded-[12px] px-3 text-[0.9375rem] text-ink no-underline hover:bg-subtle">
        <LifeBuoy size={20} strokeWidth={1.5} aria-hidden />
        When to get medical help
      </Link>
    </aside>
  );
}
