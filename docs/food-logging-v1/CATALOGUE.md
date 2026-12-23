# Recommended future food catalogue

A proposal, written on 23 December 2026 from the measured results in [BENCHMARK.md](BENCHMARK.md). **Nothing here is
built or approved.** It needs FL-06, FL-13 and a separate yes for Phase 2.

## Recommendation

**Keep our own searchable copy of USDA's data, and do not call USDA while people type.** Add restaurants through private
entries first, and through FatSecret only if it gives written permission.

| Why | Measured |
|---|---|
| USDA's search hides products it has | 5 of 8 supermarket misses were in the data |
| Its speed does not suit search as you type | 0.65 s typical, 1.06 s slow |
| It has a shared hourly limit | 1,000 in the guide, 3,600 in its replies |
| It does not fix spelling | "chobanni vanila" failed |
| Barcodes need one format | 3 of 6 as printed, 6 of 6 once converted |
| Privacy | With our own copy, what someone types never leaves our server (FL-16) |

## The parts

| Part | Source | Notes |
|---|---|---|
| 1. Everyday foods | USDA FNDDS and Foundation | Extends today's 5,212 names. Household portions included |
| 2. Packaged foods | USDA Branded, US records | Barcode, brand, name, pack size, serving, ingredients, dates |
| 3. Older chain items | USDA FNDDS and SR Legacy | About 178 names across 10 chains. Shown with their year (FL-18) |
| 4. Private foods | The person | Always available, never shared. The answer for Chipotle and any other gap |
| 5. Restaurant service | FatSecret, only with permission | Separate and switched off until then. Nothing of theirs is copied into parts 1 to 3 |
| 6. Extra barcodes | Open Food Facts, only after a licence review | Kept in its own table, never mixed |

## Rules for loading the data

1. Load from USDA's twice-yearly download, not by calling the API again and again. Record the release and its checksum,
   as today's list does.
2. Store every barcode as 14 digits. Convert every scan the same way and check its last digit.
3. Search the brand and the name together. This fixes "WHOLE MILK" by Great Value.
4. Group records with the same brand and name, then let the person pick the pack size.
5. Tidy the units ("GRM" to g, "MLT" to ml). If a unit makes no sense, show no serving. Never guess.
6. Keep the supplier's date and show it on older records.
7. Leave out nutrients, unless the owner changes FL-08.
8. Skip foods the app already leaves out, such as infant foods.

## Rules for search

- Order: exact barcode; the person's own recent foods and favorites; exact brand and product; everyday foods; the rest.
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

434,125 packaged foods, at about 340 characters each for name, brand and ingredients, is roughly 150 MB of text before
indexes. The average comes from the test's records, not a random sample, so treat it as a rough guide. Indexes could
double it or more. **Check it against the Supabase plan before deciding.** Leaving ingredients out of the search copy, or
loading only common brands first, would cut it a lot.

## What to test before launch

- The same 100 searches on our own index, then 500. Targets stay as in the handoff.
- At least 100 barcodes from products bought in shops.
- Search speed with the full list loaded.

## What not to claim

Do not say "every food", "all brands" or "all restaurants". The evidence supports: "Search everyday foods and many US
supermarket products. Add anything else yourself."
