// Read-only Gate 2 check. Load test credentials into the environment through a secret store.
import { prices } from "../src/lib/registry.ts";

const keyId = process.env.BLOAT_RAZORPAY_TEST_KEY_ID ?? "";
const secret = process.env.BLOAT_RAZORPAY_TEST_KEY_SECRET ?? "";
const india = prices("IN");
const plans = [
  { interval: "monthly", id: process.env.BLOAT_RAZORPAY_TEST_PLAN_MONTHLY ?? "", period: "monthly", count: 1, amount: india.monthly_minor },
  { interval: "three_month", id: process.env.BLOAT_RAZORPAY_TEST_PLAN_THREE_MONTH ?? "", period: "monthly", count: 3, amount: india.three_month_minor },
  { interval: "annual", id: process.env.BLOAT_RAZORPAY_TEST_PLAN_ANNUAL ?? "", period: "yearly", count: 1, amount: india.annual_minor },
];

if (!/^rzp_test_[a-zA-Z0-9]+$/.test(keyId) || !secret) {
  console.error("Set BLOAT_RAZORPAY_TEST_KEY_ID and BLOAT_RAZORPAY_TEST_KEY_SECRET to a Razorpay test key pair.");
  process.exit(1);
}
if (plans.some(({ id }) => !/^plan_[a-zA-Z0-9]+$/.test(id)) || new Set(plans.map(({ id }) => id)).size !== plans.length) {
  console.error("Set a distinct test-mode plan ID for each of the three intervals.");
  process.exit(1);
}

const credentials = Buffer.from(`${keyId}:${secret}`).toString("base64");
const results = await Promise.all(plans.map(async (plan) => {
  const expected = { period: plan.period, interval: plan.count, currency: india.currency, amount_minor: plan.amount };
  try {
    const response = await fetch(`https://api.razorpay.com/v1/plans/${plan.id}`, {
      method: "GET",
      headers: { Authorization: `Basic ${credentials}`, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { interval: plan.interval, expected, passed: false, reason: `Razorpay returned HTTP ${response.status}.` };
    const data = await response.json();
    const actual = {
      period: typeof data?.period === "string" && ["monthly", "yearly"].includes(data.period) ? data.period : null,
      interval: Number.isInteger(data?.interval) ? data.interval : null,
      currency: typeof data?.item?.currency === "string" && /^[A-Z]{3}$/.test(data.item.currency) ? data.item.currency : null,
      amount_minor: Number.isInteger(data?.item?.amount) ? data.item.amount : null,
    };
    const passed = data?.id === plan.id && data?.entity === "plan" && actual.period === expected.period
      && actual.interval === expected.interval && actual.currency === expected.currency && actual.amount_minor === expected.amount_minor;
    return { interval: plan.interval, expected, actual, passed };
  } catch {
    return { interval: plan.interval, expected, passed: false, reason: "Could not read and parse the test plan." };
  }
}));
console.log(JSON.stringify({ country: "IN", mode: "test", checks: results }, null, 2));
if (!results.every((result) => result.passed)) process.exitCode = 1;
