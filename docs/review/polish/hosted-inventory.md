# Historical hosted inventory

Inventory read from Vercel on 1 December 2026. The [retirement inventory](../../ops/staging-retirement.md) supersedes historical staging and rollback references. Vercel’s listing for the project was complete, with no next page. Environment inspection used undecrypted metadata.

| Project | ID | Active role and dependencies |
|---|---|---|
| bloat | `prj_VU5KCPfstYnPIRIiKnlXC01WHich` | S1 and main aliases. The Preview workflow’s publishing branch is `claude/bloat-software-build-uxzoru`. S1 uses Supabase `bloat-test` (`qntazirusbuwfmnmihzu`). Keep. |
| bloat-staging | `prj_l8ukOu3jwlLGIp2NJa2F2t7BQPjX` | Protected onboarding/QA. The protected Preview target is `codex/founder-review`. It uses Supabase `bloat-staging` (`idcaxpbyitjccsqxyzyq`). Keep the verified previous staging deployment `dpl_6eqN4gk3YSUCXLyQyYkipQ15KxZk` for rollback. |
| bloat-zlrr | `prj_16uuXpewOO4DsIST7uE2mmamWhVC` | Historical duplicate candidate. The current Preview workflow targets the two projects above. No project-level environment bindings were listed for this project. Vercel still assigns one project domain and five aliases. Two production-target deployments are marked as rollback candidates. Keep pending ownership and usage confirmation. |

The documented S1 rollback is `dpl_DPTXKL4xgwnwvP7aJ9ZZ7pSwG1xr`. The previous first staging deployment `dpl_9ZS3FjYHGuDVneDQqvGR4aLFzucF` remains behind Vercel Authentication. Both staging operations and rollback are separate from S1.

The complete pre-polish listing contained 62 deployments under `bloat` (60 ready, two canceled), two ready deployments under `bloat-staging`, and 43 under `bloat-zlrr` (30 ready, 13 canceled). The repository has one release workflow, [Preview](../../../.github/workflows/preview.yml), with separate jobs and dispatch conditions for S1 and protected staging.

The polish pass added one ready Preview to `bloat-staging`, `dpl_7Cmy7E9oWmQ48TiyLLEp5axV3GaD`, at commit `81dffcbe4f5959496940546ab050c326849bf9c2`. The previous protected deployment remains available for rollback. All S1 and main alias targets below were checked again after the successful hosted smoke.

## Alias lookup

| Alias | Deployment |
|---|---|
| bloat-zlrr.vercel.app | `dpl_F8sz7CXL6pfuXq9Y7JEz4aM9KdRD` |
| bloat-zlrr-typeshi2.vercel.app | `dpl_F8sz7CXL6pfuXq9Y7JEz4aM9KdRD` |
| bloat-zlrr-git-main-typeshi2.vercel.app | `dpl_F8sz7CXL6pfuXq9Y7JEz4aM9KdRD` |
| bloat-zlrr-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app | `dpl_88qbsybM7b8vTccgchjpzthKdfBC` |
| bloat-zlrr-git-claude-unzip-push-main-04req7-typeshi2.vercel.app | `dpl_JD57g4cfvPDpdi9QJs1p6jQsVFoc` |
| bloat-preview.vercel.app | `dpl_Bhmo2mbT7QU9pWQ2sLyZF5ZRW16W` |
| bloat-olive.vercel.app | `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` |
| bloat-typeshi2.vercel.app | `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` |
| bloat-git-main-typeshi2.vercel.app | `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` |

## bloat-zlrr deployment inventory

