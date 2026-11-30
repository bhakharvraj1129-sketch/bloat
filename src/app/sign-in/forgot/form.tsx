"use client";
import { useState } from "react";
import Link from "next/link";
import { Button, Caption, Field, inputClass } from "@/components/ui";
import { FieldMessage } from "@/components/field-message";
import { browserSupabase } from "@/lib/client/supabase";

// The same answer for every address: whether an account exists is never revealed (Supabase does the same).
export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Read the field itself: a password manager or a fast typist may fill it before the page is interactive.
    const value = String(new FormData(e.currentTarget as HTMLFormElement).get("email") ?? email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { setError("Enter a valid email address."); return; }
    setError(null); setBusy(true);
    let failed = false;
    try {
      const { error: err } = await browserSupabase().auth.resetPasswordForEmail(value, { redirectTo: `${window.location.origin}/auth/confirm` });
      failed = !!err && (err.status === 429 || (err.status ?? 0) >= 500 || err.status === 0);
    } catch { failed = true; }
    setBusy(false);
    if (failed) { setError("That didn't go through. Wait a minute and try again."); return; }
    setSent(value);
  }
  if (sent) return (
    <div className="flex flex-col gap-4" role="status">
      <p>If an account uses <strong>{sent}</strong>, a link to choose a new password is on its way. It works once, for a limited time.</p>
      <Caption>Not arriving? It can take a few minutes; check spam or promotions.</Caption>
      <Button variant="secondary" onClick={() => setSent(null)}>Send it again</Button>
      <Link href="/sign-in" className="font-semibold">Back to sign in</Link>
    </div>
  );
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <p>Enter your email. If it belongs to an account, we&apos;ll send a link to choose a new password.</p>
      <div className="flex flex-col gap-2">
        <Field label="Email"><input className={inputClass} type="email" name="email" autoComplete="username" inputMode="email" defaultValue={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby="forgot-msg" /></Field>
        <FieldMessage id="forgot-msg" error={error ?? undefined} />
      </div>
      <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
    </form>
  );
}
