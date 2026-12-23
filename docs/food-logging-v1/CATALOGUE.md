# Recommended future food catalogue

A proposal, written on 23 December 2026 from the measured results in [BENCHMARK.md](BENCHMARK.md). **Nothing here is
built or approved.** It needs FL-06, FL-13 and a separate yes for Phase 2.

**Barcodes are not in V1** (owner, 23 Dec 2026, FL-05). See "For a future version" at the end.

The full design is now in [DATABASE.md](DATABASE.md). If the two differ, that file wins.

## Recommendation

**Keep our own searchable copy of USDA's data, and do not call USDA while people type.** Add restaurants through private
entries first, and through FatSecret only if it gives written permission.

| Why | Measured |
|---|---|
| USDA's search hides products it has | 5 of 8 supermarket misses were in the data |
| Its speed does not suit search as you type | 0.65 s typical, 1.06 s slow |
| It has a shared hourly limit | 1,000 in the guide, 3,600 in its replies |
| It does not fix spelling | "chobanni vanila" failed |
| Privacy | With our own copy, what someone types never leaves our server (FL-16) |

## The parts

| Part | Source | Notes |
|---|---|---|
| 1. Everyday foods | USDA FNDDS and Foundation | Extends today's 5,212 names. Household portions included |
| 2. Packaged foods | USDA Branded, US records | Brand, name, pack size, serving, ingredients, dates. No barcode numbers |
| 3. Older chain items | USDA FNDDS and SR Legacy | About 178 names across 10 chains. Shown with their year (FL-18) |
| 4. Private foods | The person | Always available, never shared. The answer for Chipotle and any other gap |
| 5. Restaurant service | FatSecret, only with permission | Separate and switched off until then. Nothing of theirs is copied into parts 1 to 3 |

## Rules for loading the data

1. Load from USDA's twice-yearly download, not by calling the API again and again. Record the release and its checksum,
   as today's list does.
2. Search the brand and the name together. This fixes "WHOLE MILK" by Great Value.
3. Group records with the same brand and name, then let the person pick the pack size.
4. Tidy the units ("GRM" to g, "MLT" to ml). If a unit makes no sense, show no serving. Never guess.
5. Keep the supplier's date and show it on older records.
6. Leave out nutrients, unless the owner changes FL-08.
7. Skip foods the app already leaves out, such as infant foods.

## Rules for search

- Order: the person's own recent foods and favorites; exact brand and product; everyday foods; the rest.
- Allow small spelling mistakes. PostgreSQL has an add-on for this (`pg_trgm`), not switched on today.
- If a chain name is typed and there is no chain item, say so and offer a private entry. Never show a bottled drink or a
  chipotle-pepper food as the restaurant's own.
- "Not found" is a normal answer.

## Saving a meal

- Use the existing `meals` and `meal_items` tables. No second diary.
- Save the name, the amount the person chose, the source, its record number and its release. Later catalogue changes
  never alter an old meal. USDA's licence allows this.
- Label ingredients may **suggest** food groups. Only the person's answer counts. Missing means unknown.
- For FatSecret, save only the ID numbers it allows, unless it agrees to more. A name the person typed is their own.

## Size

Now measured on an even sample: about 360 MB for all 434,125 packaged foods with indexes, and twice that during a safe
update. The Free plan allows 500 MB, so V1 should start with up to 100,000 foods (FL-19). Details: [DATABASE.md](DATABASE.md),
section 8. This replaces the first rough figure of 150 MB, which was for text only.

## What to test before launch

- The same searches on our own index, without the seven barcode ones, then 500. Targets stay as in the handoff.
- Search speed with the full list loaded.

## What not to claim

Do not say "every food", "all brands" or "all restaurants". The evidence supports: "Search everyday foods and many US
supermarket products. Add anything else yourself."

## For a future version: barcodes

Not in V1. Kept here so the work is not lost. The results are in [BENCHMARK.md](BENCHMARK.md).

- USDA mixes 12-digit and 14-digit codes: 3 of 6 test codes were found as printed, and 6 of 6 as 14 digits. Store all codes
  as 14 digits, and convert each scan the same way.
- The V1 catalogue can add the codes later by USDA record number, from the same release.
- Still to settle then: phone browser support, camera permission, a "not found" path, a larger test with products bought in
  shops, and a licence review if Open Food Facts is wanted.
