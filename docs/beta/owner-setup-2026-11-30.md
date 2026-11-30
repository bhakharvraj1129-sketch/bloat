# What only you can do (30 Nov 2026)

The approved design (D43) is being built into the app without any of these. Each item says what it unlocks and what
happens if you leave it. Nothing here is done by Claude until you say so.

## Needed before testers see the new design

- [ ] **Approve publishing the new build.** It goes through the existing Preview workflow on
      `claude/bloat-software-build-uxzoru`, with every check run first. The main addresses stay on `83fe4da`.
- [ ] **D44: add the preferred-name column to `bloat-test`.** One optional column, readable only by its owner.
      Without it, the hosted app greets everyone with "Hey there" and You can't save a name (the local copy works).

## Needed only for the features named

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
