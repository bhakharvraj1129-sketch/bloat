// Shared parts of the prototype, built on the vendored shadcn components (Radix, Vaul), Motion, Sonner and Lucide.
import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  AlertTriangle, ArrowLeft, Check, ChevronRight, Droplet, Dumbbell, Eye, EyeOff, Footprints, Info, LoaderCircle, MoonStar,
  Sparkles, Utensils, BookOpen, ClipboardCheck, FlaskConical, X, type LucideIcon,
} from "lucide-react";
import { DUR, EASE_OUT } from "@/lib/motion";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "../ui/drawer";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import type { SaveState } from "../data/store";

export const UiCtx = createContext<{ reduce: boolean; hideCharts: boolean; desktop: boolean; container: HTMLElement | null }>({ reduce: false, hideCharts: false, desktop: false, container: null });
export const useUi = () => useContext(UiCtx);
export const tween = (reduce: boolean, d: number = DUR.base) => ({ duration: reduce ? 0 : d, ease: EASE_OUT as unknown as [number, number, number, number] });

// ---------- Score marks: the app's fixed 0 to 10 ramp, the number always printed ----------
export const scoreFill = (n: number) => (n <= 0 ? "var(--card)" : n <= 3 ? "var(--s1)" : n <= 6 ? "var(--s2)" : n <= 8 ? "var(--s3)" : "var(--s4)");
export const scoreInk = (n: number) => (n <= 6 ? "var(--s-ink-low)" : "var(--s-ink-high)");
export const scoreRing = (n: number) => (n <= 3 ? "inset 0 0 0 1.25px var(--s-ring)" : "none");

export function ScoreDot({ value, kind = "score", size = 26, label }: { value: number | null; kind?: "score" | "unconfirmed" | "empty"; size?: number; label?: string }) {
  const base = "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tnum leading-none";
  const style = { width: size, height: size, fontSize: Math.round(size * 0.44) };
  if (kind === "empty") return <span className={cn(base, "border-[1.5px] border-hair bg-card")} style={style} aria-label={label ?? "Nothing logged"} />;
  if (value === null) return <span className={cn(base, "border-[1.5px] border-dashed border-ink-3/70 bg-card text-ink-3")} style={style} aria-label={label ?? "No score"}>?</span>;
  if (kind === "unconfirmed") return <span className={cn(base, "border-[1.5px] border-dashed border-ink-3 bg-card text-ink")} style={style} aria-label={label ?? `Highest logged ${value}, not yet confirmed`}>{value}</span>;
  return <span className={base} style={{ ...style, background: scoreFill(value), color: scoreInk(value), boxShadow: scoreRing(value) }} aria-label={label ?? `Bloat Score ${value}`}>{value}</span>;
}

// ---------- Category identity: colour marks the kind of record only, never a judgement ----------
export type Cat = "bloat" | "meal" | "move" | "bowel" | "exercise" | "review" | "pattern" | "learn" | "experiment" | "none";
const CAT: Record<Cat, { icon: LucideIcon | null; fg: string; bg: string }> = {
  bloat: { icon: null, fg: "text-brand-text", bg: "bg-brand-soft" },
  meal: { icon: Utensils, fg: "text-meal", bg: "bg-meal-soft" },
  move: { icon: Footprints, fg: "text-move", bg: "bg-move-soft" },
  exercise: { icon: Dumbbell, fg: "text-move", bg: "bg-move-soft" },
  bowel: { icon: Droplet, fg: "text-bowel", bg: "bg-bowel-soft" },
  review: { icon: ClipboardCheck, fg: "text-pattern", bg: "bg-pattern-soft" },
  pattern: { icon: Sparkles, fg: "text-pattern", bg: "bg-pattern-soft" },
  learn: { icon: BookOpen, fg: "text-brand-text", bg: "bg-brand-soft" },
  experiment: { icon: FlaskConical, fg: "text-pattern", bg: "bg-pattern-soft" },
  none: { icon: MoonStar, fg: "text-ink-2", bg: "bg-inset" },
};
export function Wave({ size = 20, className }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}><path d="M3 13c2.2-3.2 4.4-3.2 6.6 0s4.4 3.2 6.6 0 3.6-3 4.8-1.4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>;
}
export function CatIcon({ cat, size = 20 }: { cat: Cat; size?: number }) {
  const c = CAT[cat];
  const I = c.icon;
  return I ? <I size={size} strokeWidth={2.1} className={c.fg} aria-hidden /> : <Wave size={size} className={c.fg} />;
}
export function CatTile({ cat, size = 36 }: { cat: Cat; size?: number }) {
  return <span className={cn("inline-flex shrink-0 items-center justify-center rounded-[11px]", CAT[cat].bg)} style={{ width: size, height: size }}><CatIcon cat={cat} size={Math.round(size * 0.52)} /></span>;
}

