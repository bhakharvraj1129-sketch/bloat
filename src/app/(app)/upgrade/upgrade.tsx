"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ErrorState, Loading, SaveStatus, Screen, Segmented } from "@/components/ui";
import { SIcon } from "@/components/silver/art";
import { motion as choreo } from "@/lib/silver/motion";
import { useLoad, useSave } from "@/lib/client/hooks";
import { api } from "@/lib/client/api";
import type { State } from "@/components/today/types";
import { experimentsOffered } from "@/lib/availability";

type Ent = {
  plan: string; test_access: boolean; checkout_enabled: boolean;
  prices: { currency: string; tax: string; annual: string; three_month: string; monthly: string; annual_per_month: string; three_month_per_month: string };
};
type Recall = { offered: boolean; meals: Array<{ id: string; dish_text: string }> };
const ADDS = [
  "Ingredient check for typed dishes and photos, and saved dishes",
  // Charts are free for everyone (owner, 9 Dec 2026), so the chart itself is not listed as part of Pro.
  "7-day average and time-of-day pattern",
  "Possible triggers, with day counts on every result",
  "Habit and food-swap experiments",
  "Weekly report, Your journey and the doctor PDF",
  "Sleep, stress, travel and illness habits; bowel and exercise logs",
  "One card a day and the Learn library",
];

