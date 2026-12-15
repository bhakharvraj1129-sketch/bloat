import "./home.css";
import { SilverHome } from "@/components/silver/home/silver-home";
import type { Offered, PlanRow, SamplePrices } from "@/components/silver/home/demo-data";
import { formatMoney, prices } from "@/lib/registry";
import { INTENDED_USE } from "@/lib/wording";
import { signInMethod } from "@/server/auth-settings";
import { experimentsOn, featureOff } from "@/server/availability";

// The offered screens, the plan table and the sign-in link follow the running server's settings, not the build's
// (the publishing gate starts a second server with other settings from the same build; choice 54 (20)).
export const dynamic = "force-dynamic";

// The start page, Silver (owner, 15 Dec 2026; DECISIONS.md choice 54): the approved reference page with its sample
// phone. Everything the server knows stays on the server: which features this deployment offers (the sample phone
// and the plan table show only those), the real prices from the configuration, the real sign-in or sign-up link and
// the legal line. The sample phone itself saves nothing and calls no API.

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/how-bloat-works", label: "How Bloat Buddy works" },
  { href: "/help", label: "When to get medical help" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
];

export default async function Landing() {
  // While new accounts can't be created (the testing sign-in), the main action is Sign in.
  const openSignUp = signInMethod() !== "password";
  const cta = openSignUp ? { href: "/start", label: "Get started" } : { href: "/sign-in", label: "Sign in" };

  const weekly = !featureOff("pattern_report"), doctor = !featureOff("doctor_pdf");
  const offered: Offered = {
    patterns: !featureOff("possible_triggers"),
    journey: !featureOff("your_journey"),
    experiments: experimentsOn(),
    cards: !featureOff("daily_cards"),
    learn: !featureOff("learn_library"),
    reports: weekly || doctor,
  };

  const india = prices("IN");
  const samplePrices: SamplePrices = { monthly: formatMoney(india.monthly_minor, "INR"), yearly: formatMoney(india.annual_minor, "INR") };

  // The reference's plan table, with this app's real plans: charts are free for everyone (owner, 9 Dec 2026), and
  // a feature this deployment does not offer is not listed.
  const plans: PlanRow[] = [
    { label: "Daily journal", free: true },
    { label: "Morning review", free: true },
    { label: "Score history chart", free: true },
  ];
  if (offered.patterns) plans.push({ label: offered.experiments ? "Patterns and experiments" : "Patterns", free: false });
  if (offered.reports) plans.push({ label: weekly && doctor ? "Weekly and doctor reports" : weekly ? "Weekly reports" : "Doctor reports", free: false });

  return <SilverHome cta={cta} offered={offered} prices={samplePrices} plans={plans} legal={INTENDED_USE} links={LINKS} />;
}
