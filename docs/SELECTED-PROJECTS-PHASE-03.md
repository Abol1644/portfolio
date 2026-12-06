# Selected Projects — Phase 03 final integration and motion polish

Status: **TECHNICALLY VERIFIED — Selected Projects Phase 03.** Content completion and owner visual acceptance remain pending.

This is the bounded **Selected Projects Phase 03** task, separate from the portfolio-wide P03 localization phase in the master roadmap. No localization, broader mobile redesign, dedicated-page redesign, dependencies, architectural rewrite, subagents or deployment were introduced. Phase 01/02's controller, active-project store, pin geometry, segment boundaries, project order and honest production empty states are preserved.

## Observed defects and refinements

| Observation                                                                                                                                               | Refinement                                                                                                                                                                                         | Evidence / result                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before the green sequence begins, the small scroll cue uses muted gray over the ambient glow: approximately 4.32:1 in the sampled position.               | Its fallback foreground is white, retaining the existing environment-driven black/white synchronization.                                                                                           | The same cue/background samples at scroll 400 improve to about 7.19:1. Dense arrival/release sampling (182 text/background samples each before and after) has a lowest after ratio of about 4.64:1 at the palette crossover. This is sampled evidence, not a claim about every possible device/pixel. |
| During accordion turnover, old content lingers as a faded ghost while the new content waits 120 ms before entering.                                       | Reduce entry delay to 40 ms, height transition from 550 to 480 ms, use `power2.inOut` for layout, clear outgoing content over 180 ms, and reveal incoming content/mask promptly with `power2.out`. | At the targeted 250 ms check, outgoing content is below 5% opacity and incoming text is above 85%; outer pin measurements remain stable. The 150 ms captures show the changed transient state.                                                                                                        |
| At real project-panel dimensions, contained screenshots sit inside a much wider pale frame. Its shadow outlines the letterbox rather than the screenshot. | Center the image at its own constrained proportions; move the existing backing color and shadow from the full frame onto the image.                                                                | The image bounds preserve intrinsic aspect ratio. Perspective, depth, rotation, controls, reserved stage dimensions and GSAP transitions remain unchanged. Fixture captures demonstrate mechanics only.                                                                                               |
| The browser implicitly requests missing `/favicon.ico`.                                                                                                   | Add `src/app/icon.svg`, using the existing AB monogram and palette. Next's file convention declares the base-path-aware SVG icon automatically.                                                    | Home and project pages declare and load the SVG. The production `/portfolio/icon.svg` is exported and returns 200. No root-domain favicon alias is required.                                                                                                                                          |

Continuous forward/reverse recordings and sampled frames cover Hero departure, glow expansion, solid-green handoff, heading/row arrival, pinning, all four projects, direct selection, carousel turnover, release and restoration of the original environment. No demonstrated defect justified changing the environment handoff, scroll segments, pin duration or exit choreography, so those timings remain intact.

## Phase 03 changed files

- `src/features/home/Hero.module.css`: scroll-cue fallback contrast only.
- `src/features/home/ProjectList.tsx`: existing accordion animation timings/easing only.
- `src/features/projects/ProjectCarousel.module.css`: intrinsic image box and shadow placement only.
- `src/app/icon.svg`: isolated static favicon with automatic Next metadata.
- `tests/e2e/project-polish.spec.ts`: targeted turnover responsiveness/geometry, image proportions, contrast crossover, favicon loading, and Enter/Space/Tab focus coverage.
- `docs/PROJECT-MEDIA.md`: exact per-project file/URL paths, supported static formats, recommended dimensions, data examples and acceptance procedure.
- `docs/ROADMAP.md`, this report and `output/playwright/phase03/`: verified status and evidence.

Earlier Phase 02 working-tree changes and its original captures were preserved. The master roadmap's broader locale/responsive P03 remains outside this task.

## Before-and-after evidence

All captures use the same viewport and scripted positions/actions. Timing captures request the same elapsed delay; they are browser recordings rather than frame-locked perceptual experiments. The review videos include initial loading, whose timing varies between runs.

