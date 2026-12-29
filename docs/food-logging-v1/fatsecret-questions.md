# Questions for FatSecret

> **Updated on 25 December 2026.** FatSecret answered the main questions in writing on 24 December 2026. The answer is recorded in
> [fatsecret-permission.md](fatsecret-permission.md). **Nine more questions are open. The founder has sent all nine** (confirmed on 29 December 2026). **No answer has arrived yet.** The message is below, as prepared. Until answers
> come, the table under it says what waits for each.

This is a plain reading, not legal advice. The sections after the message describe the general terms as read on 23 December 2026.

## The message with nine questions

> Subject: Follow-up on storage and hosting for Bloat Buddy, Premier Free
>
> Hello,
>
> Thank you for the upgrade to Premier Free and for your written confirmation of 24 December 2026. Nine short questions remain:
>
> 1. If our access ends one day, may people keep the foods they already logged (name, brand, restaurant item, serving, amount and IDs)?
> 2. May a person save a logged food as a favorite, or in a meal or recipe they reuse, and may we keep its name, brand and serving for that?
> 3. May logged food names appear in a person's own data download, in PDF reports they create, and behind a link they share with a doctor? How
>    should the credit look in those places?
> 4. Our server runs on Vercel, where outgoing addresses change. We want to keep the list of allowed addresses restricted. Which ways do you support, for example fixed outgoing
>    addresses or a small relay of our own?
> 5. Your confirmation mentions ingredient declarations "where available". We found none in foods.search v6 and food.get v6. Is there a way to read them?
> 6. How many requests per second does Premier Free allow?
> 7. If a US user moves abroad, may they keep the foods they already logged?
> 8. How long does FatSecret retain application API search words, request metadata and food identifiers? Are those records used for analytics, profiling, model training, advertising
>    or independent purposes? What contractual privacy protections are available?
> 9. Can FatSecret verify attribution and licensing compliance through publicly accessible material or a dedicated synthetic demonstration without receiving access to private accounts or
>    health records?
>
> Thank you.

Send it as a reply to their message. Do not include any key or any person's data.

### What waits for each answer

| # | Until it is answered | Blocks |
|---:|---|---|
| 1 | "Remove" is prepared. A qualified review is needed as well | FatSecret for real people |
| 2 | Favorites, saved meals and recipes stay closed for these foods | Only those functions |
| 3 | Names stay out of downloads, reports and links | FatSecret for real people |
| 4 | Only tests from a registered address | FatSecret on a hosted server |
| 5 | Ingredients stay unknown | |
| 6 | At most 5 a second | Switching it on |
| 7 | Old records stay, new searches stop | FatSecret for real people |
| 8 | No real person's words go there | FatSecret for real people |
| 9 | It gets no account and no access | FatSecret for real people |

## What its pages say about keeping data

| Topic | Finding | Source |
|---|---|---|
| Kept for good | ID numbers only, such as food, serving, recipe, diary-entry and saved-meal IDs | Storable data page |
| Everything else | At most 24 hours, then removed or fetched again. Food and brand names are not on the list | Storable data page; Terms 1.5 |
| On the person's own phone | Staff said in 2023 and 2024 that details may be stored on the device, but not on our server. The written rules do not say this | Developer forum |
| On our server | Staff said on 5 Jan 2026 that only food IDs are allowed by default, but many clients have custom storage permission | Developer forum |
| Premier Free | The plan table ticks "custom caching and data storage permissions". It does not say what is included or how to ask | Editions page |
| If access ends | All content must go at once, including what could be kept for good. No exception for people's diaries was found | Terms 1.5 |
| Changes | FatSecret can change the terms at any time, and can take an item off the "keep" list | Terms 1.1 and 1.5 |

**These general rules alone would not let a diary keep food names.** The written answer of 24 December 2026 now allows it for logged foods.

## Other open concerns

1. **Health use.** Terms 1.7 forbids using it to give diet, nutrition or health advice or diagnosis. Its attribution page
   describes health apps as a normal use. The two do not match.
2. **Its own diary feature.** FatSecret can hold diary entries itself. We should not use it: it would give an outside
   company a record of what a person ate.
3. **Call limit.** The plan table says Premier Free is unlimited. The terms say 5,000 a day.
4. **Credit.** Premier Free must show FatSecret's credit wherever its data appears, and also on a page open to people who
   are not signed in, on our website and in any app store listing.
5. **Monitoring.** The terms let FatSecret crawl and monitor the app, and we may not block it. That needs a privacy
   check.
6. **Eligibility.** Premier Free is for start-ups under US$1M in both revenue and funding. What happens after that is a
   quote.
7. **Not read:** one staff answer of 13 May 2026, on storing daily totals, did not load.

## If an answer arrives

Keep the original with its date and sender outside this public repository. Record here only what it allows and forbids, as in [fatsecret-permission.md](fatsecret-permission.md). An answer changes nothing by itself: the
clearance needs the security agent and a qualified review.

## If there is no answer

The plan works without it: **FatSecret stays off for real people.** Food logging goes on with USDA, our own list, Build a meal and typing. Accepting the risk instead of an answer is not possible any more.

## Sources

[Terms](https://platform.fatsecret.com/terms) ·
[Storable data](https://platform.fatsecret.com/docs/guides/storable-data) ·
[Editions](https://platform.fatsecret.com/api-editions) ·
[Attribution](https://platform.fatsecret.com/attribution) ·
[Diary entry method](https://platform.fatsecret.com/docs/v1/food_entry.create) ·
Forum answers of [Nov 2023](https://groups.google.com/g/fatsecret-platform-api/c/b4leh4EXqwo),
[Nov 2024](https://groups.google.com/g/fatsecret-platform-api/c/ny3xjFOWYLI) and
[Jan 2026](https://groups.google.com/g/fatsecret-platform-api/c/0zKfBq2sLb0)
