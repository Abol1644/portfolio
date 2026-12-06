# Selected Projects — Phase 02

Status: **TECHNICALLY VERIFIED (interaction code); real media pending.**

Implementation date: 2026-12-06. Owner visual acceptance is pending. No Phase 03 work, publication, dedicated-page redesign, new dependencies, or subagents.

The Home accordion and reusable stacked carousel are implemented. All four production image arrays are intentionally empty: no actual project screenshots exist in the repository. The production panels explain the missing media; no Hero artwork or test image is presented as project evidence. Real-media composition and image-quality acceptance remain pending delivery of approved screenshots.

## Implementation and changed files

- `src/features/home/ProjectList.tsx` and `.module.css`: semantic row buttons, one accessible expanded region, existing descriptions, category metadata and dedicated-route CTAs; masked, staggered GSAP expansion; hidden panels are inert. Native layouts allow closing the active row. A no-script list preserves all destinations and descriptions.
- `src/features/projects/ProjectCarousel.tsx` and `.module.css`: reusable CSS perspective stack with GSAP transforms, controls, indicators, keyboard/Home/End, direction-aware pointer drag and touch swipe. No autoplay, clones, scroll prevention or extra animation libraries. Zero images show an honest empty state; one image has no redundant controls. Native lazy images include dimensions, alt text and async decoding. Instances remain mounted across accordion changes to retain each selection for the current Home visit.
- `src/data/projects.ts`: typed image contract and concise categories derived from the existing summaries. Order, descriptions and slugs are preserved. Future image URLs must include the production base path, with accurate intrinsic dimensions and alt text.
- `src/features/experience/projectsScene.ts`: extends the existing active-project subscription and scroll controller. `useSyncExternalStore` receives only discrete selection changes. Row clicks tween the existing scroll position to segment centers. New commands replace old tweens; wheel, touch, pointer, scroll keys, native external scroll changes, refresh and disposal cancel navigation. Focus returns to a closing panel's row before it becomes inert. The last project stays open through the original exit sequence.
- `src/features/experience/scrollScenes.ts` and `ScrollExperience.tsx`: update the owned ScrollTriggers and use the existing Lenis instance for immediate tween writes when its opt-in preview is enabled.
- `src/features/experience/scrollConfig.ts`: pin eligibility now requires at least 901 × 900 CSS pixels, fine pointer/hover, no touch capability, and no reduced-motion preference. The preserved row spacing plus expansion area needs more height than Phase 01's 760px minimum. Other viewports scroll naturally.
- `src/features/home/ProjectList.test.tsx`, `src/features/projects/ProjectCarousel.test.tsx`: accordion state/CTA/inert behavior and zero/one/two/many-image wrapping, indicator and keyboard coverage.
- `tests/e2e/project-showcase.spec.ts`, `project-carousel.spec.ts`: forward/reverse selection, geometry stability, direct and rapid clicks, interruptions, focus, Lenis integration, fallbacks, routes, drag/swipe, vertical scrolling, RTL, reduced motion and captures.
- Existing `tests/e2e/{header,home,light-transition,projects-scene,scroll}.spec.ts`: retain their assertions while adapting project navigation to row selection followed by the CTA, and final-project exit continuity.
- `tests/fixtures/serve.mjs` and `tests/fixtures/carousel/{index.html,main.tsx,style.css}`: isolated Vite harness using the already installed test toolchain. Abstract images are visibly labeled test fixtures. It does not create a Next route or enter the static export.
- `playwright.config.ts`: optional `PORTFOLIO_TEST_BROWSER_PATH` for an installed browser; isolated fixture server on port 3100. Existing defaults remain supported.
- `docs/ROADMAP.md`, this report, and `output/playwright/phase02/`: status and evidence.

## Geometry and lifecycle

The desktop section has a fixed viewport height and a reserved expansion area; the four equal scroll segments each span 0.85 viewport heights. Panel height animations never refresh ScrollTrigger or change the outer pin geometry. A scoped ResizeObserver measures content only, adjusting an open panel after actual size changes without observing its own animated height. Natural mobile panels use measured intrinsic height. Scoped GSAP contexts, observers, media listeners, command tweens and controller event listeners are disposed on changes or unmount.

