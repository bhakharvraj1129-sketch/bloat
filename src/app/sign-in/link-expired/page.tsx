import Link from "next/link";
import { AuthPage } from "@/components/public";
import { Caption } from "@/components/ui";

export const metadata = { title: "Link expired" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const type = (await searchParams).type;
  if (type === "invite") return (
    <AuthPage title="This invitation has expired">
      <p>Invitation links work for a limited time and only once. Ask the person who invited you to send a new one.</p>
      <Link href="/sign-in" className="font-semibold">Sign in instead</Link>
    </AuthPage>
  );
  return (
    <AuthPage title="This link has expired or was already used">
      <p>Links work once and for a limited time.</p>
      {type === "recovery" && <Link href="/sign-in/forgot" className="font-semibold">Send a new reset link</Link>}
      <Caption><Link href="/sign-in">Back to sign in</Link></Caption>
    </AuthPage>
  );
}
