# How we work on Poker Pound

## Branches and links
- `main` is live. Vercel deploys it to https://poker-pound-13.vercel.app.
- Every other branch (and pull request) gets its own **preview URL** from Vercel. Open it on your phone to try a change before it goes live.
- Beta channel: the `beta` branch has a stable preview URL for testers. Merge into `main` when it is good.
- Rollback: Vercel dashboard > Deployments > the previous one > Promote to Production.

## One change, start to finish
1. `git switch -c feature-name`
2. Edit sources (never edit `pkg/` by hand; it is build output, committed so Vercel can serve it).
3. `./ship.sh <next build number>` bumps the version, rebuilds, checks size budget and version stamp, runs the fast tests, commits.
4. `git push` and open the preview link on your phone.
5. Merge the pull request into `main` to go live.

## Agents / parallel work
- One branch per agent (`git worktree add ../agents/<name> -b agent/<name>`), each owning distinct files. Git merges; no patch files, no `.rej`.
- New build scripts (`pctNNN.py`) must be added to `build.sh`, and numbers come from the next free number on `main`.

## Tests
- Fast gate (`tests/run_fast.sh`, every push, plus a real-hand smoke in Chromium and WebKit/Safari engine). Screenshots are uploaded as a CI artifact: LOOK at them.
- Full suite (`tests/run_full.sh`) nightly and on demand. Known flaky checks: `tests/FLAKY.md`.

## Rules that do not change
- Never touch the kfamhub Supabase project. Chips and XP only, no money wording. Mobile first. Keep the code light.
