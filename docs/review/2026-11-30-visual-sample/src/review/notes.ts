// The review panel: for each screen, its specific references (shown at the sample's size) and the notes.
export type RefImg = { src: string; label: string; source: string };
export type Note = { title: string; refs: RefImg[]; taken: string[]; different: string[] };

export const NOTES: Record<"today" | "patterns" | "meal", Note> = {
  today: {
    title: "Today",
    refs: [{ src: "ref/bevel-journal.jpg", label: "Bevel Journal", source: "Bevel, iOS, via Mobbin (public Explore page, Calendar)" }],
    taken: [
      "Composition: a white header band with a large title, a grey subtitle and small white pill buttons at the top right; a hairline-ruled row of weekday names; then each day with a mark under its date.",
      "Today sits in a raised white capsule in the week strip, as the reference's chosen day does.",
      "The content below sits on a cool grey ground, as separate white rows with soft shadows: a coloured glyph, a firm title, a grey value and a small square button with a hairline border.",
      "A section title with a grey description (\"Today's Entries\" there; \"Bloating today\" and its review caption here), then small group labels (\"Daytime\" there; \"Add to today\", \"Today so far\" here).",
      "A floating white pill navigation bar with a raised round add button in the middle; the current tab is ink, the others grey.",
      "Type: one sans-serif family with a heavier display cut for the title, semibold row titles and grey secondary text.",
    ],
    different: [
      "The marks under each date are Bloat Scores in the app's score colours with the number printed, dashed while not yet confirmed and empty when nothing was logged. The reference's ticks and crosses would turn \"not logged\" into a judgement.",
      "No yes/no switches: Bloat's rows add entries. A row's value is a count (\"2 today\"), never a verdict, and nothing unanswered becomes \"No\".",
      "Icons are drawn with Lucide in our own colours, not emoji (Bloat's text rules have no emoji).",
      "The day's summary (highest logged so far, with \"I feel bloated\") comes first, from Oura's order of importance, in one compact white tile instead of a large card.",
      "The pill at the top opens Patterns (the reference's opens its insights); the calendar button stands for History.",
    ],
  },
  patterns: {
    title: "Patterns: Possible triggers",
    refs: [
      { src: "ref/bevel-journal.jpg", label: "Bevel Journal (the visual system)", source: "Bevel, iOS, via Mobbin" },
      { src: "ref/applehealth-steps.jpg", label: "Apple Health: summary, then detail", source: "Apple Health, iOS, via Mobbin (public Explore page, Bar Chart UI)" },
    ],
    taken: [
      "The same white header band; the three Patterns screens as a segmented control with a raised white segment (Apple Health's period control).",
      "One main object per screen: the balloon card is the first thing under the header, not pushed down by summary cards.",
      "The detail sits on its own soft surface inside the card, with the summary number (the difference) under a hairline, as Apple Health puts its figures under the chart.",
      "The compared items as the same diary rows as Today, so the two screens read as one app; the chosen one is outlined in ink.",
    ],
    different: [
      "Balloons are the approved concept and keep their rules: area on the fixed 0 to 10 scale (the app's own width function), exact averages, day counts, the difference, the halves result, the comparison line, swipe, arrows and keys, and text with Hide charts.",
      "The balloons keep the app's score colours; a light highlight and a soft shadow give them depth, without changing their size or colour.",
      "Apple Health's bright single colour and its \"on track\" language are not used: Bloat makes no judgement.",
      "The summary count tiles of the rejected prototype are gone; the count sits in the group label (\"Worth watching · 3\").",
    ],
  },
  meal: {
    title: "Add meal",
    refs: [
      { src: "ref/uh-food-search.jpg", label: "Ultrahuman: date and time chips, the food field", source: "Ultrahuman, iOS, via Mobbin (flow: Logging food)" },
      { src: "ref/uh-food-chips.jpg", label: "Ultrahuman: chosen items", source: "Ultrahuman, iOS, via Mobbin (flow: Logging food)" },
      { src: "ref/stoic-chips.jpg", label: "stoic.: answer tiles, the choice filled in ink", source: "stoic., iOS, via Mobbin (flow: Logging a mood check-in)" },
    ],
    taken: [
      "Ultrahuman: when you had it as two grey pills at the top (day and time), then one large field for what you had.",
      "stoic.: answers as rounded tiles in two columns; the chosen tile is filled in ink with white text; a calm, light sheet.",
      "Recent dishes as small tiles under the field; the one you picked turns ink, like a chosen answer.",
      "Save is one ink button at the foot of the sheet, as stoic. and Withings place their main action.",
    ],
    different: [
      "Light, not Ultrahuman's black: the sheet belongs to the same system as Today.",
      "No calories, macros or food search: Bloat asks only its own questions, read from the app's question file, with the same options and the optional amount.",
      "One screen, not one question per screen: a meal takes a few seconds and every question after the first is optional.",
      "Save states use the app's words. Pressing Save only shrinks the button and shows \"Saving…\"; \"Meal saved.\" appears when the pretend server answers.",
      "With something typed, a swipe on the sheet's top, X, Escape or a tap outside asks \"Close without saving?\" (Vaul's swipe-to-close is off then). While saving it cannot close.",
    ],
  },
};
