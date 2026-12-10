"use client";
import { Drawer } from "vaul";
import { m } from "motion/react";
import Link from "next/link";
import { Check, LoaderCircle, Phone, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import type { ApiFailure } from "@/lib/client/api";
import { question } from "@/lib/registry";
import { emergencyLine, HELP_LINK_TEXT, SAFETY_REFERENCE } from "@/lib/wording";
import type { SaveState } from "@/lib/client/hooks";
import { openSheet, rememberOpener, returnFocus, useUnsavedGuard } from "@/lib/client/nav";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { SELECTION_SPRING } from "@/lib/motion";
import { BackLink } from "./nav";
import { CatTile } from "./cat";

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
export { cx };

export const ICON = { size: 20, strokeWidth: 1.75 } as const;

type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: "lg" | "md"; full?: boolean; busy?: boolean };

const buttonBase = "inline-flex items-center justify-center gap-2 rounded-sm border px-5 font-semibold no-underline disabled:cursor-not-allowed";
const buttonTone: Record<ButtonVariant, string> = {
  primary: "border-brand bg-brand text-on-brand hover:bg-brand-strong active:bg-brand-strong",
  secondary: "border-edge bg-surface text-ink hover:bg-subtle active:bg-line",
  quiet: "border-transparent bg-transparent text-brand-text hover:bg-brand-tint active:bg-brand-tint",
  danger: "border-alert-edge bg-alert-tint text-alert hover:border-alert active:border-alert",
};

export function Button({ variant = "primary", size = "md", full = true, busy, className, children, type, ...rest }: ButtonProps) {
  const reduced = useReduceMotion();
  const working = busy ?? (rest["aria-busy"] === true || (typeof children === "string" && /^(Saving|Checking|Signing|Deleting|Sending|Loading|Creating|Opening|Keeping).*…$/.test(children)));
  return (
    <m.button data-motion-press {...(rest as Pick<React.ComponentProps<typeof m.button>, keyof typeof rest>)} type={type} whileTap={rest.disabled || reduced ? undefined : { scale: .97 }} transition={SELECTION_SPRING} aria-busy={working || rest["aria-busy"] || undefined}
      className={cx(buttonBase, "app-button select-none", size === "lg" ? "min-h-14 text-[1.03rem]" : "min-h-12", full && "w-full", buttonTone[variant], className)}>
      {working && <LoaderCircle size={17} strokeWidth={2.2} className="shrink-0 animate-spin" aria-hidden />}
      {children}
    </m.button>
  );
}

export function LinkButton({ href, children, variant = "primary", className }: { href: string; children: ReactNode; variant?: Exclude<ButtonVariant, "danger">; className?: string }) {
  return <Link href={href} data-press className={cx(buttonBase, "min-h-12 w-full", buttonTone[variant], className)}>{children}</Link>;
}

export function IconButton({ className, children, type = "button", ...rest }: ComponentProps<"button">) {
  return <button {...rest} type={type} className={cx("app-icon-control shrink-0", className)}>{children}</button>;
}

export function Card({ children, className, as: Tag = "div", "aria-labelledby": labelledBy }: { children: ReactNode; className?: string; as?: "div" | "section" | "li"; "aria-labelledby"?: string }) {
  return <Tag aria-labelledby={labelledBy} className={cx("min-w-0 rounded-lg border border-line bg-surface p-5 shadow-card md:p-6", className)}>{children}</Tag>;
}

export function Label({ children, className, id, heading = false }: { children: ReactNode; className?: string; id?: string; heading?: boolean }) {
  // heading: the label names a section of the screen, so it is a real heading (same look).
  return heading ? <h2 id={id} className={cx("t-section", className)}>{children}</h2> : <p id={id} className={cx("t-label", className)}>{children}</p>;
}

export function Caption({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("t-caption", className)}>{children}</p>;
}

type ChipProps = { selected?: boolean; onClick?: () => void; children: ReactNode; tone?: "brand" | "alert"; disabled?: boolean; role?: "checkbox" | "radio"; title?: string };

