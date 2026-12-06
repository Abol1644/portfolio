# Home — owner review

## Launch and compare

From the repository root, run `npm install` if dependencies are not installed, then `npm run dev`. Open the desktop URLs below. The query parameters are temporary and do not save preferences.

- [Baseline: native scroll and dark Home](http://localhost:3000/)
- [Smooth scrolling only](http://localhost:3000/?smooth-scroll=1)
- [Light transition with native scrolling](http://localhost:3000/?light-transition=1)
- [Combined smooth scrolling and light transition](http://localhost:3000/?smooth-scroll=1&light-transition=1)

The `/portfolio/` path is also available as a development alias; production remains under `/portfolio/` for GitHub Pages.

Reload without query parameters to return to the baseline. Reduced motion, narrow screens and touch-capable devices use the baseline behavior.

## Review captures

These are references from the final static export, not proof of motion quality. The capture browser reported a **1600 × 1000 CSS-pixel viewport at DPR 0.9** (1440 × 900 output pixels). The light frames used scroll positions 0, 250, 500, 750 and 1000 CSS pixels against a 1000 CSS-pixel Hero: approximately 0%, 25%, 50%, 75% and 100% scene progress.

- [Settled baseline](../output/playwright/home-review-2026-12-03/baseline-settled.png)
- [Liquid separation](../output/playwright/home-review-2026-12-03/liquid-separation.png); the settled header is in the baseline capture.
- [Previous generated-ASCII hover](../output/playwright/home-review-2026-12-03/ascii-hover.png)
- Light transition: [0%](../output/playwright/home-review-2026-12-03/light-0.png), [25%](../output/playwright/home-review-2026-12-03/light-25.png), [50%](../output/playwright/home-review-2026-12-03/light-50.png), [75%](../output/playwright/home-review-2026-12-03/light-75.png), [100%](../output/playwright/home-review-2026-12-03/light-100.png).
- [100% diagnostic at 1440 × 900 CSS pixels, DPR 1](../output/playwright/home-review-2026-12-03/diagnostic-dpr1.png).

The separation capture shows the moving Selected work action overlapping the About label at that instant. Some DPR 0.9 scrolled captures show a dark strip at the bottom; it did not appear in the separate DPR 1 diagnostic. The cause of that discrepancy has not been established. Please review the animation in a browser as well as the stills.

## Implemented and verified

Home includes the Dots Ring loader and watchdog, the single GSAP intro, portrait and ambient light, masked typography and CTA entrances, a cursor reveal for the supplied fixed text artwork, and the liquid navigation. The opt-in Lenis preview and opt-in light transition can be enabled separately or together. The original photograph and current destinations remain in place; no résumé destination is available.

On 3 December 2026, the working tree passed **45 Playwright tests**, **6 Vitest tests**, TypeScript, ESLint, formatting checks and the static production build. A local static-export check under `/portfolio/` loaded all four preview modes without failed portfolio asset requests and returned HTTP 200 for all four project routes. Those checks covered the former generated-ASCII handoff and recovery; they predate the current fixed-artwork reveal and do not establish its behavior, aesthetic acceptance or device-specific performance.

## Review checklist

- **Portrait artwork:** Hover, move, leave and re-enter the portrait. Review artwork alignment, cursor radius, edge feather, contrast and restoration of the photograph. The intro no longer runs an artwork sweep.
- **Liquid Glass:** Watch formation and separation, including the temporary overlap, then try the settled links and keyboard focus. Decide whether the material, deformation and timing need refinement or optical refraction.
- **Smooth scrolling:** Compare baseline and smooth-only modes with wheel and trackpad. Decide on the desired feel and whether it should remain optional.
- **Light transition:** Compare light-only and combined modes; scroll forward and backward, including before the intro finishes. Review expansion, contrast throughout, the final white tone, departure timing and the work-section view.

Intro and glass timing live in `src/features/experience/introConfig.ts`; the portrait reveal styling lives in `src/features/home/Hero.module.css`. Lenis and light-preview settings live in `src/features/experience/scrollConfig.ts`, and the light scene is in `src/features/experience/lightTransition.ts`. Mobile redesign and device profiling remain outstanding; the light captures have not been comprehensively contrast-audited at every intermediate position.

## Phase status

- **03:** Technical readiness achieved; owner visual acceptance pending.
- **04A:** Technical readiness achieved; owner visual acceptance pending.
- **04B:** Deferred pending feedback.
- **05A:** Technically complete; final scroll feel pending.
- **05B:** Experimental preview; owner visual acceptance pending.
- **05C:** Deferred.
- **05D:** Final integration verification and review preparation.

The next meaningful development step is owner feedback on these previews and the outstanding creative decisions.

## Landing polish — 6 December 2026

The portrait now grows from 80% with negative horizontal movement, opacity and blur; the separate green light fades from 20% to full opacity without changing its final intensity or dimensions. The name reveals per character from a negative vertical offset, blur and zero opacity. Supporting copy uses the same treatment per word. Split spans explicitly use inline-block so the browser applies their transforms. The original semantic markup returns after completion or interruption.

AB keeps its B green and reveals “Abolfazl Bagheri” on hover or keyboard focus; pointer leave or focus departure restores the monogram. The revealed name stays hoverable, with fixed header geometry and a lower reveal position on narrow screens. Both hero CTAs are removed. Download serves the supplied `docs/Resume.pdf` from a byte-identical public copy, and remains available as an accessible icon on narrow screens. Change `src/features/home/homeLinks.ts` for the later GitHub destination.

Motion frames: [portrait](../output/playwright/landing-motion-portrait.png), [type](../output/playwright/landing-motion-type.png), [settled](../output/playwright/landing-motion-settled.png). Browser values are in [motion samples](../output/playwright/landing-motion-samples.json). Logo hover captures: [1440](../output/playwright/landing-logo-1440.png), [1024](../output/playwright/landing-logo-1024.png), [768](../output/playwright/landing-logo-768.png), [390](../output/playwright/landing-logo-390.png), [320](../output/playwright/landing-logo-320.png). Settled layouts were checked at 1440, 1024, 768, 390, 375 and 320px, plus 812×375 landscape, with no horizontal overflow. The desktop entrance frames were inspected for blur, negative movement, stagger and final cleanup.

### Generic skill audit

`GATE: FAIL 37 (round 1 of 3)`. This full-page template audit is not passed. The layout checker did not run because it could not locate Chrome; performance tooling was not run. The report predates the final token-display and mobile-logo clearance fixes. No waivers were added. The existing dark editorial composition, client name, copy and supplied portrait remain intentional. No palette, typography, hero or moment was redealt for this bounded interaction change. No invented facts, stand-in assets, replacement copy, fonts, libraries or video deliverables were introduced.

All checker FAILs and WARNs, with selectors, messages and widths, are preserved in [the audit findings](../output/playwright/landing-design-audit.json). Full-page findings concern hero/section geometry, portrait boundaries, text-only work/About sections, CTA requirements (the hero CTA explicitly conflicts with the owner's request), category/fact copy rules, contrast, links, navigation composition, section spacing and grid alignment. They remain open; this pass does not claim whole-page design acceptance. Physical-device performance and complete Home readiness remain future review work.

### Verification results

ESLint, TypeScript, scoped Prettier checks, both Vitest tests and the production static build pass. The exported Home, all four existing `/portfolio/projects/.../` routes and `/portfolio/downloads/Resume.pdf` return HTTP 200. The exported résumé matches the source SHA-256.

The production browser run passed 38 of 40 tests, including all landing, download, typography, recovery, navigation, responsive and light-preview checks. Two existing scroll tests use development assumptions: the `scroll-test` measurement probe is intentionally excluded from production, and a failure-injection test matches a named `lenis*.js` development chunk that the optimized build renames. These are test-environment limitations, not evidence that the baseline native scrolling or landing behavior fails. The same two checks are verified separately against the development server. No production probe or test-only behavior was added to make them pass.

## Playback correction after owner review

The initial polish missed the development root URL: the head bootstrap only armed `/portfolio/`, while the documented development homepage is `/`. That bypassed the portrait, glow and text timeline entirely at `/`. Both home URLs now arm the intro; a fresh page load is required after hot reload. The logo now expands its missing letters in place, keeping the A anchored and the B green, instead of crossfading into a separate wordmark. At compact widths it temporarily fades the navigation labels to make room; the controls return as soon as the logo contracts or keyboard focus enters the navigation. New browser regressions assert actual start/end motion values on both home paths. The earlier full-page generic audit has not been rerun for this playback fix.

## Header and portrait revision

The liquid header animation is removed, including its SVG geometry and runtime modules. The controls remain in place throughout the hero entrance. Cursor movement over the hero now shifts the portrait by up to 14px horizontally and 10px vertically with easing. The supplied ASCII grid is mapped to the photograph's natural 1024 × 1536 coordinates; both layers share one transform and bottom-centered containment. Preserving spaces on each SVG text row is essential: SVG's default `nowrap` would collapse the supplied grid. Hovering the painted image fades the photograph to exactly opacity 0 and the full ASCII portrait to 1. Leaving restores the photo. The original source image and text artwork remain unchanged.

Visual checks: [photograph](../output/playwright/portrait-interaction-default.png), [ASCII at 1440](../output/playwright/portrait-ascii-1440.png), [1024](../output/playwright/portrait-ascii-1024.png), [768](../output/playwright/portrait-ascii-768.png). Browser tests verify shared layer registration with less than 0.1 CSS-pixel coordinate error, whitespace preservation, cursor response, photo opacity 0, restoration, and reduced-motion/narrow fallbacks. This checks registration of the supplied artwork; its silhouette retains the original character grid's resolution.

The revised implementation passes 41 Playwright checks, the remaining Vitest test, ESLint, TypeScript and scoped Prettier checks. The removed liquid geometry test was deleted with that feature; its browser checks were replaced by static-header and portrait interaction coverage.

### Circular reveal restored

ASCII is visible only in a feathered 198px circle centered on the cursor. The mask coordinates subtract the shared portrait translation, so the circle remains under the pointer while the portrait moves. The photograph still fades entirely to opacity 0 on hover, as requested previously, and restores on leave.

### Live cursor-tracking verification

The owner's existing Brave tab was still running an earlier portrait handler: its inline styles updated `--portrait-x`/`--portrait-y`, but never set `--reveal-x`/`--reveal-y`, leaving the circular mask at its center fallback. Reloading that actual tab loaded the current handler. Two live pointer positions were checked visually (face and shoulder); the mask center moved with the pointer. The portrait browser test now verifies mask-to-cursor alignment at two positions at each tested desktop/tablet width, including the shared portrait translation, rather than only testing opacity.
