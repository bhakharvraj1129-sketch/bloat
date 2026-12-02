# Bloat Buddy staging retirement

Inventory checked on 2 December 2026. Hosted deletion requires owner confirmation. S1 stays on [bloat-preview.vercel.app](https://bloat-preview.vercel.app) and uses the existing Preview workflow and Supabase `bloat-test`.

## Deletion list

Remove child resources with their parent project. This list grants no authority over provider accounts, team credentials, or resources outside the two named project IDs.

| Tool | Staging-only item and ID | Evidence and deletion scope |
|---|---|---|
| Vercel | `bloat-staging` project `prj_l8ukOu3jwlLGIp2NJa2F2t7BQPjX`, team `typeshi2` | Separate project with Vercel Authentication on all deployments. Its three deployments were created by CLI. The S1 alias belongs to the `bloat` project. |
| Vercel | `bloat-staging-6ve55o40u-typeshi2.vercel.app` deployment `dpl_7Cmy7E9oWmQ48TiyLLEp5axV3GaD` | Final protected D43 review at commit `81dffcbe4f5959496940546ab050c326849bf9c2`. Preserve the code and results in Git. |
| Vercel | `bloat-staging-ro5277lza-typeshi2.vercel.app` deployment `dpl_6eqN4gk3YSUCXLyQyYkipQ15KxZk` | Prior protected build at `2971c158fd8ebb68c13a8f543d4d61257cf5c57d`. Its former rollback role was confined to staging. |
| Vercel | `bloat-staging-5450qcqit-typeshi2.vercel.app` deployment `dpl_9ZS3FjYHGuDVneDQqvGR4aLFzucF` | First protected deployment on the same staging project. Both staging aliases point here. |
| Vercel | Project domain and alias `bloat-staging.vercel.app`, alias ID `1cd5115efa176388adaab5bbb97f6d032f5728fc79cb118209b8646af28c8b6c7c93fbf84df6d2ac2a3376e6132e4d805000eed61b69810b0f4da958eb4d2a30` | Attached only to `bloat-staging`. |
| Vercel | Alias `bloat-staging-typeshi2.vercel.app`, ID `3a1e807723a0cec6bd07cde35c4eb7ab1405a4f48c3d6f1ed215d9c8b50bbd1fb8bb5c9a02b351d22ae27c6536ac78cffa882d561dd57798738094bc2af89848` | Attached only to `bloat-staging`. |
| Vercel | Preview variable `BLOAT_SERVER_SECRET` ID `8IoOBdiiUuRZYrt8` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ID `efbg36DYbVwWM0fJ` | Both are bound only to the staging project. The staging Vercel binding and matching database credential record retire with their projects. S1 has its own project bindings. |
| Supabase | `bloat-staging` project `idcaxpbyitjccsqxyzyq`, organization `bmuyokzfwdajpvbcwtsi`, region `us-east-1` | Isolated onboarding database. Read-only checks found zero users, identities, sessions, profiles, or stored files. The former fictional test accounts were already deleted. No branches or Edge Functions were listed. |
| Supabase | Private `meal-photos` bucket, application secret record `protected-vercel-preview`, publishable API key `default` ID `96c36ae7-ac01-4f3c-b93b-80be1ce87ac3`, and legacy publishable key ID `anon` | Each belongs to `idcaxpbyitjccsqxyzyq`. Project removal also removes the project's Auth, database, storage, and project-scoped credentials. |

Vercel listed no project webhooks, drains, connector or feature-flag connections, or account marketplace installations. No project-level automation bypass appeared in the connector response. Historical smoke runs recorded revocation of their temporary automation credentials. Deployment details hide share-link credentials, so there is no verified separate share credential to revoke by ID. Removing the three deployments removes their share-link targets.

## Keep and access limits

- Keep Vercel `bloat` (`prj_VU5KCPfstYnPIRIiKnlXC01WHich`), all its deployments and aliases, Supabase `bloat-test` (`qntazirusbuwfmnmihzu`), its accounts and data, and their project bindings. The verified S1 release is `dpl_CHgLwGWCiTo1qTcvNSrXY9Xv9do7` at `49d7c0ed73a52fd18361d979ffe4be93d2e18042`. Its immediate rollback is `dpl_Bhmo2mbT7QU9pWQ2sLyZF5ZRW16W`.
- Keep GitHub Preview (`426886280`, `.github/workflows/preview.yml`), the shared `VERCEL_TOKEN` it uses to publish S1, the repository, and its workflow history. GitHub listed zero deployment environments and no running staging workflow. The integration returned HTTP 403 for repository secrets, variables, and webhooks, so those inventories could not be independently enumerated.
- Keep `bloat-zlrr` (`prj_16uuXpewOO4DsIST7uE2mmamWhVC`) and shared organization or provider accounts. `bloat-zlrr` is a different historical project with assigned aliases and rollback deployments.
- No staging bindings for Resend, an AI provider, paid billing, or Sentry appeared in the Vercel environment inventory. Staging used AI off and mock billing, and earlier records show that Resend delivery was never verified. There is no connected Resend, AI vendor, payment merchant, or Sentry console to inspect. The Supabase connector does not expose Auth SMTP settings, privileged key metadata, or dashboard service-account inventory. Keep any standalone credential whose stage-only ownership cannot be established.

## Preserved evidence

The staged app at `81dffcbe4f5959496940546ab050c326849bf9c2`, the prior build at `2971c158fd8ebb68c13a8f543d4d61257cf5c57d`, and the former smoke harness at `4c95429485e90f2d8db18c8cf29342b2ef3d0d17` remain in Git history. The executable staging job and smoke script were removed from current branch tips. App code, migrations, local test coverage, screenshots, and historical results remain. [Final staging smoke](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46779894364) · [Prior staging smoke](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46700018905) · [S1 publication](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46800023194)
