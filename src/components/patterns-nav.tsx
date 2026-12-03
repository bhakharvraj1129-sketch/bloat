import Link from "next/link";

const VIEWS = [
  { id: "triggers", href: "/insights", label: "Possible triggers" },
  { id: "journey", href: "/journey", label: "Your journey" },
  { id: "report", href: "/reports", label: "Reports" },
] as const;

export function PatternsNav({ current }: { current: (typeof VIEWS)[number]["id"] }) {
  return <nav aria-label="Patterns" className="-mx-1 overflow-x-auto px-1 pb-1">
    <ul className="flex w-max min-w-full gap-1 border-b border-edge">
      {VIEWS.map((view) => {
        const active = view.id === current;
        return <li key={view.id} className="flex-1">
          <Link href={view.href} data-press aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center whitespace-nowrap border-b-2 px-2.5 text-[0.8125rem] font-semibold no-underline min-[420px]:px-4 min-[420px]:text-[0.9375rem] ${active ? "border-brand text-brand-text" : "border-transparent text-ink-muted hover:text-ink"}`}>
            {view.label}
          </Link>
        </li>;
      })}
    </ul>
  </nav>;
}
