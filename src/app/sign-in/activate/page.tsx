import { redirect } from "next/navigation";
import { AuthPage } from "@/components/public";
import { cookieClient } from "@/server/supabase";
import { SetPassword } from "../set-password";

export const metadata = { title: "Set up your account" };
export const dynamic = "force-dynamic";

// Reached from an email link through /auth/confirm, which signs the person in for this one step.
export default async function Page() {
  const { data } = await (await cookieClient()).auth.getUser();
  if (!data.user?.email) redirect("/sign-in/link-expired?type=invite");
  return <AuthPage title="Set up your account"><SetPassword email={data.user.email} needAdult={true} submitLabel="Create password and continue" next="/setup" /></AuthPage>;
}