// ---------- Buttons ----------
type BtnKind = "primary" | "secondary" | "outline" | "ghost" | "danger" | "ink";
const BTN: Record<BtnKind, string> = {
  primary: "bg-brand text-on-brand hover:brightness-[1.06]",
  ink: "bg-ink text-card hover:opacity-90",
  secondary: "bg-inset text-ink hover:bg-hair",
  outline: "bg-card text-ink ring-1 ring-edge hover:bg-inset",
  ghost: "bg-transparent text-brand-text hover:bg-brand-soft",
  danger: "bg-alert text-white hover:brightness-110",
};
export function Btn({ kind = "primary", size = "md", children, className, busy, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: BtnKind; size?: "sm" | "md" | "lg"; busy?: boolean }) {
  return (
    <button type="button" {...p} aria-busy={busy || undefined}
      className={cn("press inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold disabled:cursor-not-allowed disabled:opacity-45",
        size === "sm" ? "h-9 px-3.5 text-[14px]" : size === "lg" ? "h-[54px] px-6 text-[16.5px]" : "h-11 px-5 text-[15px]", BTN[kind], className)}>
      {busy && <LoaderCircle className="spin size-[18px]" aria-hidden />}{children}
    </button>
  );
}
export function IconBtn({ label, children, onClick, className }: { label: string; children: ReactNode; onClick?: () => void; className?: string }) {
  return <button type="button" aria-label={label} onClick={onClick} className={cn("press inline-flex size-10 items-center justify-center rounded-full bg-card text-ink-2 shadow-card hover:text-ink", className)}>{children}</button>;
}

