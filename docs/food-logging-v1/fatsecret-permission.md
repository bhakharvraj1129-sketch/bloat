# FatSecret: what was allowed in writing

**Recorded on 25 December 2026, revised on 26 and 29 December.** This file keeps the answer of FatSecret's support as evidence, and keeps three things apart: what they
said, how we read it, and what is still open. It is a plain reading, not legal advice.

## The evidence

| Topic | Record |
|---|---|
| Who | FatSecret support, in writing, to the founder |
| When | 24 December 2026 |
| What we hold here | The founder's summary, passed on with Prompt C.3. **Claude Code has not seen the original message** |
| Where the original should stay | With the founder, unchanged, with its date and sender. Not in this public repository, because it can hold names and addresses |
| Account | Upgraded to **Premier Free**. Checked on 25 December: sign-in works, and the Premier functions answer |

## What the answer allows and forbids

"Explicit" means it is in the founder's summary of the message.

| # | Point | Status |
|---:|---|---|
| 1 | Access to the US data: generic foods, supermarket brands and large US restaurant chains | Explicit. **Checked** |
| 2 | Premier functions such as autocomplete and food categories | Explicit. **Checked** |
| 3 | Unlimited requests in normal use, with fair use and a limit per second | Explicit. The number per second was not given |
| 4 | For foods a person **logged**: food ID, serving ID, food name, brand, restaurant item name, chosen serving and amount, and ingredient lists where available, stored on our server **without a time limit** and synchronized between the person's devices | Explicit |
| 5 | Meal and daily totals, without a time limit | Explicit. **Not used:** no calories or macros in V1 (FL-08) |
| 6 | Raw nutrition values of single foods, unencrypted on our server | At most 24 hours. **We keep none at all** |
| 7 | A digestive symptom diary and a personal food diary | Explicit, under the conditions in 8 and 9 |
| 8 | No automatic medical diagnosis, and no clinical treatment plan | Explicit condition |
| 9 | A clear notice that the information does not replace professional medical advice, evaluation or treatment | Explicit condition |
| 10 | Credit wherever FatSecret content appears, on our website, in at least one place open to everyone, and in app store listings | Explicit condition |
| 11 | US only | Explicit. Another country needs its own licence: $3,000 a month, or $1,500 for eligible start-ups |

## How we read it

These are our conclusions. FatSecret did not say them.

| Reading | Why |
|---|---|
| The permission covers a person's **own logged meals**. It is not a permission to copy the catalogue | It speaks of "user-logged" data |
| Search results are not logged food. The general rule of at most 24 hours applies to them. **We plan to keep none** | FatSecret answers in about 0.2 seconds, so a copy would gain little |
| Insights such as "patterns in your own records" are not a diagnosis | The app already avoids diagnosis and advice. A qualified person should confirm it |
| "US only" means people who live in the US, as they told us at sign-up | The licence speaks of countries. Bloat Buddy also accepts people from Canada and India. **They get no FatSecret foods** |
| The permission changes the general terms only where it says so | The terms still say that everything must go when access ends |

## What is still open

**Until FatSecret answers, the safer side is planned.**

| # | Question | Planned until then |
|---:|---|---|
| Q1 | If our access ends, may people keep the foods they already logged? The general terms say all content must be removed | Every such food is marked with its source. Two rules are ready, "retain" and "remove" ([SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 5). **It has to be settled before real people** (FL-32) |
| Q2 | May a logged food become a **favorite**, or part of a **saved meal**? | No. The app can still repeat a logged meal from the history |
| Q3 | May logged names appear in a person's data download, in PDF reports, and behind a link shared with a doctor? How does the credit look there? | Tests with made-up accounts only. **Real people get FatSecret only after this answer and a qualified review.** Accepting the risk is not enough. In the download, FatSecret's fields are left out and say so |
| Q4 | Our hosting uses changing internet addresses. May the list of allowed addresses be open to all, or is there a better way? | Only tests from known addresses (FL-27). **An open list is rejected** |
| Q5 | Where can ingredient lists be read? The message mentions them "where available", but no answer of the API holds one, and staff wrote on 3 September 2026 that none are published | None are expected. USDA is the only source for labels |
| Q6 | How many requests per second are allowed? | At most five at the same moment |
| Q7 | May the app keep a person's logged foods if they later move out of the US? | Yes for what is logged. No new FatSecret searches |
| Q8 | How long does FatSecret keep search words, request data and food numbers, and what does it use them for? What privacy protection does the contract give? | No real person's words go there |
| Q9 | Can FatSecret check the credit and the licence with public pages or a made-up demonstration, without access to private accounts or health records? | It gets no account and no access |

The message with these questions is in [fatsecret-questions.md](fatsecret-questions.md). **The founder has sent all nine. No answer has arrived yet** (29 December 2026).

## Where the terms and the answer differ

| Topic | General terms | Answer of 24 December |
|---|---|---|
| Requests | 5,000 a day | Unlimited in normal use |
| Food names | Not on the list of things that may be kept | May be kept for logged foods |
| Health use | No diet, nutrition or health advice or diagnosis | A symptom diary is fine under conditions |
| After access ends | Everything must be removed | Not mentioned (Q1) |

FatSecret can change its terms at any time. So the written answer should be kept, and the terms read again before launch.

## Sources

The founder's summary in Prompt C.3 ·
[Terms](https://platform.fatsecret.com/terms) ·
[Storable data](https://platform.fatsecret.com/docs/guides/storable-data) ·
[Editions](https://platform.fatsecret.com/api-editions) ·
[Attribution](https://platform.fatsecret.com/attribution) ·
[Staff on ingredients, 3 Sep 2026](https://groups.google.com/g/fatsecret-platform-api/c/Jec2bCZIvSI) ·
[Staff on allowed addresses, 29 Oct 2026](https://groups.google.com/g/fatsecret-platform-api/c/9EQkgwwPoHc). All read on 25 December 2026.
