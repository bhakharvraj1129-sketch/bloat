#!/usr/bin/env python3
"""Builds the 200-row acceptance table in TEST_RESULTS.md from the test files.
A test title is a traceability reference, not evidence that the test ran or passed. Overrides below record, honestly,
where that evidence is partial, blocked or missing. Run after the test suites pass."""
import json, re, glob, sys

tests = json.load(open("docs/data/Bloat_Acceptance_v4.3.json"))
found = {}
for f in sorted(glob.glob("tests/**/*.ts", recursive=True)):
    for line in open(f):
        m = re.search(r"\b(?:it|test)\(\s*[\"`'](.*)", line)
        if m:
            for q in re.findall(r"Q\d+", m.group(1)):
                found.setdefault(q, [])
                if f not in found[q]: found[q].append(f)

PARTIAL = {
 "Q69": "v4.6 (local only): dish-name suggestions put the person's country, and an Indian or South Asian cuisine preference, first; logging stays unrestricted. The country order is tested (unit/upgrade-p1.test.ts); the cuisine order has no test, and no test names Q69.",
 "Q77": "v4.6 (local only): optional in-app reminders appear on Today after their time in the person's own time zone and hold no health content (unit/upgrade-p1.test.ts, api/upgrade-p1.test.ts, e2e/upgrade-p1.spec.ts). No notification is ever sent (no push or email, D53), so there is no consent recheck to test.",
 "Q21": "Medicine changes are shaded on charts and the before/after view is tested (Q168, Q169). The separate 'sensitivity view' that records exclusions is not built.",
 "Q33": "Deletion, token refusal and re-applying tombstones are tested. A real backup restore on Supabase has not been rehearsed.",
 "Q40": "Reports store rule versions and are immutable snapshots (tested). A versioned rollout process for rule changes is not built.",
 "Q177": "A quarterly snapshot is created after 90 days (tested once). The quarterly summary screen is labelled 'later' in the plan and is not built.",
 "Q178": "Typed dishes are tested. Photo labels depend on a real AI provider, which is not connected.",
 "Q182": "Both providers share one fixed schema and the mock passes it. Switching to the real provider is untested (no key).",
 "Q184": "Expired export link, revoked share, deleted account and founder access are tested. Restored backup: see Q33.",
 "Q189": "All 15 articles are listed with sources, as outlines. The full article texts are not written.",
 "Q191": "Alerts are created once per level in the founder outbox with no user data (tested). Sending them by email needs Resend, which is not connected.",
 "Q201": "Source scan for keys and client env use passes. Separate test and live keys cannot be checked: no real key exists yet.",
 "Q59": "Keyboard use, names and focus ring are browser-tested on core recording. No screen-reader session was run.",
 "Q129": "Browser tests visit 22 screens as a Pro user plus the whole sign-up flow: zero third-party requests, no server errors, no page errors (e2e/core.spec.ts). Not visited by that check: experiment detail, morning review, the sign-in code screen and the public share page.",
 "Q113": "Publishing rule is enforced in the content schema (tested). The founder publishing screen is not built.",
 "Q148": "Help text matches the stored copy and, since 10 Dec 2026, carries the Open Government Licence v3.0 attribution with no NHS name (rule test; it also blocks any 'word for word' claim). Every published card links a source. Automated source check 17-18 Nov (docs/content/): kiwifruit card draft (broken source), seven cards have proposed corrections awaiting review, CDC page blocks automated checks. Not a human review.",
}
BLOCKED = {
 "Q47": "Google sign-in needs the Google provider switched on in Supabase (owner). The help acknowledgement is kept in the tab across the redirect by design; untested.",
 "Q75": "Database rows and stored photos are deleted (tested under Q33). Notifying outside processors needs those accounts.",
 "Q147": "Harness built and unit-tested. The real run needs the 300 dishes, 100 photos and an AI key. No accuracy number is claimed.",
 "Q188": "Harness reports the regional Indian set separately (unit-tested). Real run blocked as Q147.",
}
NOT_BUILT = {
 "Q24": "There is no shared food catalogue. Each ingredient row stores the model and prompt version.",
 "Q56": "Not built as written: results are worked out on read from current records, so there is no stored result for an older job to overwrite.",
 "Q68": "No brand or product catalogue exists.",
 "Q70": "The app is English only; the 'English only' note is not shown (wording needs the owner's yes).",
 "Q79": "No beta cohort reporting.",
 "Q183": "AI failure counts show in the founder tools and a failed check is shown plainly to the user (tested under Q130). No automatic alert yet: the plan gives no threshold, so the owner must choose one (DECISIONS.md).",
 "Q187": "No research or secondary use exists anywhere; a refusal path is not built because there is nothing to request.",
}
SUPERSEDED = {
 "Q143": "v4.6 (C section 4, the owner's brief of 9 Dec 2026): swap programmes take no new starts, so no swap can start and the 180-day limit no longer applies. Its test was removed with them; habit experiments are unchanged.",
}
AMENDED = {
 "Q166": "Amended in v4.6 and confirmed by the owner on 10 Dec 2026 (D58); the contributing periods and days are shown: the windows are 5 days before, during and 5 days after each period, with no 'other days' group and no two-halves check.",
}
MANUAL_PASS = {
 "Q51": ["tests/api/slice-bd-pro.test.ts"], "Q52": ["tests/e2e/core.spec.ts"], "Q163": ["tests/api/slice-a-episodes.test.ts"],
}
AMENDED.update({
 "Q114": "Amended by D47 (owner, 10 Dec 2026): saved for Free users with one fixed safety note and the local emergency line, the same for every sign; no per-sign urgency sentence.",
 "Q160": "Amended by D47 (owner, 10 Dec 2026): no sign has its own level or sentence; every choice gets the same fixed safety note.",
 "Q163": "Amended by D47 (owner, 10 Dec 2026): no level for any sign; blood in poo gets the same fixed safety note as every other choice.",
 "Q161": "Amended by D47 (owner, 10 Dec 2026): no per-sign sentence; where no number is listed the fixed emergency line says 'contact your local emergency services', never a guessed number.",
 "Q116": "Amended by D47 (owner, 10 Dec 2026): the doctor line is replaced by a records note (a plain count of days with bloating in the last 30 and one general sentence), shown whatever the count.",
 "Q155": "Amended by D47 (owner, 10 Dec 2026): no 13-of-30 threshold; the same records note at 12 and 13 days.",
 "Q156": "Amended by D47 (owner, 10 Dec 2026): the records note never appears on Today.",
 "Q157": "Amended by D47 (owner, 10 Dec 2026): no age or ovary message for anyone; ON-15 is no longer asked.",
 "Q158": "Amended by D47 (owner, 10 Dec 2026): no age or ovary message for anyone.",
 "Q96": "Amended by D47 and the NHS terms review (10 Dec 2026): the per-sign and ovarian sentences are gone; the help page is adapted public sector information under the Open Government Licence, never called word for word.",
 "Q202": "Amended by D47 (owner, 10 Dec 2026): 'the doctor line when due' is now the records note.",
})
rows, counts = [], {"Test reference": 0, "Partial": 0, "Blocked": 0, "Not implemented": 0, "Superseded": 0}
for t in tests:
    q = t["id"]
    ev = found.get(q) or MANUAL_PASS.get(q) or []
    if q in BLOCKED: status, note = "Blocked", BLOCKED[q]
    elif q in NOT_BUILT: status, note = "Not implemented", NOT_BUILT[q]
    elif q in PARTIAL: status, note = "Partial", PARTIAL[q]
    elif q in SUPERSEDED: status, note = "Superseded", SUPERSEDED[q]
    elif ev: status, note = "Test reference", AMENDED.get(q, "")
    else: status, note = "Not implemented", "No test names this ID."
    counts[status] += 1
    files = ", ".join(sorted(set(e.replace("tests/", "") for e in ev))) or "–"
    rows.append(f"| {q} | {t['scenario'].replace('|', '/')} | {status} | {files} | {note} |")
out = ["| ID | Scenario | Status | Evidence (tests/) | Note |", "|---|---|---|---|---|", *rows]
open("docs/acceptance-table.md", "w").write("\n".join(out) + "\n")
print(json.dumps(counts))
