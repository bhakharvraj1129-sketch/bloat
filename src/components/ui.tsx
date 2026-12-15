"use client";
import { Drawer } from "vaul";
import { m } from "motion/react";
import Link from "next/link";
import { Phone } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import type { ApiFailure } from "@/lib/client/api";
import { question } from "@/lib/registry";
import { emergencyLine, HELP_LINK_TEXT, SAFETY_REFERENCE } from "@/lib/wording";
import type { SaveState } from "@/lib/client/hooks";
import { openSheet, rememberOpener, returnFocus, useUnsavedGuard } from "@/lib/client/nav";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { DUR, EASE_OUT } from "@/lib/motion";
import { motion as silver } from "@/lib/silver/motion";
import { SIcon } from "./silver/art";
import { BackLink } from "./nav";
import { CatTile } from "./cat";

const PRESS = { duration: DUR.press, ease: EASE_OUT } as const;

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
export { cx };

/** Lucide icons where the reference has no icon of its own: the reference's size and stroke (20px, 1.7). */
export const ICON = { size: 20, strokeWidth: 1.7 } as const;

/** A tick that draws itself in 150ms when it appears (the reference's trace()). */
export function DrawnCheck({ size = 15, className }: { size?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { silver.trace(ref.current); }, []);
  return <span ref={ref} className={cx("inline-grid shrink-0", className)}><SIcon name="check" size={size} /></span>;
}

/** The reference's loading arc, turning while a save or check is in flight. */
export function Spinner({ size = 17 }: { size?: number }) {
  return <SIcon name="loading" size={size} className="shrink-0 animate-spin" />;
}

/**
 * The sliding black marker of the reference's segmented control and strength scale: it sits under the chosen button
 * and slides from the old one to the new one in 180ms. Hidden until something is chosen.
 */
export function Slider({ index, count }: { index: number; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef<number>(index);
  useLayoutEffect(() => {
    const old = prev.current;
    prev.current = index;
    const el = ref.current;
    if (!el || index < 0) return;
    if (old < 0) silver.fade(el, 150);
    else if (old !== index) silver.fx(el, [{ transform: `translateX(${old * 100}%)` }, { transform: `translateX(${index * 100}%)` }], 180);
  }, [index]);
  if (index < 0) return null;
  return <div ref={ref} aria-hidden className="s-slider" style={{ width: `calc((100% - 6px) / ${count})`, transform: `translateX(${index * 100}%)` }} />;
}

type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: "lg" | "md"; full?: boolean; busy?: boolean };

// Silver buttons (the reference's .mainbtn: 52px, radius 13, 17px medium; black, or white with a hairline border).
const buttonBase = "s-mainbtn no-underline disabled:cursor-not-allowed";
const buttonTone: Record<ButtonVariant, string> = {
  primary: "s-black",
  secondary: "s-white",
  quiet: "border border-transparent bg-transparent text-ink hover:bg-[var(--s-hover)]",
  danger: "border border-alert-edge bg-alert-tint text-alert hover:border-alert",
};

export function Button({ variant = "primary", size = "md", full = true, busy, className, children, type, ...rest }: ButtonProps) {
  const reduced = useReduceMotion();
  const working = busy ?? (rest["aria-busy"] === true || (typeof children === "string" && /^(Saving|Checking|Signing|Deleting|Sending|Loading|Creating|Opening|Keeping).*…$/.test(children)));
  return (
    <m.button data-motion-press {...(rest as Pick<React.ComponentProps<typeof m.button>, keyof typeof rest>)} type={type} whileTap={rest.disabled || reduced ? undefined : { scale: .97 }} transition={PRESS} aria-busy={working || rest["aria-busy"] || undefined}
      className={cx(buttonBase, "app-button select-none", size === "lg" && "!min-h-[55px] !text-base", full ? "w-full" : "!w-auto px-7", buttonTone[variant], className)}>
      {working && <Spinner />}
      {children}
    </m.button>
  );
}

