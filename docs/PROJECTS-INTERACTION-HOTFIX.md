# Projects interaction investigation — owner acceptance follow-up

Date: 2026-12-07. **Root cause confirmed: revision mismatch.** Owner visual acceptance remains pending.

## What the owner actually tested

The owner confirmed: “I pulled after commit `06562969e00ff7517db392cd7f442062cd0fd98f` and hit `npm run dev`.”

| Revision                                   | Branch at investigation                            | Implementation                                                                                |
| ------------------------------------------ | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `06562969e00ff7517db392cd7f442062cd0fd98f` | remote `main`                                      | Phase 01 pinning and environment; rows are direct project links; no rendered accordion panels |
| `124c0aff4744d4d436f52189051f58e5390f0052` | current `work`, previously pushed to `origin/work` | Phase 02 accordion/carousel plus Phase 03 refinement                                          |

`git ls-remote --heads origin` confirmed these two branch heads. Pulling `main` does not incorporate another branch's commit. The earlier push succeeded on `work`; it did not merge or deploy. The owner-facing handoff should have made the branch/revision to review explicit.

## Reproduction before changes

Both revisions were built with the production static build and served under `/portfolio/`. The old revision was exported from an isolated Git archive without switching or modifying the working checkout. Both previews used the installed Chromium with ordinary mouse-wheel and click input. No app state, screenshots, test media or initialization flags were injected.

- **Old revision, port 3002:** all four scroll segments pin and update their active-project attribute, but there are **zero rendered accordion panels**. Clicking Orbit Store changes the URL from `/portfolio/` to `/portfolio/projects/orbit-store/`. This reproduces both reported failures in production mode.
- **Current revision, initially port 3001:** all four projects visibly expand in order with one expanded button; a row click retains the Home URL. Description, metadata, honest empty state and CTA are visible despite all four image arrays being empty.

[Old reproduction JSON](../output/playwright/projects-hotfix/before/reproduction.json) and [current reproduction JSON](../output/playwright/projects-hotfix/current/reproduction.json) record the actual URLs and DOM observations alongside the screenshots and recordings.

The shared Cloud browser could not initialize, so the real browser checks used Playwright with the Cloud computer's installed Chromium. Access to the public GitHub Pages hostname was blocked by the Cloud network; no claim is made about a live hosted deployment. The owner clarified that the failed review was local development at `0656296`, which is the revision reproduced here.

## Root cause of each behavior

1. In `0656296`, `projectsScene.ts` already publishes the active slug. `ProjectList.tsx` is still a server-rendered list with no subscription, no accordion rendering conditions and no panel markup. Correct scroll-segment activation therefore cannot expand anything. Missing media is unrelated.
2. In that same revision, the entire row is a Next `Link` targeting the detail page. Direct navigation is its intended Phase 01 behavior. It has no accordion row handler to intercept or replace that navigation.

In `124c0af`, the client component subscribes to the existing store, renders the panels and uses full-width semantic buttons for the rows. The same controller owns pinned row selection; fallback layouts toggle the same active state manually. Only the expanded panel's explicit “View Project” link targets the detail page. The production builds and native-input checks confirmed those conditions.

**No application runtime patch was necessary or made.** The interaction fix already exists in `124c0af`. Rewriting the controller or adding click interception to the old design would duplicate the completed implementation and risk the working pin/environment behavior.

## Why prior tests did not establish the owner's result

- Phase 01's tests validated its scroll attributes and direct links. They did not promise a Phase 02 accordion in `0656296`.
- The later implementation tests ran against the `work` source and its local exports, not the owner's older checkout. Passing tests for one revision do not validate another.
- The default browser command starts a development server and allows server reuse. Earlier production checks used a manually supplied export URL. That process did not provide a simple fresh-export acceptance gate or an explicit source/branch handoff to the owner.
- Existing sequence tests used direct scroll-position changes. The new acceptance suite adds real wheel input, visible content checks, full-row hit-area clicks and unchanged-URL assertions. It does not substitute controller state attributes for visible expansion.

## Implemented verification fix

Added `npm run test:projects:export`:

