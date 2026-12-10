// D49 (owner, 10 Dec 2026): the approved wording for the bowel, coverage and sleep questions. This test
// locks it, so a change to any of these sentences or options fails here and needs the owner's approval.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { question } from "@/lib/registry";

const labels = (id: string) => (question(id) as { input?: { options?: Array<{ label: string }> } }).input?.options?.map((o) => o.label);

describe("D49 approved wording", () => {
  it("bowel: categories, rush, relief, straining and completeness", () => {
    expect(question("BW-05").prompt).toBe("What was it like?");
    expect(labels("BW-05")).toEqual(["Hard", "Usual for me", "Soft", "Loose", "Watery", "Not sure", "Skip"]);
    expect(question("BW-06").prompt).toBe("Did you need to rush to the toilet?");
    expect(question("BW-07").prompt).toBe("Did you notice relief from bloating afterward?");
    expect(question("BW-03").prompt).toBe("Did you strain?");
    expect(question("BW-04").prompt).toBe("Did it feel complete?");
  });

  it("coverage: all recorded, some recorded, movements but none recorded, no movements, not sure", () => {
    expect(question("BW-08").prompt).toBe("Did you record every bowel movement on [date]?");
    expect(labels("BW-08")).toEqual(["Yes, all of them", "Some of them", "I had some but recorded none", "I had no bowel movements", "Not sure"]);
  });

  it("sleep: the two questions and Poor, Fair, Good, Not sure", () => {
    expect(question("SL-01").prompt).toBe("How long did you sleep last night?");
    expect(question("SL-02").prompt).toBe("How did you sleep?");
    expect(labels("SL-02")).toEqual(["Poor", "Fair", "Good", "Not sure"]);
  });

  it("\"Usual for me\" is never turned into \"normal\" anywhere the person can see", () => {
    const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
      const p = path.join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.(tsx?)$/.test(p) ? [p] : [];
    });
    const root = path.resolve(__dirname, "../..");
    for (const f of [...files(path.join(root, "src")), ...files(path.join(root, "content"))]) {
      const text = readFileSync(f, "utf8");
      expect(text, f).not.toMatch(/usual_for_me["']?\s*[:=]+\s*["'](normal|healthy)/i);
      expect(text, f).not.toMatch(/(normal|healthy) (stool|poo|bowel movement)/i);
    }
  });
});
