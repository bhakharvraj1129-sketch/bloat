# Questions for FatSecret

> **Updated on 25 December 2026.** FatSecret answered the main questions in writing on 24 December 2026. The answer is recorded in
> [fatsecret-permission.md](fatsecret-permission.md). **Seven smaller questions are open.** The message for them is below. It has not been sent. The founder
> decides (FL-15).

This is a plain reading, not legal advice. The sections after the message describe the general terms as read on 23 December 2026.

## The new message, a draft

> Subject: Follow-up on storage and hosting for Bloat Buddy, Premier Free
>
> Hello,
>
> Thank you for the upgrade to Premier Free and for your written confirmation of 24 December 2026. Seven short questions remain:
>
> 1. If our access ends one day, may people keep the foods they already logged (name, brand, restaurant item, serving, amount and IDs)?
> 2. May a person save a logged food as a favorite, or in a meal they reuse, and may we keep its name, brand and serving for that?
> 3. May logged food names appear in a person's own data download, in PDF reports they create, and behind a link they share with a doctor? How
>    should the credit look in those places?
> 4. Our server runs on Vercel, where outgoing addresses change. What do you recommend for the list of allowed addresses?
> 5. Your confirmation mentions ingredient declarations "where available". We found none in foods.search v6 and food.get v6. Is there a way to read them?
> 6. How many requests per second does Premier Free allow?
> 7. If a US user moves abroad, may they keep the foods they already logged?
>
> Thank you.

Send it as a reply to their message. Do not include any key or any person's data.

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

## If there is no answer

The plan works without it, on the safer side: FatSecret foods can be logged, but not made favorites or put in saved meals, and real people get no
FatSecret search before questions 1 and 3 are answered, or the founder accepts that risk in writing.

## Sources

[Terms](https://platform.fatsecret.com/terms) ·
[Storable data](https://platform.fatsecret.com/docs/guides/storable-data) ·
[Editions](https://platform.fatsecret.com/api-editions) ·
[Attribution](https://platform.fatsecret.com/attribution) ·
[Diary entry method](https://platform.fatsecret.com/docs/v1/food_entry.create) ·
Forum answers of [Nov 2023](https://groups.google.com/g/fatsecret-platform-api/c/b4leh4EXqwo),
[Nov 2024](https://groups.google.com/g/fatsecret-platform-api/c/ny3xjFOWYLI) and
[Jan 2026](https://groups.google.com/g/fatsecret-platform-api/c/0zKfBq2sLb0)
