# Can a push to this branch publish anything?

**No, on the evidence below.** Checked on 23 December 2026, before the first push. Everything was read only.

## Baseline

| Check | Result |
|---|---|
| Head of `claude/bloat-software-build-uxzoru` on GitHub | `6a06657be5e1ae3be35084a671b4e89b11853f19`, exactly as expected |
| Same commit elsewhere | `claude/bloat-redesign-silver` points at it too |
| `feature/food-logging-v1` already on GitHub | No |
| Unexpected changes or conflicts | None |

`main` is `244c80b` and has an older `CLAUDE.md`. The newer copy on the baseline is the one that applies here.

## Ways a push could publish, and what stops each

| Path | What stops it | Evidence |
|---|---|---|
| The Preview workflow on GitHub | It runs on a push only for `claude/bloat-software-build-uxzoru` | `.github/workflows/preview.yml`, `on.push.branches`; it is the only workflow GitHub lists |
| The Preview workflow started by hand on this branch | The build job also requires the publishing branch, so only checks would run | The `if:` on the `build` job |
| A pull request from this branch | Checks run; the build job excludes pull requests | Same `if:` |
| Vercel's own Git builds | `vercel.json` sets `git.deploymentEnabled` to `false`, and this branch carries that file unchanged | `vercel.json` |
| The second linked Vercel project, `bloat-zlrr` | The same `vercel.json` applies. Its last Git-triggered deployment was on 22 Nov 2026 (`af950f5`) and was cancelled, although many branches have been pushed since | Vercel deployment list |

Extra layer: commits here carry `[skip ci]`.

## What could not be read

- **GitHub webhooks.** The list is not available to this session (403), so an unknown outside service listening for
  pushes cannot be ruled out. `DEPLOYMENT.md` says no deploy hook exists for project `bloat`.
- **Vercel's Ignored Build Step.** This second safety layer was not in the project details returned. `DEPLOYMENT.md`
  records it as set, but not proven.

## If a pull request is opened later

GitHub Actions would run the full checks. Nothing would be built on Vercel or published.