export function LinkButton({ href, children, variant = "primary", className }: { href: string; children: ReactNode; variant?: Exclude<ButtonVariant, "danger">; className?: string }) {
  return <Link href={href} data-press className={cx(buttonBase, buttonTone[variant], className)}>{children}</Link>;
}

export function IconButton({ className, children, type = "button", ...rest }: ComponentProps<"button">) {
  return <button {...rest} type={type} className={cx("app-icon-control shrink-0", className)}>{children}</button>;
}

export function Card({ children, className, as: Tag = "div", "aria-labelledby": labelledBy }: { children: ReactNode; className?: string; as?: "div" | "section" | "li"; "aria-labelledby"?: string }) {
  return <Tag aria-labelledby={labelledBy} className={cx("s-card md:p-6", className)}>{children}</Tag>;
}

export function Label({ children, className, id, heading = false }: { children: ReactNode; className?: string; id?: string; heading?: boolean }) {
  // heading: the label names a section of the screen, so it is a real heading (same look).
  return heading ? <h2 id={id} className={cx("t-section", className)}>{children}</h2> : <p id={id} className={cx("t-label", className)}>{children}</p>;
}

export function Caption({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("t-caption", className)}>{children}</p>;
}

type ChipProps = { selected?: boolean; onClick?: () => void; children: ReactNode; tone?: "brand" | "alert"; disabled?: boolean; role?: "checkbox" | "radio"; title?: string };

/**
 * A selectable option (the reference's .chip): a hairline box that takes an ink border and a drawn tick when chosen.
 * Selection is shown with the tick, the border and its state, never by colour alone. Warning signs use the alert tone.
 */
export function Chip({ selected = false, onClick, children, tone = "brand", disabled, role = "checkbox", title }: ChipProps) {
  const reduced = useReduceMotion();
  return (
    <m.button data-motion-press whileTap={disabled || reduced ? undefined : { scale: .97 }} transition={PRESS}
      type="button" role={role} aria-checked={selected} disabled={disabled} onClick={onClick} title={title} data-tone={tone}
      className={cx("s-chip select-none", disabled && !selected && "cursor-not-allowed text-ink-muted")}
    >
      {selected && <DrawnCheck />}
      <span>{children}</span>
    </m.button>
  );
}