## Verification

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run test` — 6 passed across 2 files.
- `npm run build` — passed; Home and four dedicated project pages exported statically.
- Focused showcase/scroll rerun after fixing a native-scroll interruption race — 13 passed.
- `PORTFOLIO_TEST_BROWSER_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` — all 59 passed (development, 2.6 minutes), including Hero regressions and carousel fixtures.
- `PORTFOLIO_TEST_BROWSER_PATH=/usr/bin/chromium PORTFOLIO_TEST_BASE_URL=http://localhost:3001/portfolio/ npx playwright test tests/e2e/project-showcase.spec.ts tests/e2e/projects-scene.spec.ts --workers=2` — all 12 passed against the production static export (38.2 seconds).
- `npm run format:check` and `git diff --check` — passed.
- Production route-click smoke — no JavaScript runtime errors or failed application/prefetch responses. Its strict console check exited 1 because the browser requested the existing missing `/favicon.ico` (HTTP 404), confirmed in the static server log. This unrelated favicon issue was not changed. The historically reported Windows project-prefetch 404s were not observed on this Linux export.
- Export served under `/portfolio/` on port 3001: Home and all four direct project URLs returned HTTP 200.

The first integration run exposed stale navigation assertions and fixture expectations about development URL prefixes, pixel rounding and accordion closing. Those tests were corrected to assert the intended behavior. A later test exposed a real native-scroll race; checking the current position before each programmatic write now preserves an intervening native jump. The keyboard regression test also waits for native motion to settle before reversing direction, keeping its original position assertions. Development keeps its existing root/rewrite behavior; production continues to use `/portfolio/`.

## Visual evidence

All captures are in `output/playwright/phase02/`. The collapsed, expanded and mobile project captures are from the production static export; the layered carousel captures are from the isolated fixture:

| Capture                                                                                 | Content                                                       |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [collapsed.png](../output/playwright/phase02/collapsed.png)                             | Fully collapsed rows immediately before the pin               |
| [orbit-store.png](../output/playwright/phase02/orbit-store.png)                         | First expanded project                                        |
| [tisheh-manager.png](../output/playwright/phase02/tisheh-manager.png)                   | Second expanded project                                       |
| [janatahrir.png](../output/playwright/phase02/janatahrir.png)                           | Third expanded project                                        |
| [codex-cos-team.png](../output/playwright/phase02/codex-cos-team.png)                   | Final expanded project                                        |
| [mobile.png](../output/playwright/phase02/mobile.png)                                   | Natural mobile accordion layout                               |
| [carousel-fixture-first.png](../output/playwright/phase02/carousel-fixture-first.png)   | Layered carousel at first test image                          |
| [carousel-fixture-last.png](../output/playwright/phase02/carousel-fixture-last.png)     | Layered carousel after rapid controls and keyboard navigation |
| [carousel-fixture-mobile.png](../output/playwright/phase02/carousel-fixture-mobile.png) | Touch/drag test state                                         |

Carousel fixture captures demonstrate component behavior, not real project imagery. Production project captures deliberately show empty-media messages.

## Preview and rerun

Development: `npm run dev -- --hostname 0.0.0.0`, then `/portfolio/` on port 3000 inside the Cloud computer. The scene is pinned at 1440 × 900; use a short/mobile viewport or reduced motion for manual natural scrolling. The existing `?smooth-scroll=1` and `?light-transition=1` previews remain available.

Cloud currently has SSH access and no configured HTTP preview port. This chat does not offer a preview-forwarding tool. For a hosted personal preview, add port 3000 under **Edit Environment → HTTP Previews → Apply to this chat**, then verify the provided preview URL. Cloud localhost is not a public preview link.

Run `PORTFOLIO_TEST_BROWSER_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2` on this Cloud computer. Without that override Playwright uses its normal managed browser. The isolated fixture server is started by Playwright and can also be run with `node tests/fixtures/serve.mjs`.

## Missing content and limits

- Orbit Store, Tisheh Manager, Janatahrir and Codex CoS Team each need approved real screenshots and image-specific alt text/dimensions. No media was fabricated or duplicated. All existing project descriptions and routes remain usable.
- The current app has no localization layer. Existing English copy is retained; carousel labels accept a copy object and layout/controls inherit direction. This does not claim Persian translation or locale-route completion.
- Browser checks use headless Chromium and emulated mobile/touch/reduced motion. Physical devices and other engines are not verified in this phase. The shared Cloud browser could not initialize (`the gaas-browser node_repl sandbox cannot be disabled`); the installed Chromium and project runner were used successfully instead.
- The existing missing favicon still generates a browser console 404; application and project-prefetch requests succeeded.
- Phase 03 still requires its separately scoped locale contract, Persian typography/translations and broader responsive work. None of those was implemented here.
- No owner visual acceptance is claimed. Real-media visual acceptance remains pending. The separate Phase 03 locale/responsive work and later portfolio content/release gates remain untouched.
