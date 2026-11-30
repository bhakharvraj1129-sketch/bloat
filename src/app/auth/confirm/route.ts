import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { cookieClient } from "@/server/supabase";
import { safeNext } from "@/lib/next-path";

// Email links (Supabase templates send token_hash and type). A reset link opens "Choose a new password",
// an invitation opens "Set up your account"; anything expired or already used says so.
const NEXT: Partial<Record<EmailOtpType, string>> = { recovery: "/sign-in/reset", invite: "/sign-in/activate", signup: "/setup", email: "/today", magiclink: "/today", email_change: "/me" };

/** The address the browser used, so the session cookie set here is sent on the next page (not Next's own host name). */
function origin(request: Request, url: URL): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return host && /^[a-z0-9.\-]+(:\d+)?$/i.test(host) ? `${proto}://${host}` : url.origin;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const base = origin(request, url);
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(url.searchParams.get("next"));
  if (token_hash && type && type in NEXT) {
    const db = await cookieClient();
    const { error } = await db.auth.verifyOtp({ type, token_hash });
    if (!error) return NextResponse.redirect(new URL(type === "recovery" || type === "invite" ? NEXT[type]! : next ?? NEXT[type]!, base));
    return NextResponse.redirect(new URL(`/sign-in/link-expired?type=${type === "invite" ? "invite" : type === "recovery" ? "recovery" : "email"}`, base));
  }
  return NextResponse.redirect(new URL("/sign-in", base));
}