export function ChipGroup({ label, children, labelledBy, layout = "wrap" }: { label?: string; children: ReactNode; labelledBy?: string; layout?: "wrap" | "grid" }) {
  return <div role="group" aria-label={label} aria-labelledby={labelledBy} className={layout === "grid" ? "grid grid-cols-2 gap-[7px] [&>button]:w-full" : "s-chips"}>{children}</div>;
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

/**
 * The round score badge (the reference's .numtag): the number in a white circle with a grey hairline; dashed while the
 * day is still provisional. The number is always printed; an unknown score is "–", never 0.
 */
export function ScoreBadge({ value, size = "md", unknown = false, label, provisional = false }: { value: number | null; size?: "xs" | "sm" | "md" | "lg"; unknown?: boolean; label?: string; provisional?: boolean }) {
  const dims = size === "lg" ? "s-lg" : size === "xs" ? "!h-6 !w-6 !text-[0.6875rem]" : "";
  return (
    <span aria-label={label} className={cx("s-numtag tabular", dims, provisional && "s-dashed")}>
      {unknown || value === null ? "–" : value}
    </span>
  );
}

const EP01_ANCHORS = (question("EP-01").input.anchors ?? {}) as Record<string, string>;

/**
 * Strength 1–10 (EP-01), Silver: the reference's scale, ten numbers on a grey track with a black marker that slides to
 * the chosen one. The ends carry the question's own anchors. It is the person's own sense, not a danger scale.
 */
export function StrengthScale({ value, onChange, min = 1, name }: { value: number | null; onChange: (n: number) => void; min?: 0 | 1; name: string }) {
  const numbers = Array.from({ length: 10 }, (_, i) => i + 1);
  return (
    <div className="flex flex-col">
      <div role="radiogroup" aria-label={name} className="flex flex-col gap-2">
        {min === 0 && (
          <button type="button" role="radio" aria-checked={value === 0} onClick={() => onChange(0)} className="s-chip w-full justify-center">
            {value === 0 && <DrawnCheck />}0 · No bloating
          </button>
        )}
        <div className="s-scale">
          <Slider index={value !== null && value > 0 ? value - 1 : -1} count={10} />
          {numbers.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}`} onClick={() => onChange(n)} className="tabular">
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="s-scalelabel"><span>{EP01_ANCHORS["1"]}</span><span className="text-right">{EP01_ANCHORS["10"]}</span></div>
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
  // The reference closes a dragged sheet past 85px; Vaul takes a share of the sheet's height, so it is worked out here.
  const [closeShare, setCloseShare] = useState(.25);
  useEffect(() => {
    if (!open || wide) return;
    const frame = requestAnimationFrame(() => { const h = content.current?.offsetHeight; if (h) setCloseShare(Math.min(.5, 85 / h)); });
    return () => cancelAnimationFrame(frame);
  }, [open, wide, focusStep]);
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
    <Drawer.Root open={open} onOpenChange={request} dismissible={!dirty && !busy} handleOnly repositionInputs={false} autoFocus direction={wide ? "right" : "bottom"} closeThreshold={closeShare}>
      <Drawer.Portal>
        <Drawer.Overlay className="s-veil fixed inset-0 z-40" />
        <Drawer.Content
          ref={content}
          data-log-drawer={focusStep ? "" : undefined}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            if (confirming && !busy) setConfirming(false);
            else request(false);
          }}
          // The content is the scroll container, so Vaul's swipe to close works on a scrolled page too.
          className={cx("s-sheet fixed z-50 flex flex-col overflow-y-auto scroll-pt-24 scroll-pb-6 !px-0 outline-none",
            wide ? "inset-y-0 right-0 h-full w-[460px] max-w-[92vw] !rounded-l-[29px] !rounded-tr-none" : "journal-mobile-sheet inset-x-0 mx-auto max-h-[91dvh] w-full max-w-lg !pb-[env(safe-area-inset-bottom)] md:max-w-xl")}
        >
          <div className="journal-sheet-title sticky top-0 z-10 bg-surface">
            {wide ? <div className="h-6" /> : <Drawer.Handle preventCycle className="s-vaul-grip" />}
            <div className="s-shead !mb-0 px-[22px] pb-[21px] md:px-7">
              <Drawer.Title ref={heading} tabIndex={focusStep ? -1 : undefined} className="t-title">{title}</Drawer.Title>
              <button type="button" className="s-round" disabled={busy} onClick={() => request(false)} aria-label="Close" title="Close">
                <SIcon name="close" size={17} />
              </button>
            </div>
          </div>
          {description ? <Drawer.Description className="px-[22px] t-caption md:px-7">{description}</Drawer.Description> : <Drawer.Description className="sr-only">{title}</Drawer.Description>}
          {confirming && (
            <div role="alert" className="rise-in mx-[22px] mt-2 flex flex-col gap-3 rounded-[18px] border border-line p-[17px] md:mx-7">
              <p className="t-body-strong">Close without saving?</p>
              <div className="flex flex-col gap-2">
                <Button variant="secondary" autoFocus onClick={() => setConfirming(false)}>Keep editing</Button>
                <Button variant="danger" onClick={() => { setConfirming(false); onOpenChange(false); }}>Close without saving</Button>
              </div>
            </div>
          )}
          {/* A new step of the same sheet rises 8px into place (the reference's rise when one sheet follows another). */}
          <m.div key={focusStep} initial={focusStep && !reduced ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.base, ease: EASE_OUT }} hidden={confirming} className={cx("flex flex-col gap-5 px-[22px] md:px-7", footer ? "pb-6" : "pb-[33px]")}>{children}</m.div>
          {/* The main action stays in reach at the bottom while a long sheet scrolls (an adaptation: the reference's sheets are short). */}
          {footer && !confirming && <div className="journal-sheet-footer sticky bottom-0 z-10 mt-auto flex flex-col gap-[9px] bg-surface px-[22px] pb-[max(env(safe-area-inset-bottom),33px)] pt-3 md:px-7">{footer}</div>}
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
      "s-screen mx-auto flex min-h-dvh w-full flex-col gap-[19px] px-[21px] pb-32 pt-[13px] md:px-8 md:pb-16 md:pt-10",
      width === "form" ? "max-w-[38rem]" : width === "wide" ? "max-w-[76rem] lg:px-12" : "max-w-[49rem]",
    )}>
      {!bare && <header className="flex flex-col">
        {back && <BackLink fallback={back} />}
        {eyebrow && <p className="t-label mb-1">{eyebrow}</p>}
        <div className="s-phead !mb-0 flex-wrap">
          <div className="min-w-0">
            <h1>{title}</h1>
            {subtitle && <small>{subtitle}</small>}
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

/** A figure on the reference's grey tile: the number, then its label, then a short note. */
export function StatTile({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="s-fig flex min-w-0 flex-col">
      <b className="tabular">{value}</b>
      <span>{label}</span>
      {note && <span className="t-caption mt-1 !whitespace-normal">{note}</span>}
    </div>
  );
}

/**
 * While a screen loads: the reference's grey cards (one tall, three short) with a light sweeping across each, 60ms
 * apart. Never a blank screen or a lone spinner. Reduce motion: the cards stay still.
 */
export function Loading({ what = "Loading" }: { what?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col">
      <span className="sr-only">{what}…</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} aria-hidden className={cx("s-loadcard", i === 0 && "s-tall")}><div className="s-shimmer" style={{ animationDelay: `${i * 60}ms` }} /></div>
      ))}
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
        <Link href="/today" className="s-plainlink">Go to Today</Link>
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
      <CatTile cat="none" size={47} />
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
      {state === "saving" && <p className="s-status">Saving…</p>}
      {state === "saved" && <p className="s-status fade-in"><DrawnCheck size={16} />Saved</p>}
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
    <label className="flex flex-col">
      <span className="s-label !mt-0">{label}</span>
      {children}
      {hint && <span className="t-caption mt-2">{hint}</span>}
    </label>
  );
}

/** The reference's .field: hairline box, radius 12, 16px text, an ink outline when focused. */
export const inputClass = "s-field min-h-12 placeholder:text-ink-muted";

/**
 * A choice among a few short options (the reference's .seg): a grey track with a black marker that slides to the
 * chosen option in 180ms. Longer lists fall back to chips. Nothing is chosen until tapped.
 */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T | null; onChange: (v: T) => void; options: Array<{ value: T; label: string }>; label: string }) {
  const track = options.length <= 4 && options.every((o) => o.label.length <= 18);
  if (!track) {
    return (
      <div role="radiogroup" aria-label={label} className="s-chips">
        {options.map((o) => <Chip key={o.value} role="radio" selected={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Chip>)}
      </div>
    );
  }
  return (
    <div role="radiogroup" aria-label={label} className="s-seg">
      <Slider index={options.findIndex((o) => o.value === value)} count={options.length} />
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className="min-w-0 whitespace-nowrap px-1">
          {o.label}
        </button>
      ))}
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
    <div className="flex flex-col gap-2 rounded-[18px] border border-line bg-subtle p-[17px]" role="note" aria-label="Safety information" data-testid="safety-note">
      <p className="flex items-start gap-2 font-semibold text-ink"><Phone {...ICON} className="mt-0.5 shrink-0" aria-hidden />{emergencyLine(country)}</p>
      <p className="t-caption text-ink">{before}<Link href="/help">{HELP_LINK_TEXT}</Link>{after}</p>
    </div>
  );
}
