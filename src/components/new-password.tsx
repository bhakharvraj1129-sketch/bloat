"use client";
import { useState } from "react";
import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Field, inputClass } from "@/components/ui";
import { FieldMessage } from "@/components/field-message";
import { browserSupabase } from "@/lib/client/supabase";
import { MIN_NEW_PASSWORD, newPasswordProblem, passwordChangeMessage } from "@/lib/sign-in-messages";
import type { AuthErrorLike } from "@/lib/otp-messages";

const schema = z.object({ password: z.string(), again: z.string(), adult: z.boolean() }).superRefine((v, ctx) => {
  const problem = newPasswordProblem(v.password, v.again);
  if (problem) ctx.addIssue({ code: "custom", path: [problem.includes("match") ? "again" : "password"], message: problem });
});

/**
 * Choose a new password after an email link (reset or invitation). The password goes from the browser
 * straight to Supabase Auth; Bloat Buddy's server never sees it. The email field is there for password
 * managers only (read-only).
 */
export function NewPasswordForm({ email, needAdult, submitLabel, onDone }: { email: string; needAdult: boolean; submitLabel: string; onDone: () => void }) {
  const [show, setShow] = useState(false);
  const { register, handleSubmit, setError, control, formState: { errors, isSubmitting } } = useForm<{ password: string; again: string; adult: boolean }>({
    resolver: zodResolver(schema), defaultValues: { password: "", again: "", adult: false },
  });
  const adult = useWatch({ control, name: "adult" });
  const submit = handleSubmit(async ({ password, adult: isAdult }) => {
    if (needAdult && !isAdult) { setError("adult", { message: "Bloat Buddy is for adults. Tick the box to confirm you are 18 or older." }); return; }
    let error: AuthErrorLike = null;
    try { ({ error } = await browserSupabase().auth.updateUser({ password })); } catch { error = { status: 0 }; }
    const msg = passwordChangeMessage(error);
    if (msg) { setError("root", { message: msg }); return; }
    onDone();
  });
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <Field label="Email"><input className={inputClass} type="email" autoComplete="username" value={email} readOnly /></Field>
      <div className="flex flex-col gap-2">
        <Field label="New password" hint={`At least ${MIN_NEW_PASSWORD} characters. A password manager can suggest one.`}>
          <input className={inputClass} type={show ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" spellCheck={false}
            aria-invalid={errors.password ? true : undefined} aria-describedby="np-msg" {...register("password")} />
        </Field>
        <FieldMessage id="np-msg" error={errors.password?.message} />
      </div>
      <div className="flex flex-col gap-2">
        <Field label="New password again">
          <input className={inputClass} type={show ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" spellCheck={false}
            aria-invalid={errors.again ? true : undefined} aria-describedby="np-again-msg" {...register("again")} />
        </Field>
        <FieldMessage id="np-again-msg" error={errors.again?.message} />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={show} onChange={(e) => setShow(e.target.checked)} />
        <span>Show passwords</span>
      </label>
      {needAdult && (
        <div className="flex flex-col gap-2">
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={adult} {...register("adult")} aria-describedby="np-adult-msg" />
            <span>I am 18 or older</span>
          </label>
          <FieldMessage id="np-adult-msg" error={errors.adult?.message} />
        </div>
      )}
      <FieldMessage id="np-root-msg" error={errors.root?.message} />
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
