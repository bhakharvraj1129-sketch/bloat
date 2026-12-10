# Warning signs and "when to get help": review for the owner (brief item 6.5)

**Decided (owner, 10 Dec 2026, D47; built in `d107c6b`).** Option B in spirit: no urgency levels. Every warning-sign and
symptom choice now gets one fixed safety note ("Bloat Buddy cannot assess how serious your symptoms are. See When to
get medical help for general guidance. Seek medical care if you are concerned about your symptoms.") with the local
emergency line, in the API and on the screens. The doctor line is a records note with no threshold or recommendation.
The help page now carries the Open Government Licence attribution instead of the NHS label (`d148fc9`,
`help-page-provenance.md`). A regulatory review stays a public-launch requirement. The text below is the review as
written on 9 Dec 2026, kept for the record; section 1 describes the app before the decision.

Date: 9 Dec 2026. Status: **review only. Nothing in the safety wording or the routing was changed.**
This is not legal or regulatory advice. It lists what the app does today, the questions a
regulatory adviser should answer, and the options, so you can decide (decision D47 in DECISIONS.md).

## 1. What the app does today

| Where | What happens | Code |
|---|---|---|
| Log bloating, "Anything worrying with it?" (EP-08a) | Nine chips. Each chip has a fixed level copied from the question file: 3 "emergency", 4 "urgent", 2 "see a doctor". When a chip is chosen, the sentence for its level shows under it. | `src/server/episodes.ts` `warningAdvice()`; levels in `docs/data/Bloat_Questions_v4.3.json` (`nhs_level`) |
| Adding a warning sign later | `POST /v1/episodes/{id}/warning-signs` saves the chips and returns the same sentences. Free for everyone. Nothing is paused or blocked. | `src/app/v1/episodes/[id]/warning-signs/route.ts` |
| "Anything else with it?" (EP-08) | Four common symptoms (stomach pain, constipation, diarrhoea, heartburn) show the "urgent" sentence at most once per sign per day. | `symptomAdvice()`, `COMMON_SYMPTOM_LEVEL` in `src/lib/wording.ts` |
| The three sentences | Emergency: "Call {number} now." (country's number from the config, or "your local emergency number"). Urgent: "Contact a doctor today or go to urgent care." See a doctor: "Book an appointment with a doctor." Each labelled "Adapted from NHS, Bloating". | `levelSentence()` in `src/lib/wording.ts` |
| "When to get medical help" page | The fixed copy adapted from the NHS bloating page, in three groups, with the country's emergency number. Linked from the sidebar, Today and the help screen. | `helpPage()` in `src/lib/wording.ts`; `/help` |
| Doctor line | When bloating was logged on 13 or more of the last 30 days, a quiet line suggests booking an appointment (and, for people aged 50+ who said they have ovaries, the NHS ovarian sentence). Never on Today, never a pop-up. | `src/lib/domain/doctorline.ts` |
| What never happens | No reassurance and no "all clear" (banned words test). No score, risk level or "normal". Insights do not read warning signs. Warning signs are left out of product events (test Q185). | `BANNED_PHRASES`; `tests/api/slice-ef.test.ts` |

How the routing decides: it is a fixed look-up from the chip a person taps to one of three sentences.
It does not combine answers, weigh symptoms, use the bloating strength, use age or history, or
change its answer over time. The same chip always gives the same sentence.

## 2. Why this needs a decision

The brief asks for this to be reviewed because a fixed look-up from a symptom to an urgency level
can look like **triage**, and triage is a medical purpose in several regulators' guidance. The app is
meant to stay a general wellness tracker (CLAUDE.md). The question is whether showing a
per-symptom urgency sentence keeps it there.

## 3. Questions for a regulatory adviser

Answers depend on the countries you launch in (the config lists the US, Canada and India; the copy
is adapted from the UK NHS).

1. **Intended purpose.** Does showing a fixed, published public-health sentence next to a symptom the
   person chose amount to triage or a "medical purpose" under:
   - UK: MHRA guidance on software and AI as a medical device;
   - US: FDA general wellness policy and the clinical decision support guidance;
   - Canada: Health Canada guidance on software as a medical device;
   - India: the Medical Devices Rules 2017 and CDSCO notices on software.
2. **Per-symptom versus general pointer.** Is the risk lower if the app shows one general pointer
   ("See When to get medical help") for any warning sign, instead of the level for each sign?
3. **Common symptoms.** The four common symptoms (EP-08) show the "urgent" sentence. Is that
   over-routing for a wellness product, given the NHS page groups them under "contact a doctor today"
   only together with bloating?
4. **Adapted NHS copy.** Is the "Adapted from NHS, Bloating" label and link enough, and is the
   adaptation (country numbers, routes) acceptable under the NHS content licence (Open Government
   Licence) for a commercial app?
5. **Country numbers.** Who checks and keeps up to date the emergency number and urgent-care
   route for each country (decision D2 covers countries not yet reviewed)?
6. **Records.** The app stores which warning signs a person chose. Does storing them change the
   classification or the data-protection category (health data in every case)?
7. **Wording of the doctor line and the ovarian sentence.** Do they need a clinician's sign-off before a
   public launch?

## 4. Options

| Option | What changes | Effect |
|---|---|---|
| **A. Keep as built** (current) | Nothing | Fixed NHS-adapted sentences per sign. Clear for the person; most likely to read as triage. |
| **B. One general pointer** | Each warning chip shows one sentence, for example "If this worries you, see When to get medical help", with a link to the full page. The page keeps the three NHS groups. Common symptoms show nothing inline. | Removes the per-symptom urgency look-up from the app's logic. The person still reaches the same NHS-adapted guidance in one tap. Needs your approval of the new sentence. |
| **C. Page only** | No sentences in logging; warning chips are still recorded for the doctor report; the help page stays linked everywhere. | Smallest "decision" made by the app. Weakest prompt at the moment it matters. |

**Recommendation:** keep A for the invited beta (it is what testers have and it is the plan's
reviewed copy), ask the adviser questions 1 to 3 before any public launch, and be ready to switch
to B if the advice is that per-symptom routing is triage. B is a small code change
(`warningAdvice()`, `symptomAdvice()` and the two screens) and its tests are easy to adapt; it would
be made only after you approve the exact sentence.

## 5. What was checked for this review

- The routing code and the three sentences, as listed in section 1.
- That no text says "all clear", "normal" or gives reassurance (`BANNED_PHRASES` test).
- That warning signs never reach product events (`tests/api/slice-ef.test.ts`, test Q185).
- Not checked: any regulator's current guidance text (no legal research was done), real phones,
  or the emergency numbers for each country against an official source.
