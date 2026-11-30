import Link from "next/link";
import type { ReactNode } from "react";
import { INTENDED_USE, TAGLINE } from "@/lib/wording";
import { BackLink } from "./nav";
import { PublicMenu, type PublicLink } from "./public-menu";
import { Logo } from "./logo";
import { Glide } from "./glide";
import { HeaderScroll } from "./landing/scroll-ui";

const HEADER_LINKS: PublicLink[] = [
  { href: "/how-bloat-works", label: "How it works" },
  { href: "/privacy", label: "Privacy" },
  { href: "/about", label: "About" },
];
const ALL_LINKS: PublicLink[] = [
  ...HEADER_LINKS,
  { href: "/help", label: "When to get medical help" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
];
const SIGN_IN: PublicLink = { href: "/sign-in", label: "Sign in" };

export function Wordmark({ className = "" }: { className?: string }) {
  return <Logo className={className} />;
}

/** The public header: name, the main public pages and Sign in. On phones they move into a menu.
 *  Once the page scrolls it floats as a rounded pill (globals.css, .site-header). */
export function PublicHeader() {
  return (
    <header id="site-header" className="site-header sticky top-0 z-20 border-b border-line bg-ground/95 backdrop-blur">
      <HeaderScroll />
      <div className="site-header-bar mx-auto flex max-w-[76rem] items-center gap-6 px-5 py-4 md:px-8 lg:px-12">
        <Link href="/" className="no-underline" aria-label="Bloat Buddy, home"><Wordmark /></Link>
        <nav aria-label="Site" className="ml-auto hidden items-center gap-7 text-[0.9375rem] md:flex">
          {HEADER_LINKS.map((l) => <Link key={l.href} href={l.href} className="no-underline hover:underline">{l.label}</Link>)}
          <Link href={SIGN_IN.href} className="inline-flex min-h-11 items-center rounded-sm bg-brand px-5 font-semibold text-on-brand no-underline hover:opacity-90">{SIGN_IN.label}</Link>
        </nav>
        <div className="ml-auto md:hidden"><PublicMenu links={ALL_LINKS} signIn={SIGN_IN} /></div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[76rem] flex-col gap-5 px-5 py-10 md:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Wordmark className="mr-4" />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
            <Link href="/about">About</Link>
            <Link href="/how-bloat-works">How Bloat Buddy works</Link>
            <Link href="/help">When to get medical help</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
        <p className="t-caption max-w-3xl">{INTENDED_USE}</p>
      </div>
    </footer>
  );
}

/** A public reading page: header, a 720px column with Back, label and title, then the footer. */
export function PublicPage({ title, eyebrow, back = "/", children }: { title: string; eyebrow?: string; back?: string | null; children: ReactNode }) {
  return (
    <>
      <PublicHeader />
      <Glide>
        <main className="mx-auto flex w-full max-w-[49rem] flex-col gap-6 px-5 pb-16 pt-8 md:px-8 md:pt-14">
          {back && <BackLink fallback={back} />}
          <div className="flex flex-col gap-3">
            {eyebrow && <p className="t-label">{eyebrow}</p>}
            <h1 className="t-headline">{title}</h1>
          </div>
          {children}
        </main>
      </Glide>
      <PublicFooter />
    </>
  );
}

/** A centred card for sign-in, country and similar single-task screens. */
export function AuthPage({ title, eyebrow, back, children, foot }: { title: string; eyebrow?: string; back?: string; children: ReactNode; foot?: ReactNode }) {
  // Design v3 (D43): the title above one card with the form; on a computer a calm side panel sits beside it.
  return (
    <>
      <PublicHeader />
      <main className="mx-auto grid min-h-[70dvh] w-full max-w-[68rem] items-center gap-8 px-5 py-8 md:py-14 lg:grid-cols-2 lg:gap-12">
        <div className="mx-auto flex w-full max-w-[26rem] flex-col gap-5 rise-in">
          {back && <BackLink fallback={back} />}
          <div className="flex flex-col gap-1.5">
            {eyebrow && <p className="text-[0.9375rem] font-semibold text-brand-text">{eyebrow}</p>}
            <h1 className="t-headline">{title}</h1>
          </div>
          <section className="flex flex-col gap-5 rounded-[24px] bg-surface p-5 shadow-card md:p-6">{children}</section>
          {foot && <div className="text-center text-[0.875rem] text-ink-muted">{foot}</div>}
        </div>
        <aside aria-hidden className="hidden min-h-[30rem] flex-col justify-end gap-4 self-stretch rounded-[28px] p-10 lg:flex" style={{ background: "linear-gradient(160deg, var(--sky-day), var(--brand-tint) 60%, var(--surface))" }}>
          <p className="max-w-[22ch] font-display text-[1.875rem] font-bold leading-9">{TAGLINE}</p>
          <p className="max-w-[44ch] text-[0.9375rem] text-ink-muted">A diary, not a doctor. Your records stay yours: only you can read them, and you choose what goes into a report.</p>
        </aside>
      </main>
      <PublicFooter />
    </>
  );
}