/** A selectable option. Selection is shown with a fill, a check mark and its state, never by colour alone. */
export function Chip({ selected = false, onClick, children, tone = "brand", disabled, role = "checkbox", title }: ChipProps) {
  const reduced = useReduceMotion();
  return (
    <m.button data-motion-press whileTap={disabled || reduced ? undefined : { scale: .97 }} transition={SELECTION_SPRING}
      type="button" role={role} aria-checked={selected} disabled={disabled} onClick={onClick} title={title}
      className={cx(
        // Design v3: a single choice is a tile that fills when chosen; a multiple choice is a pill that tints.
        "inline-flex select-none items-center gap-1.5 border text-left transition-colors duration-150",
        role === "radio" ? "min-h-12 justify-between rounded-[14px] px-3.5" : "min-h-11 rounded-pill px-4",
        selected && tone === "brand" && (role === "radio" ? "border-brand bg-brand font-semibold text-on-brand" : "border-brand bg-brand-tint font-semibold text-brand-text"),
        selected && tone === "alert" && "border-alert bg-alert-tint font-semibold text-alert",
        !selected && "border-edge bg-surface text-ink hover:bg-subtle",
        disabled && !selected && "cursor-not-allowed border-line text-ink-muted hover:bg-surface",
      )}
    >
      {role !== "radio" && selected && <Check size={16} strokeWidth={2.8} className="pop-in shrink-0" aria-hidden />}
      <span>{children}</span>
      {role === "radio" && selected && <Check size={16} strokeWidth={2.8} className="pop-in shrink-0" aria-hidden />}
    </m.button>
  );
}

export function ChipGroup({ label, children, labelledBy, layout = "wrap" }: { label?: string; children: ReactNode; labelledBy?: string; layout?: "wrap" | "grid" }) {
  return <div role="group" aria-label={label} aria-labelledby={labelledBy} className={layout === "grid" ? "grid grid-cols-2 gap-2 [&>button]:w-full" : "flex flex-wrap gap-2"}>{children}</div>;
}

export function ProTag() {
  return <span className="ml-1.5 inline-flex rounded-pill bg-subtle px-2 py-0.5 align-middle text-[0.8125rem] font-semibold leading-4 text-ink">Pro</span>;
}

export function scoreTone(n: number | null): { bg: string; fg: string } {
  if (n === null || n <= 0) return { bg: "bg-surface border border-line", fg: "text-ink" };
  if (n <= 3) return { bg: "bg-score-mild", fg: "text-on-score" };
  if (n <= 6) return { bg: "bg-score-moderate", fg: "text-on-score" };
  if (n <= 8) return { bg: "bg-score-strong", fg: "text-on-score-strong" };
  return { bg: "bg-score-severe", fg: "text-on-score-severe" };
}

/** The round score badge. The number is always printed; colour only supports it. */
export function ScoreBadge({ value, size = "md", unknown = false, label }: { value: number | null; size?: "xs" | "sm" | "md" | "lg"; unknown?: boolean; label?: string }) {
  const tone = scoreTone(unknown ? null : value);
  const dims = size === "lg" ? "h-22 w-22 text-5xl" : size === "md" ? "h-12 w-12 text-xl" : size === "sm" ? "h-9 w-9 text-base" : "h-6 w-6 text-[0.6875rem]";
  return (
    <span aria-label={label} className={cx("inline-flex shrink-0 items-center justify-center rounded-pill font-display font-semibold tabular", dims, tone.bg, tone.fg, (value ?? 0) <= 3 && "border border-control")}>
      {unknown || value === null ? "?" : value}
    </span>
  );
}

const rampClass = (n: number) => (n <= 3 ? "bg-score-mild text-on-score shadow-[inset_0_0_0_1px_var(--control)]" : n <= 6 ? "bg-score-moderate text-on-score" : n <= 8 ? "bg-score-strong text-on-score-strong" : "bg-score-severe text-on-score-severe");
const EP01_ANCHORS = (question("EP-01").input.anchors ?? {}) as Record<string, string>;

