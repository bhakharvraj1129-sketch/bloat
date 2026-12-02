import { notFound } from "next/navigation";
import { Me } from "../me";
import { signInMethod } from "@/server/auth-settings";

const TITLES = {
  profile: "Profile & account", preferences: "Preferences", tracking: "Tracking setup", privacy: "Privacy & data",
  plan: "Plan & billing", help: "Help",
} as const;

function isSettingsPage(section: string): section is keyof typeof TITLES {
  return Object.hasOwn(TITLES, section);
}

type Props = { params: Promise<{ section: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return { title: isSettingsPage(section) ? TITLES[section] : "You" };
}

export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!isSettingsPage(section)) notFound();
  return <Me key={section} section={section} testMode={process.env.BLOAT_TEST_LOGIN === "1"} passwordSignIn={signInMethod() === "password"} />;
}
