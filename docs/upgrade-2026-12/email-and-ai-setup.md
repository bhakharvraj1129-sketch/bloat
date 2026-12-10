# Email sender (D45) and real AI (D46): setup steps

Written 10 Dec 2026 for the owner's decisions D45 and D46 in the brief of 10 Dec 2026.

**Both stay switched off.** Nothing in this document has been done on any real service. No email was sent, no Resend account or key was created, no Anthropic key was created or used, and no Supabase or Vercel setting was changed. No domain, sender address or support address was invented: where one is needed, this document says `<your sending domain>` and leaves it for you.

Never paste a key or password into a chat, and never put one in the repository. Keys go only into the service's own settings page (Supabase, Vercel) or your password manager.

## Part 1. Email through Resend (D45)

### What would be sent, and when

| Email | Template in the repository | Switch that turns it on | Today |
|---|---|---|---|
| Password reset link | `supabase/templates/recovery.html` (subject "Reset your Bloat Buddy password") | `BLOAT_PASSWORD_RESET=1` (Vercel, Preview) | Off |
| Invitation link | `supabase/templates/invite.html` (subject "You're invited to the Bloat Buddy beta") | You invite someone from Supabase | Not used |
| Sign-in code and sign-up confirmation | `supabase/templates/code.html` (shows the 6-digit code `{{ .Token }}`) | `BLOAT_SIGN_IN_METHOD=email_code` (Vercel, Preview) | Off: the preview uses password sign-in |
| Email change confirmation | Supabase default | Supabase asks both old and new addresses (`double_confirm_changes`) | Not used |

Each link goes to `/auth/confirm?token_hash=…&type=…`. The app checks it once with Supabase: a reset link opens "Choose a new password", an invitation opens "Set up your account", and a used or expired link opens its own page (`/sign-in/link-expired`). The forgot-password page gives the same answer for every address, so it never reveals whether an account exists. This is tested locally with a local mail catcher (`tests/e2e/password-reset.spec.ts`), not with real email.

Resend would receive each person's email address and the email itself (a one-time link or code). No health data is in any of these emails.

### What you need to decide first

1. **The sending domain** you own, and the sender address on it. None was assumed.
2. **The support address** (D11), shown in the emails' footer if you want one.
3. **How many emails an hour** you allow (below).

### Steps, in order (you do these; I can't and won't)

1. **Resend, domain.** Add `<your sending domain>` in Resend and copy the DNS records it shows (SPF and DKIM; a DMARC record is also advisable) into your domain's DNS settings. Wait until Resend shows the domain as verified.
2. **Resend, key.** Create an API key for sending only, limited to that domain if Resend offers it. Save it straight into your password manager.
3. **Supabase, SMTP** (`bloat-test` only): Authentication, Emails, SMTP Settings. Turn on custom SMTP and enter:
   - Host `smtp.resend.com`
   - Port `465` (encrypted from the start) or `587` (STARTTLS). Host and port must match as a pair; that mismatch is what broke email codes on 17 Nov 2026 (`DEPLOYMENT.md`). If 465 fails in the test below, try 587.
   - Username `resend`
   - Password: the Resend key, pasted into Supabase's own field only
   - Sender email: an address on the verified domain; sender name `Bloat Buddy`
4. **Supabase, rate limits:** Authentication, Rate Limits. Supabase starts custom SMTP at 30 emails an hour to protect a new setup. Choose the number you want. The other limits (sign-ins and code checks per 5 minutes from one internet address) can stay as they are.
5. **Supabase, templates:** Authentication, Emails, Templates. Paste:
   - "Reset password": `recovery.html`, with its subject.
   - "Invite user": `invite.html`, with its subject.
   - "Magic link" and "Confirm signup": `code.html`, only if you will switch on email codes.
6. **Supabase, addresses:** Authentication, URL Configuration. Site URL `https://bloat-preview.vercel.app`. Redirect URLs: add `https://bloat-preview.vercel.app/auth/confirm` and `https://bloat-preview.vercel.app/auth/callback`. Add only these exact addresses.
7. **Expiry and single use:** Authentication, Emails (or Providers, Email) shows the email link and code expiry in seconds. The local setting is 3600 (1 hour); check the hosted value and choose yours. Each link and code works once: the app sends a second use to the "link expired" page (tested locally). The minimum gap between two emails to the same address is also set there.
8. **Test real delivery, to your own mailbox only.** Do not use the participants' accounts or `bloat-tester@bloat.test`. Check:
   - the email arrives and is not in spam;
   - the message headers show SPF and DKIM passing;
   - the link opens "Choose a new password", and a second click opens "link expired";
   - a link older than the expiry opens "link expired".
