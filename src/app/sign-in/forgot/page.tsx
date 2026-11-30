import { AuthPage } from "@/components/public";
import { Caption } from "@/components/ui";
import { passwordResetEnabled } from "@/server/auth-settings";
import { ForgotForm } from "./form";

export const metadata = { title: "Reset your password" };
export const dynamic = "force-dynamic";

export default function Page() {
  if (!passwordResetEnabled()) {
    return (
      <AuthPage title="Forgot your password?" back="/sign-in">
        <Caption>Ask the person who invited you to set a new temporary one. Once you&apos;re signed in, you can change it in You.</Caption>
      </AuthPage>
    );
  }
  return <AuthPage title="Reset your password" back="/sign-in"><ForgotForm /></AuthPage>;
}
