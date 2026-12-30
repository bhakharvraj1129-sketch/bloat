# Samples for building screens

For **GPT Astra**. 162 made-up requests and answers for the contract `food-2`, so screens can be built before the server exists.
All were checked against [API-CONTRACT.md](../API-CONTRACT.md) on 29 December 2026: 888 checks, all passed.

**These are samples, not real use.** The people, ids, meals and signed copies are made up. The foods are public USDA records, in the public domain
(CC0). Brand and chain names appear only as plain text, and nobody named here works with us. Nothing in these files is a statement about a
product today.

**No sample holds real FatSecret data,** because its licence does not allow that. "Sample Grill" and "Sample Market" do not exist, and their keys start with
`fs-sample-`. The credit text is the real one.

## The files

| File | Samples | Shows |
|---|---:|---|
| [state.json](state.json) | 10 | Is food logging on, what may be asked, and what the person allows |
| [permissions.json](permissions.json) | 17 | Allowing and withdrawing one service |
| [search.json](search.json) | 44 | Quick and wider search, further rows, and every state |
| [detail.json](detail.json) | 11 | One food: sizes, weights, label prompts |
| [home.json](home.json) | 4 | The start of food search, and the complete lists |
| [own-foods.json](own-foods.json) | 11 | Own foods and favorites |
| [saved-meals.json](saved-meals.json) | 10 | Saving, reading and changing a saved meal |
| [builder.json](builder.json) | 1 | Parts for Build a meal |
| [meals.json](meals.json) | 33 | Saving, repeating, reading, changing and deleting a meal |
| [diary.json](diary.json) | 10 | Today and the day: new screens, old screens, food logging switched off |
| [errors.json](errors.json) | 11 | Errors that any call can give |
| [contract.schema.json](contract.schema.json) | | The contract as JSON Schema, for tools |

## The form of a sample

| Field | Holds |
|---|---|
| `id` | A fixed name. Use it in tests and notes |
| `title` | What it shows, and what the screen must take care of |
| `request` | `method`, `path`, `headers` and `body`. The sign-in part is left out |
| `response` | `status`, `headers` and `body`. **null** means no answer came at all |
| `schema` | The names of the shapes in [contract.schema.json](contract.schema.json) that fit the request and the answer. `details` names the shape of an error's details. `invalid` marks an answer, and `invalidRequest` a request, that is **wrong on purpose**. `old` marks a call from a screen of today, which does not name the contract. `free` marks a withdrawal, which needs neither version nor key |

## How to use them

1. Read a file and pick samples by `id`. They are plain JSON, so any tool or framework can use them.
2. Answer a call with the sample's `status` and `body`. Match on `method`, `path` and, for searches, on `body.q`, `body.provider`, `body.permission_revision` and `body.cursor`.
3. To try waiting, delay the answer: quick search about 0.2 seconds, wider search 0.6 seconds, and once 4 seconds.
4. **Copy what you need into your own test folder in Phase 2.** The app must not read files from this planning folder.

Sets that belong together:

| Story | Samples, in order |
|---|---|
| Reading on | `wider-page-1`, `wider-page-2`, `wider-page-later`, `wider-page-too-many`, and `page-list-changed` |
| Allowing, searching, withdrawing | `state-free`, `neither-allowed`, `permission-allow`, `wider-page-1`, `permission-withdraw`, `withdrawn-while-paging` |
| From one service to the other | `fallback-offered`, `fallback-offered-not-allowed`, `fallback-found` |
| Food logging is switched off | `permissions-read-feature-off`, `permission-withdraw-feature-off`, `today-feature-off`, `day-feature-off`, `day-editor-feature-off` |
| The same meal on an old and a new screen | `day-with-credit`, `day-old-screen`, `today-with-credit`, `today-old-screen`, `old-screen-edits` |
| Withdrawing, step by step | `permission-withdraw`, `permissions-read-stopping`, `permission-withdraw-old-version`, `permission-withdraw-allowed-again`, `permissions-moved-and-back` |
| Whose name is it? | `meal-restaurant`, `meal-title-changed`, `meal-title-said-typed`, `meal-title-not-said`, `meal-own-title`, `meal-own-food-name`, `meal-food-cleared` |
| Saving the same thing again | `meal-restaurant`, `meal-repeat`, `meal-repeat-after-edit`, `meal-did-it-save` |
| The end of a licence | `meal-restaurant-read`, `state-licence-ended`, `meal-licence-ended-kept`, `meal-licence-ended-removed` |
| A restaurant meal, start to end | `chain-live`, `detail-restaurant`, `meal-restaurant`, `meal-restaurant-read`, `home-used`, `saved-not-allowed` |
| Building, reading and changing a bowl | `builder`, `meal-built`, `meal-read`, `meal-edit`, `meal-edit-conflict`, `meal-delete` |

## Samples you should not miss

| Sample | Why |
|---|---|
| `quick-nothing`, `wider-not-listed` | Both are empty. Only the second may say "USDA does not list this food" |
| `wider-off`, `state-free-no-wider` | What real people get until the services are cleared |
| `state-free` | Both services work, neither is allowed. The most important difference in `food-2` |
| `unknown-service`, `credit-missing`, `credit-changed` | Rows that must not be shown |
| `day-credit-missing` | The same in the diary: the meal stays, with the neutral name |
| `meal-repeat-after-edit` | A repeated save can come back with revision 3 |
| `meal-title-not-said` | A meal with a food always needs `title_foods`. Without it nothing is saved |
| `wider-near-only` | Near matches that must not look like hits |
| `longest-names` | 120 letters for the name and for the brand, then a row with almost nothing |
| `detail-sizes` | Seven records of one product. Three have another ingredient label |
| `saved-read` | A saved meal with every kind of item, also a deleted own food |
| `meal-food-not-at-hand` | The meal is saved, although the food is gone |
| `state-off` | Today's screens, unchanged |
| `chain-live`, `chain-sizes` | Menu items with FatSecret's credit. Sizes are separate rows |
| `chain-other-country` | What a person in Canada or India gets for the same search |
| `favorite-not-allowed` | A food that can be logged, but not kept as a favorite |

## If something is missing

Ask Claude Code for another sample. Please do not add a field on your side: the server would refuse it.