| Deployment | State | Target | Rollback candidate |
|---|---|---|---|
| `dpl_3gMzKvc7utqryeYFf5QCewJ2mNdH` | CANCELED | Preview | No |
| `dpl_ATeqYkRTffdZTPgLk8MbobfxshS7` | CANCELED | Preview | No |
| `dpl_9drx6T1gzpFbM8mp2TURDdYA641U` | CANCELED | Preview | No |
| `dpl_98mVhJbCEYvTHbPUdLyhozkcLARe` | CANCELED | Preview | No |
| `dpl_GYorQfEuqBdwEBzymxdTWsEE3Duy` | CANCELED | Preview | No |
| `dpl_9BwrRMm2GKqG9hTqVBxXFU6Cs131` | CANCELED | Preview | No |
| `dpl_5hVWyVwgqWhJ45BhTFsiqDcr6fnc` | CANCELED | Preview | No |
| `dpl_7B7Y5PhkTtZc5NwzN99b8dkPfV13` | CANCELED | Preview | No |
| `dpl_4jAkdoDSCmxS4zaYzo9dCL57RTWb` | CANCELED | Preview | No |
| `dpl_8AEAZEd22Xj2e9wcCBNwZLnPJfa4` | CANCELED | Preview | No |
| `dpl_EAnLNim9HxB5buiRqTFV7axzJKbp` | CANCELED | Preview | No |
| `dpl_4MnCtZMATcyc8GhiTmrn8mezNHDz` | CANCELED | Preview | No |
| `dpl_DVXngxVGt8ZD9TLQEr1FYg8AGrUS` | CANCELED | Preview | No |
| `dpl_88qbsybM7b8vTccgchjpzthKdfBC` | READY | Preview | No |
| `dpl_HNBaxyfAegcfx2Crzyyx2ZA3f5Bz` | READY | Preview | No |
| `dpl_CJxpxqkYDMaLQMAy4LBdvNocwpNk` | READY | Preview | No |
| `dpl_9yzej9Bo7qvR5ngnHd4eC2pyqxxJ` | READY | Preview | No |
| `dpl_F5ghQrwnhpTGAoFD7yvb2BaDtUXo` | READY | Preview | No |
| `dpl_CdRvwarBchvUnSG6mFg4vzyrzife` | READY | Preview | No |
| `dpl_Ec9oxhVkzMCKosmkizeRLXNEHwY5` | READY | Preview | No |
| `dpl_7gfpyD4CCToCEa2tNzpvmPtMvo4c` | READY | Preview | No |
| `dpl_GnDw3X7k6C1P6N28HXer7Di4TqHT` | READY | Preview | No |
| `dpl_DoMigwcyxzUpNjV5EEAWiWFUNkbJ` | READY | Preview | No |
| `dpl_8L7v4HTCJAKeqCBirQmUqGfGNRKK` | READY | Preview | No |
| `dpl_8u5jP7H7oRscFRtZLMsUDaYfE3sg` | READY | Preview | No |
| `dpl_72BZMS2wfwmoDGYAH2RLfSACdd7E` | READY | Preview | No |
| `dpl_BBQWDc6wVfoFAJZ4rEYNBZ8Ev6Lh` | READY | Preview | No |
| `dpl_24S51mQAAipfMaxUGKuezT9a8Kw9` | READY | Preview | No |
| `dpl_81Ud9aDoD3evYaQLKX6V751U57vW` | READY | Preview | No |
| `dpl_7EySUfBJYyVRe9sfFTrt89ZPkoiK` | READY | Preview | No |
| `dpl_3PG8QL4v1sghcw461WF2rYzdUB8V` | READY | Preview | No |
| `dpl_8Lmjz4ZpYa1yLPF22AkWvyoQqJUN` | READY | Preview | No |
| `dpl_D1b9qdu9qEcsYfSsZAV2X6wpQugJ` | READY | Preview | No |
| `dpl_465F8F7FyaV4LRv934yqyTSoVcop` | READY | Preview | No |
| `dpl_3LCj9AZC1Xp8mMXzxsvvzVBsgnLZ` | READY | Preview | No |
| `dpl_8B7rsxb3kwxsiaFUn5YdktGxAiub` | READY | Preview | No |
| `dpl_3L1UG2Rjn2FkdQY91Lefi8EDBkYa` | READY | Preview | No |
| `dpl_7qGXxV577m7SQkBL399XVJRewbpw` | READY | Preview | No |
| `dpl_aMZttw6bt9kDSRLYLx1tqzizm4qm` | READY | Preview | No |
| `dpl_JD57g4cfvPDpdi9QJs1p6jQsVFoc` | READY | Preview | No |
| `dpl_F8sz7CXL6pfuXq9Y7JEz4aM9KdRD` | READY | production | Yes |
| `dpl_FgCJFCxx83ujeJwVqVvPFx4izDYE` | READY | Preview | No |
| `dpl_6DVBAuwgGkzL6StZJCVpAsj79ZPM` | READY | production | Yes |

**Confirmed deletion candidates** — none. The project is absent from the current Preview workflow, but that evidence alone cannot rule out use of its assigned domains or rollback dependencies. The previous deployment notes calling it unassigned are historical. No hosted resource was removed.
