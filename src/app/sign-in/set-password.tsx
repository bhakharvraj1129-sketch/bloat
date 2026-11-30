"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import { NewPasswordForm } from "@/components/new-password";

export function SetPassword({ email, needAdult, submitLabel, next }: { email: string; needAdult: boolean; submitLabel: string; next: string }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  if (done) return (
    <div className="flex flex-col gap-4" role="status">
      <p className="flex items-center gap-2 font-semibold"><Check size={18} strokeWidth={2.6} aria-hidden className="text-brand-text" />Password saved. You&apos;re signed in on this device.</p>
      <Button onClick={() => router.replace(next)}>Continue</Button>
    </div>
  );
  return <NewPasswordForm email={email} needAdult={needAdult} submitLabel={submitLabel} onDone={() => setDone(true)} />;
}
