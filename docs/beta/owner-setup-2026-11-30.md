# What only you can do (30 Nov 2026)

The approved design (D43) is in the private-beta candidate on `codex/ribbon-corrections`.
The [draft pull request](https://github.com/bhakharvraj1129-sketch/bloat/pull/1) runs the release checks without publishing.

## Needed before testers see the new design

- [x] **Approve publishing the new build.** [Preview run 34](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46630070981) published
      `f332331` to [the testing preview](https://bloat-preview.vercel.app).

## Needed only for the features named

- [ ] **D44: approve the preferred-name column in `bloat-test`.** This enables name editing in You and a personalized
      Today greeting. The preview can ship with "Hey there" as the greeting while this decision is open.
- [ ] **D45: an email sender** (invitations, email verification, password reset). Choose a sending service and
      a from-address you control; then add its SMTP details in Supabase (Authentication, Emails). Until then the
      reset and invitation pages stay switched off and you keep creating accounts by hand.
- [ ] **D46: an AI key and a monthly spending limit** (typed check and photo check). Without them the beta keeps
      "By hand" food groups, which already work and feed Possible triggers.
- [ ] **D29: leaked-password protection** in Supabase Auth, if your plan offers it.
- [ ] **D27: where testers' data lives.** `bloat-test` is on the free plan: no automatic backups, and it pauses
      after about a week of low activity.

## Content, when you are ready

- [ ] **D4:** approve or reject the seven proposed card wording corrections.
- [ ] **D6 / D7:** a source for the two unsourced cards; someone to open each card's source link once.
- [ ] **D16:** sources and approved wording for the Learn articles (outlines only until then).
- [ ] **D3:** the AI failure alert threshold (only matters once real AI is on).

## Business, later

- [ ] **D11 / D12:** company name, a monitored support address, and a template service for Terms and Privacy.
- [ ] **D19:** business entity and payment provider (payments stay off until then).
