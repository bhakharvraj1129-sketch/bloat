// What the review panel shows beside each prototype screen. References are the ones documented in
// docs/review/2026-11-29-references/README.md; their images live on the private review page, not in the repo.
export type Ref = { src: string; label: string; source: string; video?: boolean };
export type About = { title: string; current: string; currentLabel: string; refs: Ref[]; adapted: string[]; changed: string[] };

export const ABOUT: Record<"today" | "patterns" | "history" | "meal", About> = {
  today: {
    title: "Today",
    current: "ref/bb-today.jpg", currentLabel: "Current Today (candidate, phone)",
    refs: [
      { src: "ref/oura-home.jpg", label: "Oura: Today leads with one figure and a sentence", source: "Oura, App Store listing (ref 1)" },
      { src: "ref/ah-summary.jpg", label: "Apple Health: one card anatomy, label, time, big number, small unit", source: "Apple Health, App Store listing (ref 2)" },
      { src: "ref/m-bevel-cal.jpg", label: "Bevel: week strip with a mark per day, then today's entries", source: "Bevel via Mobbin (ref 3)" },
      { src: "ref/ah-cycle.jpg", label: "Apple Health: the day's log list with an add control on each row", source: "Apple Health, App Store listing (ref 6)" },
    ],
    adapted: [
      "Summary first (Oura): the highest strength logged so far is the first thing on the screen, as one large number with its unit; when nothing is logged the question and the two answers take that place.",
      "A mark for every day (Bevel): the last 7 days show each day's Bloat Score in the score colours, dashed while not yet confirmed and ? with no score. Tapping a day opens it in History.",
      "Entries and adding together (Apple Cycle Tracking): Today so far holds today's entries and, at its foot, the Meal, Activity and Bowel movement buttons.",
      "One card anatomy (Apple Health): the five pattern links become one list of rows, each with a one-line summary worked out from the records.",
    ],
    changed: [
      "Before: a bordered \"How are you feeling?\" card with the number in a grey box. Now: the number leads the card; the caption about tomorrow's review is kept word for word.",
      "Before: filled teal circles that only showed which dates were logged. Now: each day's own score mark, with a one-line key.",
      "Before: a separate \"Add to today\" tile block. Now: the add buttons sit with the entries they create.",
      "Before: a cloud of outlined pills. Now: one list with summaries (\"3 worth watching\", \"27 days logged since Oct 21\").",
      "On a computer, today's entries move to a panel on the right, so the summary and the week stay in view.",
    ],
  },
  patterns: {
    title: "Patterns: Possible triggers",
    current: "ref/bb-patterns.jpg", currentLabel: "Current Possible triggers (candidate, phone)",
    refs: [
      { src: "ref/oura-vitals.jpg", label: "Oura Vitals: a value per card first, the detail one tap away", source: "Oura, App Store listing (ref 1)" },
      { src: "ref/m-applehealth-bar.jpg", label: "Apple Health: the summary in words above the detail", source: "Apple Health via Mobbin (ref 4)" },
      { src: "ref/ah-ipad-summary.jpg", label: "Apple Health on iPad: list and detail side by side", source: "Apple Health, App Store listing (ref 9)" },
      { src: "ref/carousel-pagination-arrows.mp4", label: "Motion: arrows and a position marker for a carousel", source: "motion.dev, react-carousel-pagination-arrows (ref 12)", video: true },
    ],
    adapted: [
      "Summary first: two counts (worth watching, not enough data yet) come before any balloon.",
      "One card at a time on a phone, with arrows, a position marker and swipe; the arrow keys work too (Motion carousel example, without autoplay or free scrolling).",
      "The list under the card is linked to it: tapping a row shows that item's balloons.",
      "On a computer: the list on the left and the chosen item's balloons on the right (Apple Health on iPad).",
    ],
    changed: [
      "Balloons are unchanged: area on the fixed 0 to 10 scale, exact averages and day counts, the difference, the halves result, the comparison line and the experiment link.",
      "Before: Patterns' other screens were links at the bottom. Now: Possible triggers, Your journey and Weekly report are tabs at the top (only Possible triggers is built here).",
      "Before: the card's frame had an outline and capital labels around it. Now: a plain white card, sentence-case labels and the summary counts.",
      "The waiting state (Two weeks in, New account) keeps the app's balloon that fills with confirmed days and its wording.",
      "Hide charts (in the review bar) shows the same numbers as text, as the app does.",
    ],
  },
  history: {
    title: "History with a chosen day",
    current: "ref/bb-history.jpg", currentLabel: "Current History (candidate, phone)",
    refs: [
      { src: "ref/m-applehealth-bar.jpg", label: "Apple Health: period control and the dates above the chart", source: "Apple Health via Mobbin (ref 4)" },
      { src: "ref/ah-heart.jpg", label: "Apple Health: values labelled on the chart, a sentence above", source: "Apple Health, App Store listing (ref 4)" },
      { src: "ref/ah-sleep.jpg", label: "Apple Health: a detail that explains the number with rows", source: "Apple Health, App Store listing (ref 2)" },
      { src: "ref/r-calendar-1.jpg", label: "Sunsama: the month, and the chosen day beside it", source: "Sunsama via Refero (ref 9)" },
    ],
    adapted: [
      "The period control sits in the chart card's header as one quiet track with a sliding pill (Apple Health), instead of three outlined buttons with ticks.",
      "The chosen day is labelled on the chart itself with its score, so nothing depends on hovering.",
      "The chosen day's card explains the day: its score, status and \"your usual\" marker, then its entries (Apple's sleep detail).",
      "On a computer the chosen day sits in a panel beside the chart and the list (Sunsama).",
    ],
    changed: [
      "The NHS doctor line stays at the top with its wording and source label, as the rules require; only the frame is quieter.",
      "Before: Chart and Calendar were two outlined buttons with a tick. Now: one switch.",
      "Gridlines only at 0, 5 and 10; the fixed 0 to 10 scale, score colours, hollow late reviews, dashed unconfirmed days and ? for no score are kept, with a table twin.",
      "No new figures: the chart shows only daily scores and the 7-day average the app already works out.",
      "Your days: each row shows its score mark, status words and counts; tapping a row chooses that day.",
    ],
  },
  meal: {
    title: "Add meal",
    current: "cur/add-meal.jpg", currentLabel: "Current Add meal (candidate, phone)",
    refs: [
      { src: "ref/m-uh-food-02.jpg", label: "Ultrahuman: date and time as chips at the top of the sheet", source: "Ultrahuman via Mobbin (ref 5)" },
      { src: "ref/m-uh-food-09.jpg", label: "Ultrahuman: the saved meal shows in the day's timeline", source: "Ultrahuman via Mobbin (ref 5)" },
      { src: "ref/m-stoic-mood-03.jpg", label: "stoic.: calm answer chips, the choice clearly marked", source: "stoic. via Mobbin (ref 7)" },
      { src: "ref/sheet-modal.mp4", label: "Motion: a sheet with a handle that closes with a swipe", source: "motion.dev, react-sheet-modal (ref 12)", video: true },
    ],
    adapted: [
      "When comes first: \"Now, 2:35 pm\" is chosen already, \"Choose time\" opens the day and time as chips (Ultrahuman).",
      "Recent dishes as chips under the text box: one tap fills it.",
      "Answers as chips; the chosen one is tinted teal with a tick (stoic.'s clarity, Bloat Buddy's colour). Tapping it again clears it: unanswered stays unanswered.",
      "Save is pinned at the bottom of the sheet, within thumb reach. After saving, the meal appears in Today so far with a brief highlight.",
    ],
    changed: [
      "Every question and option is read from the app's question file (ML-01, ML-02, ML-04, ML-05, ML-06), unchanged, including the optional amount and its units.",
      "Order: When moves to the top (today it comes after What did you have? and Take a photo).",
      "Shown with the AI check off, as in the invited beta: no photo or ingredient step, so one Save button. The current screenshot is the build with the labelled mock AI, which adds Take a photo.",
      "The save states use the app's own words: \"Saving…\", \"Meal saved.\", \"Connection lost. We can't tell yet whether this was saved.\", \"Check save status\", \"Nothing was saved. Try again.\"",
      "Pressing Save only shrinks the button and shows \"Saving…\". \"Meal saved.\" appears only when the pretend server answers.",
      "PROPOSED: a swipe down with unsaved input springs back and asks \"Close without saving?\". Today the app blocks that swipe without saying why.",
      "While a save is on its way the sheet cannot be closed, so nothing is lost mid-save.",
    ],
  },
};