// ---------- Surfaces ----------
export function Card({ children, className, as: As = "section", ...p }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" } & React.HTMLAttributes<HTMLElement>) {
  return <As {...p} className={cn("rounded-[20px] bg-card shadow-card", className)}>{children}</As>;
}
export function SectionHead({ title, desc, action, id }: { title: string; desc?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-1">
      <div className="flex items-baseline justify-between gap-3"><h2 id={id} className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>{action}</div>
      {desc && <p className="text-[14px] leading-5 text-ink-2">{desc}</p>}
    </div>
  );
}
export function LinkBtn({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <button type="button" onClick={onClick} className="press rounded-md text-[14.5px] font-semibold text-brand-text hover:underline">{children}</button>;
}

/** A diary row: tinted category tile, title, detail, value, chevron or action. Built on shadcn Item. */
export function Row({ cat, icon, title, sub, value, action, onClick, chevron, className, fresh, selected, ariaLabel }: {
  cat?: Cat; icon?: ReactNode; title: ReactNode; sub?: ReactNode; value?: ReactNode; action?: ReactNode; onClick?: () => void; chevron?: boolean; className?: string; fresh?: boolean; selected?: boolean; ariaLabel?: string;
}) {
  const body = (
    <>
      {(cat || icon) && <ItemMedia className="shrink-0">{icon ?? <CatTile cat={cat!} />}</ItemMedia>}
      <ItemContent className="min-w-0 gap-0.5">
        <ItemTitle className="line-clamp-none text-[15.5px] font-semibold leading-5 text-ink">{title}</ItemTitle>
        {sub && <ItemDescription className="line-clamp-2 text-[13.5px] leading-[18px] text-ink-2">{sub}</ItemDescription>}
      </ItemContent>
      {(value || action || chevron) && (
        <ItemActions className="shrink-0 gap-2">
          {value && <span className="text-[14.5px] font-medium text-ink-2 tnum">{value}</span>}
          {action}
          {chevron && <ChevronRight className="size-[18px] text-ink-3" aria-hidden />}
        </ItemActions>
      )}
    </>
  );
  const cls = cn("min-h-[58px] flex-nowrap gap-3 rounded-[16px] border-0 bg-card px-3.5 py-2.5 text-left shadow-card", selected && "ring-2 ring-brand", fresh && "fresh", className);
  return onClick ? <Item asChild className={cn(cls, "press hover:bg-inset/60")}><button type="button" onClick={onClick} aria-label={ariaLabel}>{body}</button></Item> : <Item className={cls}>{body}</Item>;
}
export function Group({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-2", className)}>{children}</div>;
}

// ---------- Notices ----------
export function Notice({ kind = "info", title, children, action }: { kind?: "info" | "alert" | "sim" | "ok"; title?: ReactNode; children?: ReactNode; action?: ReactNode }) {
  const tone = kind === "alert" ? "bg-alert-soft text-ink" : kind === "sim" ? "bg-sim-soft text-ink" : kind === "ok" ? "bg-brand-soft text-ink" : "bg-inset text-ink";
  const Icon = kind === "alert" ? AlertTriangle : kind === "ok" ? Check : Info;
  return (
    <div role={kind === "alert" ? "alert" : undefined} className={cn("flex gap-3 rounded-[16px] px-3.5 py-3", tone)}>
      <Icon className={cn("mt-0.5 size-[18px] shrink-0", kind === "alert" ? "text-alert" : kind === "sim" ? "text-sim" : kind === "ok" ? "text-brand-text" : "text-ink-2")} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-[14px] leading-5">{title && <p className="font-semibold">{title}</p>}{children && <div className="text-ink-2">{children}</div>}{action && <div className="pt-1">{action}</div>}</div>
    </div>
  );
}
export function SimTag({ children = "Simulated" }: { children?: ReactNode }) {
  return <span className="inline-flex items-center gap-1 rounded-full bg-sim-soft px-2 py-0.5 text-[11.5px] font-semibold text-sim">{children}</span>;
}
export function Empty({ cat = "none", title, children, action }: { cat?: Cat; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-2 px-6 py-7 text-center">
      <CatTile cat={cat} size={44} />
      <p className="pt-1 text-[16px] font-semibold">{title}</p>
      {children && <div className="max-w-[34ch] text-[14px] leading-5 text-ink-2">{children}</div>}
      {action && <div className="pt-2">{action}</div>}
    </Card>
  );
}
export function Skeleton({ className }: { className?: string }) { return <div className={cn("skeleton", className)} aria-hidden />; }

// ---------- Choices: shadcn Toggle Group, single or multiple. Tapping the chosen one again clears it. ----------
export function Choice({ label, value, onChange, options, cols = 2, id, hint }: { label: string; value: string | null; onChange: (v: string | null) => void; options: { value: string; label: string }[]; cols?: 1 | 2 | 3; id?: string; hint?: string }) {
  return (
    <fieldset className="flex flex-col gap-2" id={id}>
      <legend className="mb-2 text-[15px] font-semibold">{label}{hint && <span className="font-normal text-ink-3"> {hint}</span>}</legend>
      <ToggleGroup type="single" value={value ?? ""} onValueChange={(v) => onChange(v || null)} aria-label={label}
        className={cn("grid w-full gap-2", cols === 1 ? "grid-cols-1" : cols === 3 ? "grid-cols-3" : "grid-cols-2")} spacing={2}>
        {options.map((o) => (
          <ToggleGroupItem key={o.value} value={o.value} aria-label={o.label}
            className="press h-auto min-h-[48px] w-full justify-start whitespace-normal rounded-[14px] bg-card px-3.5 py-2 text-left text-[15px] font-medium text-ink ring-1 ring-edge data-[state=on]:bg-brand data-[state=on]:text-on-brand data-[state=on]:ring-brand hover:bg-inset data-[state=on]:hover:bg-brand">
            <span className="flex w-full items-center justify-between gap-2"><span>{o.label}</span><Check className="size-4 shrink-0 opacity-0 [[data-state=on]_&]:opacity-100" aria-hidden /></span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </fieldset>
  );
}
export function Multi({ label, value, onChange, options, hint, max }: { label: string; value: string[]; onChange: (v: string[]) => void; options: { value: string; label: string }[]; hint?: string; max?: number }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[15px] font-semibold">{label}{hint && <span className="font-normal text-ink-3"> {hint}</span>}</legend>
      <ToggleGroup type="multiple" value={value} onValueChange={(v) => onChange(max && v.length > max ? value : v)} aria-label={label} className="flex w-full flex-wrap justify-start gap-2" spacing={2}>
        {options.map((o) => (
          <ToggleGroupItem key={o.value} value={o.value} aria-label={o.label}
            className="press h-10 rounded-full bg-card px-3.5 text-[14.5px] font-medium text-ink ring-1 ring-edge data-[state=on]:bg-brand-soft data-[state=on]:text-brand-text data-[state=on]:ring-brand hover:bg-inset">
            <Check className="hidden size-4 [[data-state=on]_&]:inline" aria-hidden />{o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </fieldset>
  );
}
/** Segmented control: a sliding raised segment (Motion layout), like Apple Health's period picker. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; className?: string }) {
  const { reduce } = useUi();
  const group = `seg-${useId()}`;
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex h-[38px] gap-0.5 rounded-full bg-inset p-[3px]", className)}
      onKeyDown={(e) => { const i = options.findIndex((o) => o.value === value); if (e.key === "ArrowRight") onChange(options[Math.min(options.length - 1, i + 1)]!.value); if (e.key === "ArrowLeft") onChange(options[Math.max(0, i - 1)]!.value); }}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}
          className={cn("relative flex-1 whitespace-nowrap rounded-full px-2 text-[13px] font-semibold", o.value === value ? "text-ink" : "text-ink-2 hover:text-ink")}>
          {o.value === value && <motion.span layoutId={group} transition={tween(reduce)} className="absolute inset-0 rounded-full bg-card shadow-card" />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

// ---------- Fields (shadcn Field and Input styling, React state) ----------
export function TextField({ label, id, value, onChange, type = "text", autoComplete, message, hint, readOnly, inputMode, placeholder }: {
  label: string; id: string; value: string; onChange: (v: string) => void; type?: string; autoComplete?: string; message?: string | null; hint?: string; readOnly?: boolean; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14.5px] font-semibold">{label}</label>
      <input id={id} name={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} readOnly={readOnly} inputMode={inputMode} placeholder={placeholder}
        aria-invalid={message ? true : undefined} aria-describedby={message ? `${id}-msg` : hint ? `${id}-hint` : undefined}
        className={cn("h-12 rounded-[14px] bg-card px-3.5 text-[16px] text-ink ring-1 ring-edge outline-none focus:ring-2 focus:ring-brand", readOnly && "bg-inset text-ink-2", message && "ring-ink")} />
      {hint && !message && <p id={`${id}-hint`} className="text-[13px] text-ink-2">{hint}</p>}
      {message && <FieldMessage id={`${id}-msg`}>{message}</FieldMessage>}
    </div>
  );
}
export function FieldMessage({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} className="flex items-start gap-1.5 text-[13.5px] font-medium text-ink"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{children}</p>;
}
export function PasswordField({ label = "Password", id, value, onChange, autoComplete, message, hint, action }: { label?: string; id: string; value: string; onChange: (v: string) => void; autoComplete: string; message?: string | null; hint?: string; action?: ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between"><label htmlFor={id} className="text-[14.5px] font-semibold">{label}</label>{action}</div>
      <div className="relative">
        <input id={id} name={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete}
          aria-invalid={message ? true : undefined} aria-describedby={message ? `${id}-msg` : hint ? `${id}-hint` : undefined}
          className={cn("h-12 w-full rounded-[14px] bg-card pl-3.5 pr-12 text-[16px] text-ink ring-1 ring-edge outline-none focus:ring-2 focus:ring-brand", message && "ring-ink")} />
        <button type="button" onClick={() => setShow((x) => !x)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
          className="press absolute right-1.5 top-1.5 inline-flex size-9 items-center justify-center rounded-full text-ink-2 hover:bg-inset">{show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}</button>
      </div>
      {hint && !message && <p id={`${id}-hint`} className="text-[13px] text-ink-2">{hint}</p>}
      {message && <FieldMessage id={`${id}-msg`}>{message}</FieldMessage>}
    </div>
  );
}

// ---------- Screen header ----------
export function ScreenHead({ title, sub, back, actions, big }: { title: string; sub?: ReactNode; back?: () => void; actions?: ReactNode; big?: boolean }) {
  return (
    <header className="flex flex-col gap-1 px-4 pb-2 pt-4">
      <div className="flex min-h-10 items-center justify-between gap-2">
        {back ? <IconBtn label="Back" onClick={back}><ArrowLeft className="size-5" /></IconBtn> : <span />}
        <div className="flex items-center gap-2">{actions}</div>
      </div>
      <h1 className={cn("display font-bold text-ink", big ? "text-[30px] leading-[36px]" : "text-[26px] leading-[32px]")}>{title}</h1>
      {sub && <p className="text-[14.5px] text-ink-2">{sub}</p>}
    </header>
  );
}

// ---------- Save feedback: a toast only after the server answers ----------
export const savedToast = (msg: string) => toast.custom(() => (
  <div className="app-toast flex w-[356px] justify-center"><div role="status" className="flex items-center gap-2.5 rounded-full bg-ink py-2.5 pl-3 pr-4 text-[15px] font-semibold text-card shadow-float">
    <span className="inline-flex size-6 items-center justify-center rounded-full bg-card/20"><Check className="size-4" strokeWidth={3} aria-hidden /></span>{msg}
  </div></div>
), { duration: 3000 });
export const noteToast = (msg: string) => toast.custom(() => (
  <div className="app-toast flex w-[356px] justify-center"><div role="status" className="flex items-center gap-2.5 rounded-full bg-card py-2.5 pl-3 pr-4 text-[14.5px] font-medium text-ink shadow-float ring-1 ring-edge">
    <Info className="size-[18px] text-ink-2" aria-hidden />{msg}
  </div></div>
), { duration: 2600 });

/** The status line and main button at the foot of a sheet or form. */
export function SaveBar({ state, onSave, onCheck, label = "Save", disabled, savingLabel = "Saving…", note }: { state: SaveState; onSave: () => void; onCheck: () => void; label?: string; disabled?: boolean; savingLabel?: string; note?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {state === "unknown" && <Status key="u" kind="alert" text="Connection lost. We can't tell yet whether this was saved." action={<Btn kind="outline" size="sm" onClick={onCheck}>Check save status</Btn>} />}
        {state === "checking" && <Status key="c" text="Checking…" spin />}
        {state === "failed" && <Status key="f" kind="alert" text="Nothing was saved. Try again." />}
      </AnimatePresence>
      {state !== "unknown" && state !== "checking" && (
        <Btn size="lg" className="w-full" onClick={onSave} disabled={disabled || state === "pending"} busy={state === "pending"}>{state === "pending" ? savingLabel : label}</Btn>
      )}
      {note && state === "idle" && <p className="text-center text-[13px] text-ink-2">{note}</p>}
    </div>
  );
}
function Status({ text, kind, action, spin }: { text: string; kind?: "alert"; action?: ReactNode; spin?: boolean }) {
  const { reduce } = useUi();
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={tween(reduce, DUR.fast)}
      role={kind === "alert" ? "alert" : "status"} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] px-3.5 py-2.5 text-[14px] font-medium", kind === "alert" ? "bg-alert-soft" : "bg-inset")}>
      {spin ? <LoaderCircle className="spin size-4 text-ink-2" /> : kind === "alert" ? <AlertTriangle className="size-4 text-alert" /> : null}<span className="flex-1">{text}</span>{action}
    </motion.div>
  );
}

// ---------- Sheet: a Vaul drawer (bottom on phones, right side on computers) that guards unsaved input ----------
export function Sheet({ open, title, desc, onClose, dirty, busy, children, footer, wide }: { open: boolean; title: string; desc?: string; onClose: () => void; dirty: boolean; busy: boolean; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const { desktop, container } = useUi();
  const [confirmingRaw, setConfirming] = useState(false);
  const confirming = open && confirmingRaw;
  const dragY = useRef<number | null>(null);
  const closeNow = () => { setConfirming(false); onClose(); };
  const request = () => { if (busy) return; if (dirty) setConfirming(true); else closeNow(); };
  return (
    <Drawer open={open} onOpenChange={(o) => { if (!o) closeNow(); }} dismissible={!dirty && !busy} container={container} repositionInputs={false} direction={desktop ? "right" : "bottom"}>
      <DrawerContent
        onEscapeKeyDown={(e) => { if (dirty || busy) { e.preventDefault(); request(); } }}
        onPointerDownOutside={(e) => { if (dirty || busy) { e.preventDefault(); request(); } }}
        className={cn("app-sheet overflow-y-auto overscroll-contain border-0 bg-card text-ink",
          desktop ? cn("data-[vaul-drawer-direction=right]:w-[460px] data-[vaul-drawer-direction=right]:sm:max-w-none rounded-l-[24px]", wide && "data-[vaul-drawer-direction=right]:w-[560px]") : "max-h-[92%] rounded-t-[26px] data-[vaul-drawer-direction=bottom]:max-h-[92%]")}>
        <div onPointerDown={(e) => { dragY.current = e.clientY; if (dirty && !busy && !(e.target as HTMLElement).closest("button")) e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (dragY.current !== null && dirty && !busy && e.clientY - dragY.current > 36) { dragY.current = null; setConfirming(true); } }}
          onPointerUp={(e) => { dragY.current = null; if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
          className="sticky top-0 z-10 flex items-start justify-between gap-3 bg-card px-5 pb-2 pt-3" style={{ touchAction: "none" }}>
          <div className="min-w-0 pt-1">
            <DrawerTitle className="display text-[22px] font-bold leading-7">{title}</DrawerTitle>
            {desc ? <DrawerDescription className="text-[14px] text-ink-2">{desc}</DrawerDescription> : <DrawerDescription className="sr-only">{title}</DrawerDescription>}
          </div>
          <button type="button" onClick={request} aria-label="Close" className="press mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-inset text-ink-2 hover:text-ink"><X className="size-[18px]" /></button>
        </div>
        <div className="flex flex-col gap-6 px-5 pb-4 pt-2">
          {confirming ? (
            <div role="alertdialog" aria-label="Close without saving?" className="flex flex-col gap-3 rounded-[18px] bg-inset p-4">
              <p className="text-[16px] font-semibold">Close without saving?</p>
              <p className="text-[14px] text-ink-2">What you entered here hasn&apos;t been saved yet.</p>
              <div className="flex flex-col gap-2 pt-1">
                <Btn kind="outline" onClick={() => setConfirming(false)} autoFocus>Keep editing</Btn>
                <Btn kind="danger" onClick={closeNow}>Close without saving</Btn>
              </div>
            </div>
          ) : children}
        </div>
        {footer && !confirming && <div className="sticky bottom-0 z-10 mt-auto border-t border-hair bg-card px-5 pb-5 pt-3">{footer}</div>}
      </DrawerContent>
    </Drawer>
  );
}

/** A label and value pair, like Apple Health's detail rows. */
export function KV({ k, v }: { k: ReactNode; v: ReactNode }) {
  return <div className="flex items-baseline justify-between gap-3 py-2 text-[14.5px]"><span className="text-ink-2">{k}</span><span className="text-right font-medium tnum">{v}</span></div>;
}
export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "brand" | "pattern" | "alert" | "dashed" }) {
  const t = tone === "brand" ? "bg-brand-soft text-brand-text" : tone === "pattern" ? "bg-pattern-soft text-pattern" : tone === "alert" ? "bg-alert-soft text-alert" : tone === "dashed" ? "border border-dashed border-ink-3 text-ink-2" : "bg-inset text-ink-2";
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-semibold", t)}>{children}</span>;
}
