import { describe, expect, it } from "vitest";
import { addMonths } from "@/server/billing";
import { paymentStatusMessage } from "@/lib/domain/plan";

describe("billing dates", () => {
  it.each([
    ["2026-01-31T08:45:00.000Z", 1, "2026-02-28T08:45:00.000Z"],
    ["2026-01-31T08:45:00.000Z", 3, "2026-04-30T08:45:00.000Z"],
    ["2026-11-30T08:45:00.000Z", 3, "2027-02-28T08:45:00.000Z"],
    ["2028-02-29T08:45:00.000Z", 12, "2029-02-28T08:45:00.000Z"],
    ["2026-12-18T08:45:00.000Z", 1, "2027-01-18T08:45:00.000Z"],
  ])("keeps a plan dated %s within its target month after adding %i months", (start, months, expected) => {
    expect(addMonths(Date.parse(start), months)).toBe(expected);
  });
});


it("describes current grace access and leaves ordinary plan states alone", () => {
  expect(paymentStatusMessage("grace", "pro")).toContain("currently have Pro");
  expect(paymentStatusMessage("grace", "free")).toContain("Free logging");
  expect(paymentStatusMessage("failed", "free")).toContain("wasn't confirmed");
  expect(paymentStatusMessage("pending", "free")).toContain("awaiting confirmation");
  expect(paymentStatusMessage("active", "pro")).toBeNull();
});
