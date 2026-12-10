# "When to get medical help": source, licence and attribution record

Checked: 10 Dec 2026, from this cloud session (pages read with a script, not by a person in a browser).
Status: **Complete** for the attribution change in code; **Blocked by external approval** for the
clinical and licensing reviews listed in section 7.

Information from the NHS website is licensed under the Open Government Licence v3.0
(https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The NHS wording quoted
unchanged in the table in section 4 is "Information from the NHS website", as at 101226 (10 Dec 2026),
from https://www.nhs.uk/symptoms/bloating/. It is quoted here only to compare it with the app's text.

## 1. Record

| Field | Value |
|---|---|
| Source page | NHS website, "Bloating", https://www.nhs.uk/symptoms/bloating/ |
| Source page version | "Page last reviewed: 21 January 2026. Next review due: 21 January 2029." (as shown on the page on 10 Dec 2026) |
| Terms that govern re-use | NHS website "Terms and conditions", https://www.nhs.uk/our-policies/terms-and-conditions/, section 3 (the page shows "Page last reviewed: 12 January 2021. Next review due: 12 January 2024") |
| Licence | Open Government Licence v3.0 (OGL), https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/ |
| Copied or adapted | **Adapted.** The app changes the contact routes and the emergency number for the US, Canada and India, changes some words (for example "fart" to "pass gas", "GP" to "doctor"), regroups the lead sentences, and leaves out the parts that are not warning signs. NHS terms 3.6(b) list "Any change to wording that serves to change its meaning or impact" and "Taking wording out of a context that is important to its meaning" as adaptations. |
| Attribution shown in the app (since this change) | "Contains public sector information licensed under the Open Government Licence v3.0." with "Open Government Licence v3.0" linked to the licence. Shown on the help page under the source note. |
| Attribution removed | "Adapted from NHS, Bloating" and the link to nhs.uk/symptoms/bloating, on the help page and in the About page's promise list. |
| Date checked | 10 Dec 2026 |
| Next review | **Proposed, owner to confirm:** before any public launch, at the source page's next review (due 21 Jan 2029), and at least every 12 months, whichever comes first. |
| Code | `src/lib/wording.ts` (`helpPage`, `OGL_ATTRIBUTION`, `OGL_URL`), `src/app/help/content.tsx`, `src/app/about/page.tsx` |
| Tests | `tests/unit/rules.test.ts` (Q148 test), `tests/e2e/core.spec.ts` (the "Q59 core recording works with the keyboard alone…" test, help page part) |

## 2. What the NHS terms say, and what Bloat Buddy does (sections 3.3 to 3.11)

Quotes are from the live page on 10 Dec 2026. This is a reading by the developer, not legal advice.

| Section | What it says (short quote) | Bloat Buddy |
|---|---|---|
| 3.3 | Copyright and database rights "are released free-of-charge under the current version of the Open Government Licence"; "If there is any conflict between the OGL terms and these terms and conditions these terms and conditions shall take precedence." | The help page relies on the OGL and on these terms together. |
| 3.4 | You can use the content "including copying it, adapting it, and using it for any purpose, including commercially, provided you follow these terms and conditions and the terms of the OGL." | Adaptation is allowed on these conditions. |
| 3.5 | The OGL does not cover "any logos, visuals, image rights, trademarks, trade names and design styles", other IP rights, personal data, third-party information, or "any medical devices on the NHS website". | No NHS logo, image, design style or tool is used. Only text is adapted. |
| 3.6(a) | Unchanged copies take "Information from the NHS website" (with a date if not refreshed every 7 days) and a prominent statement that "Information from the NHS website is licensed under the Open Government Licence v3.0". | Does not apply: the app's text is adapted, not an unchanged copy. |
| 3.6(b) | Adapted, updated or non-refreshed content takes "the standard attribution 'Contains public sector information licensed under the Open Government Licence v3.0.' set out in the OGL and, where possible, include a link to the publication of the Open Government Licence". "You must not attribute the content to the NHS website or cite the NHS specifically as the source of the adapted, updated or non-refreshed content." | **Changed on 10 Dec 2026:** the help page now shows the OGL attribution with a link to the licence, and no longer names the NHS or links to the NHS page as its source. Note: on 10 Dec 2026 the opening words of 3.6(b) on the live page appear to be missing (it reads "If you:" followed by the two refresh-frequency bullets); its consequence and its list of examples make clear that it covers adapted content. A licensing reviewer should confirm this reading. |
| 3.6(b), last paragraph | "Any adaptation of NHS Website Content or use of non-refreshed NHS Website Content may invalidate its formal clinical approval; therefore if you use any such NHS Website Content you will bear any risk associated with such adaptation or failure to refresh." | Bloat Buddy bears the risk of the adaptation. Adapting the text does **not** remove liability, and the NHS clinical approval does not carry over to the adapted text. A clinical review of the adaptation is still needed (section 7). |
| 3.7 | Recommends refreshing copies every 24 hours. | Applies to copies. For the adapted text, see "Next review" above. |
| 3.8 | No use with a service that is "illegal, derogatory or otherwise objectionable or that brings the NHS into disrepute"; personal data processed "in association with" the content must follow data protection law (the terms name the UK GDPR regime). | The help page collects nothing and works without signing in. The account's data handling is covered by the legal checklist (`docs/upgrade-2026-12/legal/` (legal review checklist)). Whether UK law applies to a service aimed at the US, Canada and India is a question for the legal reviewer. |
| 3.9 | NHS medical devices must not be copied, adapted or re-used. | None used. |
| 3.10 | "no specific charge may be levied on any customers or users for access to any NHS Website Content." | The help page is free for everyone, signed in or not, and is never behind Pro. |
| 3.11 | "You may not directly or indirectly suggest any endorsement or approval by the NHS of your site or service". | The NHS is no longer named on the help page or the About page. No text says or suggests NHS approval. |

The OGL itself (version 3.0) adds: acknowledge the source "by including or linking to any attribution
statement specified by the Information Provider(s) and, where possible, provide a link to this licence";
a "Non-endorsement" condition ("does not grant you any right to use the Information in a way that suggests
any official status or that the Information Provider and/or Licensor endorse you"); and "No warranty".

## 3. Other places that mention the NHS (not changed, for the licensing reviewer)

These are written in Bloat Buddy's own words and name the NHS as one of the sources of a general fact.
They are not copies of the help-page text. Whether 3.6(b) reaches them is a question for a licensing
reviewer; they are listed so nothing is missed. None was changed, because they are approved content.

| Where | Text | Shown now? |
|---|---|---|
| `content/cards.ts` | Six tips and two mind-body cards list "NHS" as a source with a link; two say "The NHS suggests…" (late meals, tummy massage) | Daily cards are off on the beta settings; on in the default settings |
| `content/articles.ts` | Learn outlines list "NHS" among their sources | Learn is off on the beta settings |
| `src/lib/domain/experiments.ts` | Experiment sources such as "NIDDK, NHS" | Experiments are off |
| `src/lib/reviewed-ingredients.ts` | "Source: NIDDK and NHS" under two ingredient notes in the meal sheet | Yes, when those ingredients are typed |
| `src/lib/wording.ts` `AI_FIXED_TEXT` | "(sources: NIH, NHS)" | Only with real AI, which is off |
| `docs/data/Bloat_Config_v4.3.json` `doctor_line` | "The NHS suggests seeing a doctor…" | No: removed from every screen and API by D47 |
| Help page version `nhs-bloating-2026-11-07` | An internal record of which version of the advice a person saw | Stored with the person's onboarding record and in their data export; not on any screen. Kept because the advice text did not change (as in choice 11). |

## 4. Comparison with the NHS page (warning signs)

All 13 warning signs on the NHS page are kept in substance. "Same" means the meaning is unchanged.

| NHS box (as at 101226) | NHS wording | App wording (US example) | Result |
|---|---|---|---|
| Immediate action: "Call 999 or go to A&E if: You have bloating with a swollen stomach and:" | "you have a stomach ache that is severe and came on very suddenly" | Heading "Call 911 now if you have bloating with a swollen stomach and:" + "stomach pain that is severe and came on very suddenly" | Same |
| | "you're vomiting blood or your vomit looks like ground coffee" | "you are vomiting blood, or your vomit looks like coffee grounds" | Same |
| | "you have severe difficulty breathing – you're gasping, choking or not able to get words out" | "severe difficulty breathing – you're gasping, choking or unable to get words out" | Same |
| Urgent advice: "Ask for an urgent GP appointment or call 111 if:" | "you have bloating with vomiting (being sick), diarrhoea or constipation" | Heading "Contact a doctor today or go to urgent care if you have bloating and:" + "vomiting, diarrhoea or constipation" | Same |
| | "you have bloating with a stomach ache" | "stomach pain" | Same |
| | "you have a high temperature (fever), or feel hot, cold or shivery" | "a high temperature, or you feel hot, cold or shivery" | Same (the NHS bullet does not repeat "with bloating"; the app's heading adds it) |
| | "you have a swelling or lump in your tummy" | "a swelling or lump in your tummy" | Same (as above) |
| | "you cannot pee, poo or fart" | "you can't pee, poo or pass gas" | Same |
| | "you have a burning feeling in your chest caused by stomach acid travelling up towards your throat (acid reflux)" | "a burning feeling in your chest from stomach acid (acid reflux)" | Same |
| Non-urgent advice: "See a GP if:" | "you feel bloated regularly" | Heading "Book a regular appointment with a doctor if:" + "you feel bloated regularly" | Same |
| | "you've tried changing your diet but keep feeling bloated" | "you've tried changing what you eat and still keep feeling bloated" | Same |
| | "you have bloating and unintentional weight loss" | "you have bloating and are losing weight without trying" | Same |
| | "you have bloating and also have blood in your poo" | "you have bloating and blood in your poo" | Same |

Differences that are not warning signs (owner questions, not changed, because safety wording is never
changed without the owner):

1. The NHS emergency box says "Call 999 **or go to A&E**". The app says "Call {number} now" and does not
   mention going to an emergency department.
2. The NHS emergency box adds: "Do not drive to A&E. Ask someone to drive you or call 999 and ask for an
   ambulance. Bring any medicines you take with you." The app does not include this.
3. The NHS page's opening says "see a GP if you feel very bloated, you're often bloated or it does not go
   away". The app keeps "you feel bloated regularly" only.
4. The NHS page mentions ovarian cancer under causes. Since D47 the app gives no individual cancer
   sentence; the general help page never contained it.

## 5. Emergency numbers

The three official pages refuse automated readers: 911.gov answered "Access Denied", the CRTC page
showed a browser check that needs a host this session may not reach, and 112.gov.in answered "upstream
request failed". No attempt was made to get past those checks. The numbers were confirmed on 10 Dec 2026
from search results on the official domains. **Not checked by a person in a browser.**

| Country | App | Official source | Note |
|---|---|---|---|
| United States | 911 | FCC, "911 and E911 Services" (fcc.gov/general/9-1-1-and-e9-1-1-services); 911.gov "Calling 911" (National 911 Program, NHTSA) | The FCC designated 911 as the national emergency number (FCC 00-327). |
| Canada | 911 | CRTC, "9-1-1 services" (crtc.gc.ca/eng/phone/911/) | The CRTC regulates the carriers; call centres are provincial, territorial or municipal. |
| India | 112 | Ministry of Home Affairs, "Emergency Response Support System (ERSS)" (mha.gov.in); 112.gov.in | Single number 112 through each state's ERSS; existing numbers (100, 101, 108, 181) are being integrated into 112. Owner question: whether to mention 108 (ambulance), which still runs in many states. |
| Other or unknown | none | — | Generic wording: "contact your local emergency services". |

Care routes ("urgent care", "a doctor") are the owner's adaptation of 18 Nov 2026 (choice 11). They were
not checked against official sources for each country. **Not checked.**

## 6. What changed in the app on 10 Dec 2026

- Help page: the line under the warning signs now reads "Contact routes and the emergency number are
  changed for your country. This page is general information, not medical advice." and, below it,
  "Contains public sector information licensed under the Open Government Licence v3.0." with a link to
  the licence. The "Adapted from NHS, Bloating" label and the nhs.uk link are gone. The warning signs and
  headings are unchanged.
- `GET /v1/help` returns `attribution` and `licenceUrl` in place of the old `sourceUrl`; the `source`
  text no longer names the NHS.
- About page: the promise now reads "The page on when to get medical help is general information, the
  same for everyone. It contains public sector information licensed under the Open Government Licence
  v3.0, with contact routes and the emergency number for your country."

## 7. Still needed (Blocked by external approval)

1. Licensing review: confirm the reading of 3.6(b), and decide on the NHS mentions in section 3.
2. Clinical review of the adaptation (3.6(b) says NHS clinical approval may not carry over).
3. Owner decisions on the four differences in section 4 and the 108 question in section 5.
4. A person to open the three emergency-number pages in a browser and confirm them.
