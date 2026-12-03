# Diary workspace redesign

The live baseline was commit `515564d9727590b5fb49cc16d189b4645094673a`. The matched mobile views use a fictional Pro diary and a separate empty Pro diary at 390 × 844.

| Area | Baseline behavior | Design change |
| --- | --- | --- |
| Today | The opening reveal, progress strip and optional cards competed with the current reading. | The static reading and time come first. One primary bloating action and a chronological timeline stay visible. Optional charts and suggestions live in Day details. |
| History | The chart was the default for Pro and changing date took users to a separate record page. | The date selector and selected day's entries share one view. Charts and Calendar have their own tabs. Entries offer View, Edit where supported, and a separate Actions menu for deletion. |
| Patterns | A swipe deck exposed one comparison at a time and repeated some charts under evidence. | The observations and group counts sit together. Each comparison uses one scale, with a data table, coverage and limits one action away. |
| Logging | Longer prompts repeated visible controls and a failed server write exposed inconsistent wording. | Shorter prompts sit beside the fields. A failed save in the main logging, editing, setup, or preferred-name flows retains the draft and offers Retry. |
| Periods, setup and profile | Several fields repeated a heading or described the next visible control. | Field labels and relevant uncertainty, consent and privacy copy carry the explanation. |

- Apple Health's Trends guide uses an observation with a separate detail view. Patterns uses that structure with Bloat Buddy's existing calculations. [Apple Health Trends](https://support.apple.com/en-gb/guide/iphone/iphe3d379c32/27/ios/27)
- Material 3 groups linked views in navigation, gives a prominent action a clear label, and keeps field-level context adjacent to the input. These informed the Diary and Chart views, Today’s primary action, and the date and time fields. [Navigation](https://m3.material.io/components/navigation-bar/guidelines) · [Buttons](https://m3.material.io/components/buttons/guidelines) · [Text fields](https://m3.material.io/components/text-fields/guidelines)
- Day One keeps browsing dates separate from editing an entry. Bearable gives timelines and trends distinct views. Those informed History's date selector, list and optional charts. [Day One calendar](https://dayoneapp.com/guides/tips-and-tutorials/calendar-view-in-day-one/) · [Bearable data views](https://bearable.app/support/tips/visualise-your-health-data-in-many-forms/)
- Figma's public kit directory was available. Direct Community files could not be inspected in this environment. The implementation uses the repository's React components and original CSS. [Figma UI kit directory](https://help.figma.com/hc/en-us/articles/24037724065943-Start-designing-with-UI-kits)

The browser inventory covered 42 signed-out routes and 49 signed-in routes or sheet states with fictional data. The staff-only route returned 404 for these accounts. The redesigned screens preserve the AI and photo gates. Account, chart and storage changes use the existing API authorizations.