9. **Only then** set `BLOAT_PASSWORD_RESET=1` for Preview in Vercel and ask me to publish through the Preview workflow (a separate yes). Email-code sign-in (`BLOAT_SIGN_IN_METHOD=email_code`) is a separate decision with its own checklist in `DEPLOYMENT.md` ("Before inviting anyone outside").

### Records to update when it is done

- `legal/data-flow-inventory.md`: the email row (Resend, region, data processing terms).
- `DEPLOYMENT.md`: the Supabase Auth row (custom SMTP on, the limit you chose, the expiry).
- `TEST_RESULTS.md`: the real-delivery test, with the date. Until then, no real-email result is claimed anywhere.

## Part 2. Real AI meal check (D46)

### Today

- The preview has `BLOAT_AI_PROVIDER=off`: the AI features are not offered, their routes answer 404, and spending is zero.
- Locally and in tests the app uses a mock. **Mock results are never presented as real-provider results.** The accuracy script refuses to report the mock as accuracy (`scripts/ai-eval.mts`).
- The accuracy benchmark (300 typed dishes and 100 photos) has **not been run**, and its reference set does not exist yet: 0 of 400 cases are sourced (`docs/eval/README.md`).

### Model and price

- Only `claude-haiku-5-5` is approved in the code (`APPROVED_MODELS` in `src/server/ai/types.ts`). Any other model is refused before a call is made.
- The app's cost tracking uses US$0.10 per million input tokens and US$0.50 per million output tokens, for prompts under 100,000 tokens. This matches Anthropic's published list price for Claude Haiku 5.5 as last checked in this session. Check the current price on Anthropic's pricing page before you approve a budget.

### Protections already built (configuration `ai_protection`, tested with the mock)

| Protection | Setting |
|---|---|
| Monthly spending limit inside the app | US$50 by default for the beta; you can change it. When reached, AI pauses for everyone and meals still save |
| Budget alerts | 50%, 80% and 100% of the monthly limit |
| Per person | 10 checks an hour, 40 a day |
| Input size | Dish text cut to 200 characters; photos resized to at most 1000 px on the longer side (800 px if still over 2 MB) and re-encoded without location or other metadata |
| Output size | A fixed maximum (4000 tokens); one retry |
| Same meal twice | Never sent again (save key) |
| Kill switch | Feature flag `ai_enabled`, checked on every request |
| Who can use it | Pro, plus the AI consent (CN-04), which can be withdrawn in You |
| Unusual cost | Alert at 3 times the expected cost per request |
| What the usage log keeps | Model, purpose, tokens, cost, time, retry, failure. Never the dish text, the photo or the answer (the answer is kept only with the person's own meal) |

### Steps, in order (you do these; nothing here is approved yet)

1. **Anthropic Console:** use or create the business's organisation, and a workspace just for Bloat Buddy testing.
2. **Provider-side limit:** set a monthly spend limit for that organisation and workspace in the Console's limits settings. This is the second safety net the configuration asks for. The exact menu names change: check them in the Console.
3. **Key:** create an API key in that workspace. Save it in your password manager only.
4. **Budget for the benchmark:** decide the amount. Before any paid call the script prints its own worst-case cost: run it without `--confirm-paid-calls` and it stops after printing the estimate. With its assumptions (2 attempts per case, 1,500 input and 4,000 output tokens each) and the price above, 400 cases come to about US$1.72. Photos can use more input tokens than assumed, so allow headroom. That figure is arithmetic, not a measured cost.
5. **Reference set:** 400 cases from published recipes and labels, each checked by a person and never written by the AI being tested (`docs/eval/README.md`). This is a separate piece of work; it is not done.
6. **Run the benchmark** on your own computer, with the key in your own terminal (`ANTHROPIC_API_KEY`, `BLOAT_AI_PROVIDER=anthropic`, `BLOAT_AI_MODEL=claude-haiku-5-5`), first without and then, once the budget is approved, with `--confirm-paid-calls`:
   ```bash
   pnpm test:ai-eval docs/eval/cases.json
   ```
   Only that run's output may be reported as real-provider accuracy.
7. **Switching it on for testers** is a later, separate decision (real AI on the preview, D46). It would mean adding `ANTHROPIC_API_KEY` (marked Sensitive), `BLOAT_AI_PROVIDER=anthropic` and `BLOAT_AI_MODEL=claude-haiku-5-5` for Preview only in Vercel, setting the in-app monthly limit, and publishing through the workflow. Not before the benchmark and your approval.

### Privacy note

If switched on, Anthropic would receive the dish text or the resized photo, and nothing that names the person. Whether sending photos to a US provider needs more than the AI consent is an open question for the privacy lawyer (`legal/legal-review-checklist.md`, IN-11 and section 7).