/**
 * Strength 1–10 (EP-01), design v3: the chosen number large, then ten steps in one row that fill up to it on
 * the fixed score ramp. The number is always printed; it is the person's own sense, not a danger scale.
 */
export function StrengthScale({ value, onChange, min = 1, name }: { value: number | null; onChange: (n: number) => void; min?: 0 | 1; name: string }) {
  const numbers = Array.from({ length: 10 }, (_, i) => i + 1);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3" aria-hidden>
        <div className="flex items-baseline gap-1">
          <span key={value ?? "none"} className="pop-in font-display text-[2.75rem] font-bold leading-none tabular">{value === null ? "–" : value}</span>
          <span className="font-semibold text-ink-faint">/ 10</span>
        </div>
        <p className="max-w-[17ch] pb-1 text-right t-caption">{value === 1 ? EP01_ANCHORS["1"] : value === 10 ? EP01_ANCHORS["10"] : value === 0 ? "No bloating" : value ? "Your own sense of it, not a danger scale" : "Choose a number"}</p>
      </div>
      <div role="radiogroup" aria-label={name} className="flex flex-col gap-2">
        {min === 0 && (
          <button type="button" role="radio" aria-checked={value === 0} onClick={() => onChange(0)}
            className={cx("inline-flex min-h-12 items-center justify-center gap-1.5 rounded-pill border font-semibold transition-colors duration-150", value === 0 ? "pick border-brand bg-brand text-on-brand" : "border-edge bg-surface hover:bg-subtle")}>
            {value === 0 && <Check size={16} strokeWidth={2.8} className="pop-in" aria-hidden />}0 · No bloating
          </button>
        )}
        <div className="grid grid-cols-10 gap-1">
          {numbers.map((n) => {
            const on = value === n;
            const filled = value !== null && value > 0 && n <= value;
            return (
              <button key={n} type="button" role="radio" aria-checked={on} aria-label={`${n}`} onClick={() => onChange(n)}
                style={filled ? { transitionDelay: `${(n - 1) * 12}ms` } : undefined}
                className={cx("flex min-h-12 items-end justify-center rounded-[10px] pb-1.5 text-[0.8125rem] font-semibold tabular transition-colors duration-150", filled ? rampClass(n) : "bg-subtle text-ink-muted hover:bg-line", on && "pick ring-2 ring-ink")}>
                {n}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex justify-between t-caption"><span>1 · Very mild</span><span>10 · Worst imaginable</span></div>
    </div>
  );
}

/** Wide screens get side sheets, phones bottom sheets (design v3). Server render assumes a phone. */
const subscribeWide = (cb: () => void) => { const m = window.matchMedia("(min-width: 1024px)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
export function useWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 1024px)").matches, () => false);
}

/**
 * A bottom sheet. The phone's Back button closes it (instead of leaving the screen), focus returns
 * to the control that opened it, and when `dirty` is true closing asks before throwing away what
 * was entered.
 */
export type SheetProps = { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode; description?: string; dirty?: boolean; busy?: boolean; footer?: ReactNode; focusStep?: string };

export function Sheet({ open, onOpenChange, title, children, description, dirty = false, busy = false, footer, focusStep }: SheetProps) {
  const [confirming, setConfirming] = useState(false);
  const request = (o: boolean) => {
    if (o) return onOpenChange(true);
    if (busy) return; // Keep the form and its eventual save result together.
    if (dirty) return setConfirming(true);
    setConfirming(false);
    onOpenChange(false);
  };
  const latest = useRef(request);
  useEffect(() => { latest.current = request; });
  useEffect(() => (open ? openSheet(() => latest.current(false)) : undefined), [open]);
  // Remember what opened the sheet before focus moves into it (layout effects run first), and
  // return focus there when it closes or unmounts.
  useLayoutEffect(() => {
    if (!open) return;
    const back = rememberOpener();
    return () => returnFocus(back);
  }, [open]);
  useUnsavedGuard(open && (dirty || busy));
  const wide = useWide();
  const content = useRef<HTMLDivElement>(null);
  const reduced = useReduceMotion();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!open || !focusStep) return;
    const frame = requestAnimationFrame(() => {
      content.current?.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, focusStep]);
  useEffect(() => {
    if (!open || wide || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const fit = () => {
      const drawer = content.current;
      if (!drawer) return;
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      if (viewport.scale === 1 && inset > 80) {
        drawer.style.setProperty("--sheet-keyboard-bottom", `${inset}px`);
        drawer.style.setProperty("--sheet-keyboard-height", `${viewport.height * .94}px`);
        drawer.dataset.keyboard = "open";
      } else {
        drawer.style.removeProperty("--sheet-keyboard-bottom");
        drawer.style.removeProperty("--sheet-keyboard-height");
        delete drawer.dataset.keyboard;
      }
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => { viewport.removeEventListener("resize", fit); viewport.removeEventListener("scroll", fit); };
  }, [open, wide]);

  return (
    // Vaul bottom sheet: slides and fades in over 250ms (globals.css), can be dragged down to close
    // when nothing unsaved would be lost. Closing with unsaved input always asks first.
    <Drawer.Root open={open} onOpenChange={request} dismissible={!dirty && !busy} handleOnly repositionInputs={false} autoFocus direction={wide ? "right" : "bottom"}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <Drawer.Content
          ref={content}
          data-log-drawer={focusStep ? "" : undefined}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            if (confirming && !busy) setConfirming(false);
            else request(false);
          }}
          // The content is the scroll container, so Vaul's swipe to close works on a scrolled page too.
          className={cx("fixed z-50 flex flex-col overflow-y-auto overscroll-contain scroll-pt-24 scroll-pb-6 bg-surface shadow-float outline-none",
            wide ? "inset-y-0 right-0 h-full w-[460px] max-w-[92vw] rounded-l-[24px]" : "journal-mobile-sheet inset-x-0 mx-auto w-full max-w-lg rounded-t-[26px] pb-[env(safe-area-inset-bottom)] md:max-w-xl")}
        >
          <div className="journal-sheet-title sticky top-0 z-10 border-b border-line">
            {!wide && <Drawer.Handle preventCycle className="!mt-2 !h-[5px] !w-10 !bg-edge" />}
            <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-3 md:px-7 md:pt-4">
              <Drawer.Title ref={heading} tabIndex={focusStep ? -1 : undefined} className="t-title pt-1">{title}</Drawer.Title>
              <IconButton disabled={busy} onClick={() => request(false)} aria-label="Close">
                <X size={18} strokeWidth={2} aria-hidden />
              </IconButton>
            </div>
          </div>
          {description ? <Drawer.Description className="px-5 t-caption md:px-7">{description}</Drawer.Description> : <Drawer.Description className="sr-only">{title}</Drawer.Description>}
          {confirming && (
            <div role="alert" className="rise-in mx-5 mt-2 flex flex-col gap-3 rounded-[18px] bg-subtle p-4 md:mx-7">
              <p className="t-body-strong">Close without saving?</p>
              <div className="flex flex-col gap-2">
                <Button variant="secondary" autoFocus onClick={() => setConfirming(false)}>Keep editing</Button>
                <Button variant="danger" onClick={() => { setConfirming(false); onOpenChange(false); }}>Close without saving</Button>
              </div>
            </div>
          )}
          <m.div initial={focusStep && !reduced ? { opacity: .7, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={SELECTION_SPRING} hidden={confirming} className={cx("flex flex-col gap-5 px-5 pt-4 md:px-7", footer ? "pb-6" : "pb-8")}>{children}</m.div>
          {/* Design v3: the main action stays in reach at the bottom while the sheet scrolls. */}
          {footer && !confirming && <div className="journal-sheet-footer sticky bottom-0 z-10 mt-auto flex flex-col gap-2 border-t border-line bg-surface px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 md:px-7">{footer}</div>}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/**
 * A screen: Back (contextual, with a fixed parent as the fallback), a short label above the title,
 * the title, an optional action, then the content. `width` keeps forms and reading comfortable:
 * "form" 560px, "page" 720px (the default), "wide" 1120px for dashboards.
 */
export function Screen({ title, children, back, action, eyebrow, width = "page", bare = false, subtitle, tabs, section }: { title: string; children: ReactNode; back?: string; action?: ReactNode; eyebrow?: ReactNode; width?: "form" | "page" | "wide"; bare?: boolean; subtitle?: ReactNode; tabs?: ReactNode; section?: string }) {
  return (
    <main className={cx(
      "mx-auto flex min-h-dvh w-full flex-col gap-5 px-4 pb-32 pt-5 md:px-8 md:pb-16 md:pt-10",
      width === "form" ? "max-w-[38rem]" : width === "wide" ? "max-w-[76rem] lg:px-12" : "max-w-[49rem]",
    )}>
      {!bare && <header className="flex flex-col gap-2">
        {back && <BackLink fallback={back} />}
        {eyebrow && <p className="t-label">{eyebrow}</p>}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <div className="flex flex-col gap-1">
            <h1 className="t-headline">{title}</h1>
            {subtitle && <p className="text-[1rem] text-ink-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
        {tabs && <div className="mt-2">{tabs}</div>}
        {section && <h2 className="sr-only">{section}</h2>}
      </header>}
      {children}
    </main>
  );
}

/** A figure in a small card (design v3): label, number, a short note. Numbers appear at once (no count-up). */
export function StatTile({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-[20px] bg-surface p-4 shadow-card">
      <span className="text-[0.875rem] font-medium leading-5 text-ink-muted">{label}</span>
      <span className="font-display text-[1.75rem] font-bold leading-8 tabular">{value}</span>
      {note && <span className="t-caption">{note}</span>}
    </div>
  );
}

/** While a screen loads: a skeleton of the page (cards with lines), never a blank screen or a spinner. */
export function Loading({ what = "Loading" }: { what?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">{what}…</span>
      <div aria-hidden className="flex flex-col gap-4 rounded-lg bg-surface p-5 shadow-card md:p-6">
        <div className="skeleton h-5 w-2/5" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-11 w-full" />
      </div>
      <div aria-hidden className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-5 shadow-card"><div className="skeleton h-9 w-9" /><div className="skeleton h-4 w-3/5" /></div>
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-5 shadow-card"><div className="skeleton h-9 w-9" /><div className="skeleton h-4 w-3/5" /></div>
      </div>
      <div aria-hidden className="flex flex-col gap-3 rounded-lg bg-surface p-5 shadow-card md:p-6">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-4 w-3/5" />
      </div>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiFailure | null; onRetry?: () => void }) {
  const offline = error?.code === "NETWORK";
  // A feature this version does not offer (invited beta): trying again cannot help, so no retry.
  if (error?.code === "NOT_AVAILABLE") {
    return (
      <Card className="flex flex-col gap-3">
        <p className="t-body-strong">Not available</p>
        <Caption>{error.message}</Caption>
        <Link href="/today" className="font-semibold">Go to Today</Link>
      </Card>
    );
  }
  return (
    <Card className="flex flex-col gap-3">
      <p className="t-body-strong">{offline ? "Connection lost" : "This didn't load"}</p>
      <Caption>{offline ? "Check your connection and try again. Nothing was changed." : error?.message ?? "Something went wrong."}</Caption>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-2 px-6 py-7 text-center">
      <CatTile cat="none" size={44} />
      <p className="t-body-strong pt-1">{title}</p>
      {children && <Caption className="max-w-[34ch]">{children}</Caption>}
    </Card>
  );
}

export function saveActionLabel(save: { state: SaveState; error: ApiFailure | null }, label: string): string {
  if (save.state === "saving") return "Saving…";
  if (save.state === "error" && save.error?.code !== "AMBIGUOUS_TIME" && save.error?.code !== "REVISION_CONFLICT") return "Retry";
  return label;
}

/**
 * Honest save feedback: Saving… → Saved, an error with retry, or "Check save status" when the reply was lost.
 * `quiet`: beside a SaveButton, which already shows working and done and offers "Check save status", only the
 * failure and lost-reply explanations are shown (under the id, so the button can point to them).
 */
export function SaveStatus({ state, error, onCheck, quiet = false, id }: { state: SaveState; error: ApiFailure | null; onCheck?: () => void; quiet?: boolean; id?: string }) {
  if (state === "idle" || (quiet && (state === "saving" || state === "saved"))) return null;
  return (
    <div id={id} role={state === "error" ? "alert" : "status"} aria-live={state === "error" ? "assertive" : "polite"} className={cx("flex flex-col gap-2", state === "error" && "rounded-sm border border-alert-edge bg-alert-tint p-3")}>
      {state === "saving" && <p className="t-caption flex items-center gap-1.5"><LoaderCircle size={14} strokeWidth={2.4} className="animate-spin" aria-hidden />Saving…</p>}
      {state === "saved" && <p className="rise-in t-caption flex items-center gap-1.5 font-semibold text-brand-text"><Check size={15} strokeWidth={2.8} aria-hidden />Saved</p>}
      {state === "error" && <p className="t-caption text-ink">{error && error.status < 500 && error.status >= 400 ? error.message : "Couldn’t save. Try again."}</p>}
      {state === "unknown" && (
        <>
          <p className="t-caption text-ink">Connection lost. We can&apos;t tell yet whether this was saved.{quiet ? " Check save status asks without saving twice." : ""}</p>
          {onCheck && !quiet && <Button variant="secondary" onClick={onCheck}>Check save status</Button>}
        </>
      )}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="t-body-strong">{label}</span>
      {children}
      {hint && <span className="t-caption">{hint}</span>}
    </label>
  );
}

export const inputClass = "min-h-12 w-full rounded-[14px] border border-control bg-surface px-3.5 text-ink placeholder:text-ink-muted focus:border-brand";

/**
 * A choice among a few short options. Up to four short labels: a track with a sliding raised segment (design v3,
 * Motion layout; off with Reduce motion). Longer lists fall back to tiles. Nothing is chosen until tapped.
 */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T | null; onChange: (v: T) => void; options: Array<{ value: T; label: string }>; label: string }) {
  const id = useId();
  const track = options.length <= 4 && options.every((o) => o.label.length <= 18);
  if (!track) {
    return (
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o.value} role="radio" selected={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Chip>)}
      </div>
    );
  }
  return (
    // Wraps onto a second row when the words don't fit (200% zoom, larger text) instead of running off the screen.
    <div role="radiogroup" aria-label={label} className="flex min-h-11 flex-wrap gap-0.5 rounded-[1.375rem] bg-subtle p-[3px]">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={cx("relative min-h-[2.375rem] flex-auto whitespace-nowrap rounded-pill px-3 text-[0.875rem] font-semibold", on ? "text-ink" : "text-ink-muted hover:text-ink")}>
            {on && <m.span layoutId={`seg-${id}`} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="absolute inset-0 rounded-pill bg-surface shadow-card" />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * D47 (owner, 10 Dec 2026): the fixed safety note shown whenever symptoms or warning signs are logged.
 * It is the same for everyone and for every answer, including no answer: it never rates symptoms,
 * never reassures and never depends on what was chosen. Calm colours, so it reads as information.
 */
export function SafetyNote({ country }: { country: string | null | undefined }) {
  const [before, after] = SAFETY_REFERENCE.split(HELP_LINK_TEXT);
  return (
    <div className="flex flex-col gap-2 rounded-[16px] border border-line bg-subtle p-4" role="note" aria-label="Safety information" data-testid="safety-note">
      <p className="flex items-start gap-2 font-semibold text-ink"><Phone {...ICON} className="mt-0.5 shrink-0" aria-hidden />{emergencyLine(country)}</p>
      <p className="t-caption text-ink">{before}<Link href="/help">{HELP_LINK_TEXT}</Link>{after}</p>
    </div>
  );
}