// Screen 38: explain and sell Pro honestly. Only true facts; no teaser of any finding.
export function Upgrade({ testMode }: { testMode: boolean }) {
  const ent = useLoad<Ent>("/v1/billing/entitlement");
  const st = useLoad<State>("/v1/me/state");
  const st0 = st.data?.unavailable ?? [];
  const recall = useLoad<Recall>(ent.data?.plan === "pro" && st.data && !st0.includes("recalled_meal_check") ? "/v1/meals/recalled-check" : null);
  const [plan, setPlan] = useState<"annual" | "three_month" | "monthly">("annual");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<"yes_go_through_them" | "not_now" | null>(null);
  const router = useRouter();
  const offer = useSave();
  const mock = useSave();
  const answerOffer = async (a: "yes_go_through_them" | "not_now") => {
    setAnswer(a);
    if ((await offer.run("POST", "/v1/meals/recalled-check", { answer: a })) === null) return;
    if (a === "yes_go_through_them") router.push("/meal/recall"); else recall.reload();
  };
  if (ent.loading && !ent.data) return <Screen title="Bloat Buddy Pro" back="/me"><Loading /></Screen>;
  if (ent.error && !ent.data) return <Screen title="Bloat Buddy Pro" back="/me"><ErrorState error={ent.error} onRetry={ent.reload} /></Screen>;
  const e = ent.data!;
  const p = e.prices;

  if (e.plan === "pro") {
    return (
      <Screen title="You have Pro" back="/me">
        {/* Pro given for testing has no subscription: nothing to manage, pause or cancel (same wording as Me). */}
        {e.test_access ? (
          <div className="s-card"><p>Switched on for testing. There is no subscription, so nothing renews and nothing is charged.</p></div>
        ) : (
          <div className="s-card"><Link href="/me/plan" className="s-plainlink">Plan & billing</Link></div>
        )}
        {recall.data && !recall.data.offered && recall.data.meals.length > 0 && (
          <div className="s-card flex flex-col">
            <h2 className="s-h4">Add ingredients to your last 7 days of meals?</h2>
            <p>You have {recall.data.meals.length} {recall.data.meals.length === 1 ? "meal" : "meals"} from the last 7 days with no ingredients. Anything you add is saved as &quot;added afterwards&quot; and labelled on results. This is offered once.</p>
            <Button disabled={offer.saving} onClick={() => answerOffer("yes_go_through_them")}>{offer.saving && answer === "yes_go_through_them" ? "Opening…" : "Yes, go through them"}</Button>
            <Button variant="secondary" disabled={offer.saving} onClick={() => answerOffer("not_now")}>Not now</Button>
            <SaveStatus state={offer.state === "saved" ? "idle" : offer.state} error={offer.error} onCheck={async () => { if ((await offer.check()).ok && answer) { if (answer === "yes_go_through_them") router.push("/meal/recall"); else recall.reload(); } }} />
          </div>
        )}
        <Link href="/health" className="s-plainlink self-start">Add your health background (optional)</Link>
        <Link href="/today" data-press className="s-mainbtn s-black">Go to Today</Link>
      </Screen>
    );
  }
  const progress = st.data?.progress;
  const adds = ADDS.filter((a) => !(a === ADDS[0] && st0.includes("ai_ingredient_check")) && !(a === ADDS[3] && !experimentsOffered(st0)) && !(a === ADDS[6] && st0.includes("learn_library") && st0.includes("daily_cards")));
  return (
    <Screen title="Bloat Buddy Pro" back="/me">
      {progress && (
        <p className="s-lead">You have {progress.confirmed_days} confirmed {progress.confirmed_days === 1 ? "day" : "days"} and {progress.days_logged} {progress.days_logged === 1 ? "day" : "days"} logged. Pro compares your days once there are enough of them.</p>
      )}
      <section aria-labelledby="price-title">
        <h2 id="price-title" className="sr-only">Price</h2>
        <Segmented label="Plan" value={plan} onChange={setPlan} options={[{ value: "annual", label: "Yearly" }, { value: "three_month", label: "3 months" }, { value: "monthly", label: "Monthly" }]} />
        <Price plan={plan} p={p} />
        <p className="s-sm">
          {p.tax === "added at checkout" ? "Tax is added at checkout." : "Includes 18% GST."} The plan renews until you cancel or pause in Plan &amp; billing. Your records and past reports are kept. There is no free trial. The Free plan never expires.
        </p>
        <p className="s-sm mt-2">The price charged follows the country of your payment method.</p>
      </section>
      <section className="s-card" aria-labelledby="adds">
        <h2 id="adds" className="s-h4">What Pro adds</h2>
        <ul>{adds.map((a) => <li key={a} className="s-row mt-4 items-start leading-[1.4]"><SIcon name="check" size={17} className="mt-[2px] shrink-0" />{a}</li>)}</ul>
      </section>
      <p className="s-sm">Free logging never stops, and safety information is never part of Pro.</p>
      {e.checkout_enabled ? <Button disabled={busy} aria-busy={busy || undefined} onClick={async () => {
        setBusy(true); setMsg("");
        try { const r = await api<{ message: string }>("POST", "/v1/billing/checkout", { interval: plan }); setMsg(r.message); } catch { setMsg("That didn't work. Nothing was charged."); }
        finally { setBusy(false); }
      }}>{busy ? "Opening checkout…" : "Upgrade"}</Button> : <p className="s-sm">Payments are not switched on yet.</p>}
      {msg && <p role="status" className="s-sm text-ink">{msg}</p>}
      {testMode && (
        <div className="s-card flex flex-col">
          <h2 className="s-h4">Preview tools (synthetic accounts only)</h2>
          <p>A mock purchase turns Pro on so its screens can be tried. No payment is involved.</p>
          <Button variant="secondary" disabled={mock.saving || busy} onClick={async () => { if ((await mock.run("POST", "/v1/billing/mock-purchase", { interval: plan })) !== null) ent.reload(); }}>{mock.saving ? "Turning Pro on…" : "Mock purchase"}</Button>
          <SaveStatus state={mock.state === "saved" ? "idle" : mock.state} error={mock.error} onCheck={async () => { if ((await mock.check()).ok) ent.reload(); }} />
        </div>
      )}
    </Screen>
  );
}

// The reference's big price: the figure and its period cross-fade (220ms) when the plan changes. The words are the
// app's own price lines, split into the amount and its period.
function Price({ plan, p }: { plan: "annual" | "three_month" | "monthly"; p: Ent["prices"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } choreo.fade(ref.current); }, [plan]);
  const [amount, period, per] = plan === "annual" ? [p.annual, "a year", p.annual_per_month] : plan === "three_month" ? [p.three_month, "every 3 months", p.three_month_per_month] : [p.monthly, "a month", null];
  return (
    <div ref={ref} aria-live="polite" className="s-center my-[33px]">
      <p className="s-price !m-0">{amount} <small>{period}</small></p>
      {per && <p className="s-sm mt-1">{per} a month</p>}
    </div>
  );
}