| Evidence                                            | Before                                                                   | After                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Scroll cue over the glow                            | [Frame](../output/playwright/phase03/before/glow.png)                    | [Frame](../output/playwright/phase03/after/glow.png)                    |
| Accordion at approximately 150 ms                   | [Frame](../output/playwright/phase03/before/accordion-150ms.png)         | [Frame](../output/playwright/phase03/after/accordion-150ms.png)         |
| Carousel at project-panel dimensions — test imagery | [Frame](../output/playwright/phase03/before/carousel-project-size.png)   | [Frame](../output/playwright/phase03/after/carousel-project-size.png)   |
| Carousel transition — test imagery                  | [Frame](../output/playwright/phase03/before/carousel-150ms.png)          | [Frame](../output/playwright/phase03/after/carousel-150ms.png)          |
| Full sequence recordings                            | [WebM](../output/playwright/phase03/before/continuous-sequence.webm)     | [WebM](../output/playwright/phase03/after/continuous-sequence.webm)     |
| Recording contact sheets                            | [Frames](../output/playwright/phase03/before/sequence-contact-sheet.png) | [Frames](../output/playwright/phase03/after/sequence-contact-sheet.png) |
| Contrast samples                                    | [JSON](../output/playwright/phase03/contrast-before.json)                | [JSON](../output/playwright/phase03/contrast-after.json)                |

The `before/` and `after/` directories also contain settled Hero, handoff, rows, segment-boundary, first/last project, release and exit captures. The recorded sequence was reviewed through sampled frames alongside transient screenshots. No fixture-based capture constitutes final project-media acceptance.

## Verification

- Targeted changed-behavior checks: 4 passed, followed by the added keyboard/focus check: 1 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`: passed.
- `npm run test`: 6 passed in 2 files.
- `npm run build`: passed; static Home, four existing project routes and `icon.svg` exported.
- The full existing regression suite plus the five new checks ran once after refinement: 64 tests in 11 files. The chat interruption removed the terminal session, but Playwright's completed result records `passed` with no failed tests. The saved [result](../output/playwright/phase03/regression-last-run.json) and [collection inventory](../output/playwright/phase03/regression-inventory.txt) preserve that evidence. The entire suite was not repeated after reconnecting.
- Production-specific favicon, contrast and route checks: **3 passed** in 10.0 seconds, using `PORTFOLIO_TEST_BROWSER_PATH=/usr/bin/chromium PORTFOLIO_TEST_BASE_URL=http://localhost:3001/portfolio/ npx playwright test tests/e2e/project-polish.spec.ts tests/e2e/project-showcase.spec.ts --grep "favicon|contrast|project links and direct loads" --workers=2`.
- Production Home, icon and all four direct project URLs: HTTP 200 beneath `/portfolio/`.

The shared Cloud browser could not initialize (`the gaas-browser node_repl sandbox cannot be disabled`). Review and verification used the Cloud computer's installed Chromium, Playwright, screenshots and recorded motion. Video capture reused the installed system ffmpeg; no packages were installed. Touch/mobile/reduced motion were emulated. Physical devices, other browser engines and owner perception are not certified by these checks.

## Reviewing the result

The production export is served inside the Cloud computer on port 3001 at `/portfolio/`. No deployment was performed. Cloud localhost is not an external preview URL; this environment currently has SSH and no configured HTTP preview. To review through an authenticated hosted preview, add port 3001 under **Edit Environment → HTTP Previews → Apply to this chat**, then use the provided URL with `/portfolio/`. Alternatively, run `npm run dev -- --hostname 0.0.0.0` and review `/portfolio/` on port 3000 inside the Cloud computer. Use 1440 × 900 or taller for the pinned sequence, and short/mobile or reduced-motion configurations for natural scrolling.

## Media readiness and acceptance

[Project media integration instructions](PROJECT-MEDIA.md) are the content handoff. Insert approved files under `public/images/projects/<existing-slug>/`, then configure each project's existing `images` array with `/portfolio/images/projects/<existing-slug>/<filename>`, truthful alt text and actual intrinsic dimensions. No component change is needed. Static WebP/AVIF, PNG and JPEG are recommended; use 1600 × 1000 or 1920 × 1080 screenshots where appropriate, and review portrait/wide media at actual display size.

All four production arrays remain empty. No test fixture or fabricated screenshot was added to production. Dedicated project pages and the broad localization scope remain unchanged.

Technical completion requires the checks above. Content completion still requires approved screenshots, accurate alt text, rights/confidentiality review and real-media captures for all four projects. Owner visual acceptance must separately cover the continuous forward/reverse sequence, manual selection responsiveness, carousel composition/readability with actual media, and mobile/reduced-motion/focus behavior. This report does not grant that acceptance or authorize deployment.