- `playwright.projects-export.config.ts` builds the current checkout and starts an isolated static server; development-server reuse is disabled.
- `scripts/serve-projects-export.mjs` serves only the actual `out/` beneath `/portfolio/`. There is no fixture server and no SPA fallback hiding missing production routes.
- `tests/production/projects-acceptance.spec.ts` uses actual wheel input through all four projects, reversal, release, clicks on the number/whitespace/arrow portions of rows, and all four dedicated CTAs. It checks visible descriptions, metadata, empty states, CTAs, one active accordion and unchanged Home URLs.
- Three fallback cases cover mobile, short desktop and reduced motion, including manual collapse, Enter/Space/Tab behavior and overflow. Hero readiness/portrait and the green handoff/release are checked in the production sequence.
- Recording is opt-in. Screenshots and `urls.json` are produced without needing a video encoder; when available, the continuous viewport recording includes the whole scroll/click/CTA sequence.
- `package.json` exposes the command and includes the new config/server in formatting checks. No dependencies, controller changes, media or deployment changes were added.

## Verification results

- Both original behaviors reproduced on `0656296` before changing repository files.
- New acceptance suite against the old export: **expected failure**, missing Orbit Store row button. This demonstrates that it rejects the old pin-only artifact. [Negative-control log](../output/playwright/projects-hotfix/negative-control.log).
- Fresh current export acceptance: **4 passed** in 1.2 minutes. The command built a fresh production export, served it on isolated port 3300, and tested desktop, mobile, short desktop and reduced motion. [Passed-run log](../output/playwright/projects-hotfix/acceptance.log).
- TypeScript, lint, formatting and `git diff --check`: passed.
- Production static builds of both revisions: passed. Their differing interaction behavior is therefore not a failed build or missing dependency.

An initial comparison attempt used a shared Playwright output directory and interfered with trace cleanup. The negative control was rerun in a separate directory; the final acceptance run was performed sequentially. Those infrastructure errors are not application failures and are not counted as passes.

## Visual evidence

| Evidence                          | Path                                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| Old pin-only section              | [Screenshot](../output/playwright/projects-hotfix/before/scroll-tisheh-manager.png)           |
| Old row click navigates           | [Screenshot](../output/playwright/projects-hotfix/before/after-row-click.png)                 |
| Old full reproduction             | [Recording](../output/playwright/projects-hotfix/before/reproduction.webm)                    |
| Current scroll/click recording    | [Recording](../output/playwright/projects-hotfix/acceptance/continuous-scroll-and-click.webm) |
| Recording contact sheet           | [Frames](../output/playwright/projects-hotfix/acceptance/contact-sheet.png)                   |
| Actual URL at every captured step | [URL log](../output/playwright/projects-hotfix/acceptance/urls.json)                          |
| Orbit Store expanded              | [Screenshot](../output/playwright/projects-hotfix/acceptance/forward-orbit-store.png)         |
| Tisheh Manager expanded           | [Screenshot](../output/playwright/projects-hotfix/acceptance/forward-tisheh-manager.png)      |
| Janatahrir expanded               | [Screenshot](../output/playwright/projects-hotfix/acceptance/forward-janatahrir.png)          |
| Codex CoS Team expanded           | [Screenshot](../output/playwright/projects-hotfix/acceptance/forward-codex-cos-team.png)      |

The acceptance directory also contains reverse-scroll, each direct row selection, each CTA destination and fallback captures. The recordings are browser-viewport captures; the companion JSON records the URL, which is outside the viewport recording's address-bar area.

## Review the completed implementation

The owner subsequently authorized consolidation of all work into `main` on 2026-12-07. Use `main` for review and ongoing development; references to `work` above describe the investigation history.

For the consolidated implementation:

```sh
git fetch origin
git switch main
git pull --ff-only origin main
git log -1 --oneline
npm run dev
```

The application commit to expect is `124c0af` or a later descendant containing it. `git merge-base --is-ancestor 124c0af HEAD` must exit successfully. The investigation itself did not merge or deploy. The owner later authorized integration into `main`, whose push triggers the existing Pages workflow. Owner visual acceptance remains a separate pending gate.

The consolidated work includes the acceptance tooling. Run:

```sh
PORTFOLIO_TEST_BROWSER_PATH=/usr/bin/chromium npm run test:projects:export
```

Use the normal Playwright-managed browser when the executable override is unnecessary. To record on this Cloud computer, also set `PORTFOLIO_ACCEPTANCE_RECORD=1` and `PLAYWRIGHT_BROWSERS_PATH=/tmp/phase03-playwright`; that cache location reuses the already installed system ffmpeg. This path is environment-specific, not a new project dependency. `PORTFOLIO_ACCEPTANCE_BASE_URL` targets a deliberately selected external production preview for negative-control or candidate-artifact checks; leaving it unset always performs a fresh build.

Technical interaction verification applies to the tested revision. Owner visual acceptance still requires review of that revision. All four projects still have zero screenshots; no fixture was inserted, no content acceptance is claimed. The investigation did not deploy; the later owner-authorized main integration triggers the existing Pages workflow.
