# Legal review checklist (D50)

Date: 10 Dec 2026. **A working list for the owner and the lawyers who review Bloat Buddy. It is not legal advice, not a compliance statement and not a legal opinion.** Nothing here says Bloat Buddy complies with any law in any country, and there is no claim of worldwide compliance. No lawyer, regulator, clinician or statistician has reviewed the app or these notes. No company, address, ownership, support address, insurance or professional review has been invented: where one is needed it is listed in section 6.

India is the first market. The United States and Canada are listed for later; the app is not offered there.

## 1. How to read this list

Each requirement has one row:

- **Source and section:** the law, rule or guidance, and the section that sets the requirement.
- **Kind:** *Law* (an Act passed by a legislature), *Rule* (binding rules or regulations made under a law), *Guidance* (a regulator's published view: not law, but shows how the regulator reads the law), or *Product decision* (Bloat Buddy's own choice, not required by any source).
- **In force:** the date the requirement applies, where the source says so.
- **Applies?** whether it seems to reach Bloat Buddy, and why. This is a question for the lawyer in every row, not an answer.
- **Evidence:** what the app does today, with the test or document that shows it.
- **Status:** the brief's status words only: *Complete, Tested locally, Hosted and verified, Disabled, Deferred, Excluded, Blocked by external approval, Not checked.*
- **Still to do** and **approval needed**.
- **Checked:** how the source was read in this review.
  - *Read:* the primary text was read on 10 Dec 2026 (copies kept in the session's scratchpad, not in the repository).
  - *Listing:* seen only in search results or law-firm and news summaries. **Unverified**: the primary text must be read before relying on it.
  - *Not re-read:* known from before this review; the source was not opened again. Verify before relying on it.

No row gives a risk level. Words such as low, moderate or high risk are not used, because no regulator has classified this app.

## 2. India (first market)

### 2.1 Medical device status

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| IN-1 | Software intended for diagnosis, treatment, mitigation or prevention of disease is a medical device and needs the licence for its class | Drugs and Cosmetics Act 1940, s. 3(b); Medical Devices Rules 2017; notification S.O. 648(E) of 11 Feb 2020 bringing all medical devices, including software, under the Rules | Law, Rule | 2017 Rules in force; the 2020 notification phased in | Depends on intended use. Bloat Buddy states it is a general wellness tracker and is designed not to diagnose, treat or recommend care | D47: no urgency classification and no recommendation computed from symptoms (`tests/api/medical-boundary.test.ts`); the fixed help reference (`helpPage` in `src/lib/wording.ts`); wording and claims sweep (`docs/upgrade-2026-12/final-review-2026-12-10.md`, `tests/unit/d49-wording.test.ts`) | Blocked by external approval | Indian regulatory adviser to confirm the intended-use statement, and to look in particular at: the medical-help text, the medicine before-and-after view (P7), the health-conditions record (HC-01, which lists named conditions as the person's own record), the AI ingredient check (off) and Learn and daily cards (off) | Indian regulatory counsel | Not re-read |
| IN-2 | How CDSCO classifies medical device software, and what it leaves out | CDSCO, Guidance Document on Medical Device Software under MDR 2017, CDSCO/MD/GD/MDSW/01/2026, public notice 21 Jul 2026 (draft 21 Oct 2025); reported to leave out general wellness software that makes no disease claim | Guidance | 21 Jul 2026 (per listing) | As IN-1 | As IN-1 | Blocked by external approval | Read the primary document (cdsco.gov.in refused the connection from this environment on 10 Dec 2026; not bypassed) and map each feature to it | Indian regulatory counsel | Listing |

### 2.2 Personal data: Digital Personal Data Protection Act 2023 and Rules 2025

The Act's main duties and most of the Rules start on **13 May 2027**. Until then, the IT Act's section 43A and the SPDI Rules apply (IN-13). Dates below are from G.S.R. 843(E) (the Act's commencement) and Rule 1 of G.S.R. 846(E) (the Rules), both dated 13 Nov 2025, read from MeitY's copies of the gazette. A corrigendum of 16 Dec 2025 is listed by MeitY and was not read.

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| IN-3 | A notice that stands on its own, in clear and plain language, with an itemised description of the personal data and purposes, how to withdraw consent, use rights and complain to the Board | Act s. 5; Rules r. 3 | Law, Rule | 13 May 2027 | Yes, if offered to people in India | Draft notice with placeholders: `legal/privacy-notice-draft.md`; data list: `legal/data-flow-inventory.md` | Blocked by external approval | Fill the owner details (section 6); lawyer to finish the notice; decide languages | Privacy counsel (India) | Read (Rules); Act sections not re-read |
| IN-4 | Consent that is free, specific, informed, unconditional and unambiguous, by a clear affirmative action, as easy to withdraw as to give | Act s. 6 (s. 6(1) to (8) and (10)); Rules r. 3 | Law, Rule | 13 May 2027 (s. 6(9): 13 Nov 2026) | Yes | Consent screens record type, version and time (`consents`); AI consent can be withdrawn in You (`tests/e2e/navigation.spec.ts`); nothing is pre-ticked | Tested locally | Lawyer to confirm the consent wording for each purpose, and whether health records need their own consent | Privacy counsel (India) | Listing for s. 6 detail; Rules read |
| IN-5 | Reasonable security safeguards: encryption or masking, access control, logs and monitoring, backups, a year of logs, contracts with processors | Act s. 8(5); Rules r. 6(1)(a) to (g) | Law, Rule | 13 May 2027 | Yes | Row-level security and server-only writes (`tests/api/privacy.test.ts`); no health data in logs (CLAUDE.md rule; test Q185); free Supabase plan has no automatic backups (D27) | Blocked by external approval | Backups (D27); one year of access logs (r. 6(1)(e)) without health data; data processing terms with Supabase, Vercel, Resend and, if switched on, Anthropic (r. 6(1)(f)) | Owner; privacy counsel | Read |
| IN-6 | Breach notice: to each affected person without delay, and to the Board without delay and in detail within 72 hours | Act s. 8(6); Rules r. 7 | Law, Rule | 13 May 2027 | Yes | None: there is no written breach plan | Blocked by external approval | Write a breach response plan (who decides, how people are told in the app and by email, the Board's form) | Owner; privacy counsel | Read |
| IN-7 | Erase data when its purpose is served, and keep **personal data, traffic data and processing logs for at least one year** for the purposes in the Seventh Schedule | Act s. 8(7); Rules r. 8(1) (Third Schedule classes), r. 8(2) (48 hours' warning), **r. 8(3)** | Law, Rule | 13 May 2027 | r. 8(1) names classes such as large e-commerce, online gaming and social media platforms: probably not Bloat Buddy (lawyer to confirm). **r. 8(3) appears to apply to every Data Fiduciary** | Account deletion removes the person's photos and every row at once (`tests/api/photo-cleanup.test.ts`, `slice-a-account.test.ts`); a tombstone re-deletes after a restore | Blocked by external approval | **Conflict to resolve before 13 May 2027:** the app deletes immediately, while r. 8(3) asks for a year's retention of personal data and logs for State purposes. Lawyer to say what must be kept, where, and how the app explains it | Privacy counsel (India) | Read |
| IN-8 | Publish the business contact of a person who can answer questions about processing; answer grievances within 90 days | Rules r. 9; Act s. 13; Rules r. 14(3) | Law, Rule | 13 May 2027 | Yes | None: no support address yet (D11) | Blocked by external approval | Owner to name the person and address (section 6) | Owner | Read |
| IN-9 | Rights: access, correction, completion, updating and erasure; nominate someone to act after death or incapacity; publish how to use them | Act ss. 11, 12, 14; Rules r. 14 | Law, Rule | 13 May 2027 | Yes | Full export in JSON or CSV (`tests/api/export-complete.test.ts`); edit and delete everywhere (`tests/e2e/mutations.spec.ts`); account deletion | Tested locally (access, correction, erasure). Not built: nomination | Add a way to nominate (s. 14); publish the means (r. 14) | Privacy counsel; owner | Listing for Act detail; Rules read |
| IN-10 | Verifiable parental consent before processing a child's data (under 18); no tracking or targeted advertising directed at children | Act s. 9; Rules r. 10 | Law, Rule | 13 May 2027 | The app is for adults: sign-in needs the box "I am 18 or older" ticked | The form refuses without it ("Bloat Buddy is for adults. Tick the box to confirm you are 18 or older."): `tests/unit/sign-in.test.ts`, `tests/e2e/core.spec.ts` | Tested locally | Lawyer to say whether a yes/no question is enough, or more is needed | Privacy counsel (India) | Read (Rules) |
| IN-11 | Transfers outside India are allowed unless the Government restricts a country or sets requirements | Act s. 16; Rules r. 15 | Law, Rule | 13 May 2027 | Probably: the hosting and email services may store data outside India | Regions not confirmed (`legal/data-flow-inventory.md`, section 5) | Blocked by external approval | Confirm each service's region; watch for any restriction order | Owner; privacy counsel | Read (Rules) |
| IN-12 | Extra duties for a Significant Data Fiduciary (impact assessment, audit, data protection officer) | Act s. 10; Rules r. 13 | Law, Rule | 13 May 2027 | Only if the Government notifies Bloat Buddy or its class. Not expected | None needed now | Not checked | None unless notified | — | Read (Rules) |

### 2.3 Personal data until 13 May 2027: IT Act and SPDI Rules

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| IN-13 | A body corporate handling sensitive personal data (including physical health condition and medical records) needs a published privacy policy, consent for collection, a grievance officer who answers within a month, and reasonable security practices | Information Technology Act 2000, s. 43A; IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules 2011, rules 3 to 5 and 8. Section 43A is omitted by DPDP Act s. 44(2) from 13 May 2027 | Law, Rule | Now, until 13 May 2027 | Depends on whether a body corporate runs the app (section 6) and whether it is offered in India before May 2027 | `/privacy` is a preview stub; the draft notice is not published (D12) | Blocked by external approval | Lawyer to say what applies to the current test preview with invited testers, and to any India beta before May 2027 | Privacy counsel (India) | Not re-read (commencement of s. 44(2) read) |

### 2.4 Consumer protection, advertising, subscriptions and payments

Payments are switched off (D19). These rows matter before any paid plan is sold.

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| IN-14 | No misleading advertisement; health claims must be backed | Consumer Protection Act 2019, s. 2(28), s. 21; CCPA Guidelines for Prevention of Misleading Advertisements and Endorsements 2022 | Law, Guidance | Act in force; Guidelines 2022 | Yes, for the start page, store listings and any marketing | Claims sweep of 10 Dec 2026 (`final-review-2026-12-10.md`); `BANNED_PHRASES` test; no "validated" or medical claims | Tested locally | Lawyer to review the start page and any marketing before launch | Consumer counsel (India) | Not re-read |
| IN-15 | An e-commerce entity shows its legal name, address, customer care and grievance officer; the grievance officer acknowledges within 48 hours and resolves within a month | Consumer Protection (E-Commerce) Rules 2020, r. 4(4) and 4(5); amended in 2026 (reported to add a copy of the recorded complaint) | Rule | 2020; 2026 amendment reported from 1 Jan 2027 | Whether a subscription wellness app is an "e-commerce entity" is a question for the lawyer | None | Blocked by external approval | Owner details (section 6); lawyer's view on applicability | Consumer counsel (India) | Listing |
| IN-16 | No dark patterns, including subscription traps (hard or hidden cancellation), false urgency, confirm-shaming and drip pricing; the 2026 amendment reportedly makes the 2023 Guidelines binding for e-commerce entities, with a yearly self-audit | CCPA Guidelines for Prevention and Regulation of Dark Patterns 2023; E-Commerce Rules r. 4(15) as amended 2026 | Guidance; Rule (as amended) | 2023; amendment reported from 1 Jan 2027 | Yes, for any paid plan | No countdowns, no false urgency, no pre-ticked boxes; the plans screen shows prices from configuration only; cancellation is not built because payments are off | Disabled (payments) | Before payments: cancellation as easy as sign-up, clear renewal terms | Consumer counsel (India); owner | Listing |
| IN-17 | Recurring card or UPI payments: extra authentication when the mandate is set up; the issuer notifies at least 24 hours before each debit | RBI, Digital Payments – E-mandate Framework 2026 (Master Direction, 21 Apr 2026) | Rule (RBI direction) | 2026 | Only with paid plans; Razorpay would carry most of it | Payments off; Razorpay test mode only, later (D19) | Disabled | Confirm the current amount limits in the primary text; agree flows with Razorpay | Owner; payments counsel | Listing |
| IN-18 | Refund and cancellation terms shown before purchase | Consumer Protection Act 2019 and E-Commerce Rules 2020 (as IN-15) | Law, Rule | As above | With paid plans | Terms draft leaves plans and refunds to the owner (`legal/terms-draft.md`, section 6) | Disabled (payments) | Owner to decide refund and renewal terms (D19); prices stay exactly as configured | Owner; consumer counsel | Not re-read |

## 3. United States (later; not offered)

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| US-1 | Stay within general wellness: no reference to specific diseases, clinical conditions or diagnostic thresholds in labelling, interface or function; no alerts that recommend specific clinical action. A note that a health professional may help is allowed only if it names no disease, does not call a value abnormal, gives no clinical threshold and is not ongoing monitoring | FDA, General Wellness: Policy for Low Risk Devices, issued 6 Jan 2026, replacing the 27 Sep 2019 version | Guidance | 6 Jan 2026 | Only if offered in the US | D47 removed urgency classification and symptom-based recommendations; the help page is a fixed reference shown to everyone | Blocked by external approval | US counsel to look at: the health-conditions record (lists named conditions such as IBS and coeliac disease as the person's own record); the medical-help text; Learn and daily cards (off; some name IBS); the AI check (off) | US regulatory counsel | Read |
| US-2 | No unfair or deceptive practices; health claims need competent and reliable scientific evidence | FTC Act s. 5 (15 U.S.C. 45); FTC Health Products Compliance Guidance (Dec 2022) | Law, Guidance | In force | Only if offered in the US | As IN-14 | Not checked | US counsel to review marketing | US counsel | Not re-read |
| US-3 | A vendor of personal health records (an app that holds health information from more than one source, controlled by the person) must notify people within 60 calendar days of discovering a breach, and the FTC at the same time if 500 or more people are affected; an unauthorised disclosure counts as a breach | FTC Health Breach Notification Rule, 16 CFR Part 318, ss. 318.2 to 318.7, as amended at 89 FR 47054 (30 May 2024) | Rule | Amendments effective 29 Jul 2024 | Probably, if offered in the US: the app draws records from the person and, if switched on, from AI suggestions | No sharing with advertisers or analytics services; no breach plan yet | Not checked | US counsel to confirm; breach plan (as IN-6). **The FTC's withdrawal in September 2026 of its 2021 policy statement on health apps does not repeal this rule**: the eCFR text read on 10 Dec 2026 still contains the amended rule | US privacy counsel | Read (rule); Listing (withdrawal) |
| US-4 | Consumer health data: consent to collect, separate consent to share, a consumer health data privacy policy, signed authorisation to sell, a private right of action | Washington My Health My Data Act (RCW 19.373), effective 31 Mar 2024 (small businesses 30 Jun 2024); similar laws in other states (for example Nevada and Connecticut) | Law | 2024 | If offered to people in those states | Not designed for these laws yet | Not checked | US counsel to list the states and duties | US privacy counsel | Listing |
| US-5 | Subscriptions: clear terms before billing, express informed consent, a simple way to cancel; state automatic-renewal laws | Restore Online Shoppers' Confidence Act (15 U.S.C. 8401 to 8405); state laws such as California's automatic renewal law. The FTC's 2024 "click to cancel" amendments to the Negative Option Rule were vacated by the Eighth Circuit on 8 Jul 2025 | Law | In force (ROSCA) | With paid plans in the US | Payments off | Disabled (payments) | As IN-16 | US counsel | Listing (vacatur); ROSCA not re-read |
| US-6 | Children under 13 | COPPA Rule, 16 CFR Part 312 | Rule | In force | App is for adults (sign-in asks "I am 18 or older") | As IN-10 | Not checked | US counsel to confirm | US privacy counsel | Not re-read |

## 4. Canada (later; not offered)

| No. | Requirement | Source and section | Kind | In force | Applies? | Evidence | Status | Still to do | Approval needed | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| CA-1 | Software is a medical device by intended use; simple tools to organise and track health information, with no recommendation to change a treatment, are described as outside the Regulations | Food and Drugs Act; Medical Devices Regulations SOR/98-282; Health Canada, Software as a Medical Device (SaMD): Definition and Classification (final Dec 2019; examples revised later) | Law, Rule, Guidance | In force | Only if offered in Canada | As IN-1 | Not checked | Canadian counsel to map features | Canadian regulatory counsel | Listing |
| CA-2 | Meaningful consent (express for sensitive data such as health), limited collection, safeguards, access; report breaches with a real risk of significant harm and keep breach records | PIPEDA (S.C. 2000, c. 5), Schedule 1 and s. 10.1; Breach of Security Safeguards Regulations; Quebec's private-sector privacy law as amended by Law 25 | Law, Rule | In force | Only if offered in Canada | As IN-3 to IN-9 | Not checked | Canadian privacy counsel | Canadian privacy counsel | Not re-read |
| CA-3 | No false or misleading representations, including health claims | Competition Act, ss. 52 and 74.01 | Law | In force | Only if offered in Canada | As IN-14 | Not checked | Canadian counsel | Canadian counsel | Not re-read |
| CA-4 | Commercial electronic messages need consent; purely transactional messages such as password resets are treated differently | Canada's Anti-Spam Legislation (S.C. 2010, c. 23), s. 6 | Law | In force | The app sends only sign-in and password emails (when switched on) | No marketing email exists | Not checked | Canadian counsel to confirm | Canadian counsel | Not re-read |

## 5. Bloat Buddy's own product decisions (not required by any source above)

These are the owner's choices. They help with several rows above but are not legal requirements in themselves.

| Decision | Where it is enforced | Status |
|---|---|---|
| A general wellness tracker, never a medical product; no diagnosis, urgency classification or care recommendation (D47) | `tests/api/medical-boundary.test.ts`, `tests/unit/d49-wording.test.ts` | Tested locally |
| Medical-help text is fixed adapted public sector information with the Open Government Licence attribution; never attributed to the NHS | `help-page-provenance.md`; `OGL_ATTRIBUTION` in `src/lib/wording.ts` | Tested locally |
| No advertising, no third-party analytics or error-reporting service, no sale of data | `legal/data-flow-inventory.md` | Complete (by design) |
| No health data in logs, analytics events or error reports | CLAUDE.md rule; test Q185 | Tested locally |
| Clients read only their own rows and cannot write; every write goes through the server | `tests/api/privacy.test.ts` | Tested locally; hosted on `bloat-test` |
| Real AI off; spending zero (D46) | `BLOAT_AI_PROVIDER=off` on the preview | Disabled |
| Payments off (D19); public sign-up closed | Supabase sign-ups off; hosted check of 27 Nov 2026 | Disabled |
| Email sending off until a sender is set up and real delivery tested (D45) | `BLOAT_PASSWORD_RESET` unset; `docs/upgrade-2026-12/email-and-ai-setup.md` | Disabled |
| Food names from USDA FoodData Central (CC0), names only (D56) | `food-catalogue.md`; `tests/unit/food-names.test.ts` | Tested locally |

## 6. Details only the owner can give

None of these was invented. Each is needed before the notice and terms can be finished.

1. The legal entity that runs Bloat Buddy: its name, type (for example a company or a sole proprietor), registration number and registered address (D11, D50).
2. A monitored support address, and the sending domain for Resend (D45).
3. The person who answers questions about personal data (DPDP Rules r. 9) and, if the lawyer says one is needed, a grievance officer (SPDI Rules; E-Commerce Rules r. 4).
4. The countries where Bloat Buddy will be offered, and from when.
5. The minimum age in each country (sign-in asks the person to confirm "I am 18 or older").
6. Retention: backup period (D27), inactive accounts, server-only tables, and the answer to the Rule 8(3) conflict (IN-7).
7. Where each service stores data (Supabase, Vercel, Resend; Anthropic if AI is switched on), and whether data processing terms are in place with each.
8. Paid plans: renewal, cancellation and refund terms (D19). Prices are not changed here.
9. Who will review: Indian regulatory counsel, Indian privacy and consumer counsel; later US and Canadian counsel; a statistician for the exploratory comparisons (G, item 13 of the brief).
10. Any insurance. None is assumed.

## 7. Open legal questions for the first review

1. **DPDP Rule 8(3) against immediate deletion** (IN-7).
2. **Which law applies to the current invited test preview** (IN-13): who is the data fiduciary or body corporate, and are testers in India?
3. **Medical device status of specific features** (IN-1, IN-2, US-1): the medical-help text, the medicine before-and-after view, the health-conditions list and, if ever switched on, AI suggestions, Learn and daily cards.
4. **Cross-border processing** (IN-11): AI photos and dish text to Anthropic if switched on (D46); email addresses to Resend.
5. **E-commerce entity status** for a subscription app (IN-15, IN-16).

## 8. Sources read in this review

| Source | Where it was read | Date read |
|---|---|---|
| DPDP Rules 2025, G.S.R. 846(E), 13 Nov 2025 | MeitY's PDF of the gazette (meity.gov.in, static uploads 2025/11) | 10 Dec 2026 |
| DPDP Act 2023 commencement, G.S.R. 843(E), 13 Nov 2025 | MeitY's PDF of the gazette | 10 Dec 2026 |
| FDA, General Wellness: Policy for Low Risk Devices, 6 Jan 2026 | fda.gov PDF | 10 Dec 2026 |
| FTC Health Breach Notification Rule, 16 CFR Part 318 | ecfr.gov | 10 Dec 2026 |

Could not be read from this environment (not bypassed): cdsco.gov.in (connection refused), egazette.gov.in (certificate could not be verified), ftc.gov press pages (served an error page to automated readers), pib.gov.in (not on this environment's allowed list).
