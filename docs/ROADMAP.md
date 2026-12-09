# Portfolio — Master Development Roadmap

**Version:** 1.1 (owner-confirmed product scope)  
**Date:** 2026-12-05  
**Owner:** Portfolio owner / creative director  
**Manager:** ChatGPT  
**Engineering worker:** Codex  
**Repository:** `D:/Aryan/Programming/Projects/portfolio`  
**Suggested destination:** `docs/ROADMAP.md` (reconcile with existing roadmap before replacing)  
**Release target:** Portfolio V1 public launch  
**Current gate:** P00 — protect and verify baseline

**Selected Projects:** Phases 01/02 and bounded Phase 03 implementation are technically verified (`124c0af` and descendants). The owner authorized consolidation into `main` on 2026-12-07, including the production acceptance gate and evidence. Use `main` for review and ongoing development. The owner accepted the Stage 01 Project Workspace. Stage 02 integrates the three dedicated presentations and awaits owner acceptance. The portfolio-wide P03 localization phase is separate.

> This is the execution plan reflecting the eight owner-approved product decisions of 2026-12-05, not authorization to implement all phases. The owner approves creative/product decisions and publication; the manager authorizes one bounded worker task at a time. The 2026-12-05 read-only Codex audit is the factual baseline. All future completion claims require evidence. No fresh repository tests were performed in preparing this document.

## 1. Product brief

### Mission

Build a distinctive, editorial, interaction-led portfolio that positions its owner as a UI/UX designer and front-end developer capable of shipping real products, design systems and polished interfaces. Motion should demonstrate craft, guide attention and support navigation, not obstruct the work or the person behind it.

### V1 definition of done

- A complete Home experience in English (LTR) and Persian (RTL), preserving and refining the current design through responsive adaptation on desktop, tablet and mobile; approved portrait, typography, navigation, work, About and contact journey.
- Four concise, truthful, media-led project showcases in both languages, unless the owner explicitly approves changing the launch roster.
- A clear professional identity as UI/UX Designer & Front-End Developer, verified professional links and email, and a résumé destination if approved.
- Approved motion with functional keyboard, touch, reduced-motion and failure fallbacks; no content depends on animation completing.
- Responsive, accessible, fast static pages that work at `/portfolio/` and all published project URLs.
- Clean, reproducible source history, documented decisions, passing release checks, a verified public deployment and a practical rollback procedure.

### Scope boundaries

V1 is a bilingual English/Persian static portfolio on GitHub Pages, preserving and refining the current design. Mobile and tablet adapt the desktop composition rather than introducing a separate design. Project detail pages are short visual showcases, not long-form case studies. Contact uses professional links and email; no contact form or backend. Launch is a complete V1 public release, not incremental publication. A CMS, authentication, blog, elaborate 3D experiments, custom domain migration and contact form infrastructure remain out of scope unless the owner explicitly revises V1. Do not expand the project simply because a library makes expansion possible.

## 2. Current baseline (reported by Codex)

| Area              | State on 2026-12-05                                                                                    | Remaining gap                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Git               | `main` tracking `origin/main`; HEAD `8e2c282`; 10 modified tracked files plus numerous untracked paths | Current application not reproducible from HEAD; safe checkpoint required                 |
| Desktop hero      | Implemented, baseline conditionally approved                                                           | Final visual review; portrait/glow/typography departure decisions                        |
| Loader and intro  | Dots Ring, GSAP master intro, masked text/CTA, recovery paths implemented                              | Revalidate actual timing and interaction; owner acceptance                               |
| Portrait artwork  | Supplied fixed illustration and pointer reveal implemented                                             | Reveal size, contrast and visual acceptance                                              |
| Liquid navigation | Desktop separation animation and fallback implemented                                                  | Separation timing, optical treatment and acceptance                                      |
| Lenis             | Opt-in preview                                                                                         | Select native or smooth scrolling                                                        |
| Light transition  | Opt-in preview                                                                                         | Color, timing, work-section integration and contrast dip (reported 3.8–4.4:1 small text) |
| Mobile            | Basic responsive fallback                                                                              | Refine existing desktop composition responsively; touch and RTL checks                   |
| Localization      | No bilingual implementation established by audit                                                       | Shared English/Persian content, LTR/RTL, language switch, static locale routes           |
| Work              | Four generated routes and project list                                                                 | Project-list design review, short visual showcases and media                             |
| About             | Brief paragraph                                                                                        | Professional narrative and content approval                                              |
| Contact / résumé  | Not started or unverified                                                                              | Contact section, résumé file/link and destination verification                           |
| Tests             | Historical 45 or 48 Playwright passes, 6 Vitest passes, other checks reported passing                  | Fresh results; reconcile counts; cross-browser/device coverage                           |
| Deployment        | Node 22 GitHub Actions publishes static `out/` from main                                               | Verify Linux release output and live site; investigate Windows prefetch 404s             |

### Observed technical baseline

- Next.js 16.4.6 App Router, React 19.3.1, TypeScript 5.9.3 (installed/locked versions reported by Codex, not independently checked).
- Static export, `basePath: '/portfolio'`, trailing slashes, unoptimized images.
- CSS Modules / CSS custom properties; Tailwind 4.3.5 and HeroUI 3.2.8 configured; MUI 9.6.0 used for icons/cache provider.
- GSAP 3.15.1, `@gsap/react` 2.1.2, Lenis 1.3.30.
- Bodoni Moda and Geist local fonts with OFL notices; do not reintroduce unlicensed Moralana/SF Pro or distribute restricted design fonts.
- Vitest 5.1.2, Playwright 1.65.2, ESLint 9, Prettier 3.10.1.
- Existing production palette: dark blue-green, teal, light text; personal accent intent `#03C39A`. Preserve the existing identity unless owner approves a change.
- Earlier stack preferences exclude Tailwind, but audit finds it configured. Inspect actual use; do not remove or add dependencies as an incidental cleanup. Resolve discrepancy through a bounded decision/task.

### Route contract

| Path                                  | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| `/portfolio/`                         | Home, selected work, About, contact (proposed integrated structure) |
| `/portfolio/projects/orbit-store/`    | Orbit Store case study                                              |
| `/portfolio/projects/tisheh-manager/` | Tisheh Manager case study                                           |
| `/portfolio/projects/janatahrir/`     | Jana Tahrir case study                                              |
| `/portfolio/projects/codex-cos-team/` | Codex COS Team case study                                           |
| `/portfolio/projects/motion-agency/`  | Motion Agency engineering showcase                                  |

Retain current slugs and public links unless the owner explicitly approves a migration. Home records live in `src/data/projects.ts`. The workspace roster reuses those records and adds Motion Agency. Its routes are generated via `generateStaticParams`.

**Locale contract (D16, confirmed 2026-12-09):** keep the existing Home and five project URLs for both languages, default to English, and switch between typed English/Persian content locally with a persisted preference. No separate `/fa/` routes, middleware, cookies, or backend. Update document language/direction and browser metadata after hydration. The static export and no-JavaScript content remain English, and independent Persian search indexing is outside this contract; do not generate alternate-language URLs for routes that do not exist.

## 3. Delivery map

| Phase | Deliverable                                                    | Dependencies                                                  | State       |
| ----- | -------------------------------------------------------------- | ------------------------------------------------------------- | ----------- |
| P00   | Protected baseline + fresh verification                        | Audit                                                         | READY       |
| P01   | Visual decisions + desktop intro/artwork/navigation acceptance | P00                                                           | NOT STARTED |
| P02   | Scroll transition and complete desktop Home interaction        | P01                                                           | PARTIAL     |
| P03   | Bilingual foundations + responsive desktop adaptation          | P02 behavior decisions; locale contract approval              | PARTIAL     |
| P04   | Selected work and reusable visual showcase system              | P03 locale/responsive foundations; approved content structure | PARTIAL     |
| P05   | Four complete bilingual visual showcases                       | P04; approved evidence/media                                  | NOT STARTED |
| P06   | About, contact, résumé and integrated navigation               | P03; owner content; P04 links                                 | NOT STARTED |
| P07   | System-wide polish, accessibility and performance              | P01–P06                                                       | NOT STARTED |
| P08   | Release candidate, deployment and public acceptance            | P07 and owner launch approval                                 | NOT STARTED |
| P09   | Handoff and maintenance baseline                               | P08                                                           | NOT STARTED |

Content gathering for P05/P06 can happen during P01–P03 without committing implementation. Do not turn parallel readiness into simultaneous broad coding tasks. Phases describe dependency order; each has separate tasks and approval gates. A phase with unresolved owner decisions remains blocked rather than receiving invented content.

## 4. P00 — Protect and verify the baseline

**Objective:** Preserve the actual application before any design or engineering changes, with no public deployment.

### P00-A — Checkpoint inventory (first worker task)

- Inspect current status, branch, HEAD, diff summaries and untracked paths. Confirm whether the audited 10 tracked changes and HEAD are still current.
- Read `AGENTS.md`, existing `docs/ROADMAP.md`, relevant review docs, ignore rules and deployment workflow triggers. Do not replace existing notes.
- Identify source, tests, lockfiles, licensed assets, original design sources, and handoff docs that belong in a checkpoint. Identify generated output, caches, local configs, secrets, restricted assets and oversized binaries that must not be blindly staged. Preserve excluded design assets locally via an approved backup mechanism if needed.
- Propose a local checkpoint branch, file inclusion/exclusion groups, safe backup location if needed, and exact checkpoint commands. No file edits, git writes, branch changes or pushes in this task.

**Gate G00-A:** Manager reviews inventory; owner approves checkpoint scope and treatment of any restricted or private material.

### P00-B — Local recovery checkpoint

- After approval, create the approved local branch from the current HEAD without dropping the dirty working tree (e.g. `checkpoint/portfolio-2026-12-05`, if available).
- Stage reviewed paths explicitly. Inspect staged diff/stat and sensitive/large-file risk; do not commit secrets, restricted assets, caches, test output or generated `out/` accidentally.
- Make a local checkpoint commit (a recovery snapshot, not an assertion that tests pass). Record SHA and any remaining excluded/untracked items and their backup status. Do not push or merge to `main`.
- Do not use reset, clean, force push, blanket stash or destructive commands. Verify original design material still exists.
- After checkpoint, create an approved development branch based on the checkpoint if desired; keep recovery commit reachable.

### P00-C — Reproducible verification

- Inspect actual `package.json` scripts and installed tools. Execute existing typecheck, lint, formatting check, Vitest, static build and Playwright scripts sequentially using actual script names. If dependencies are missing, report before installing.
- Record command, exit code, test count, skipped tests, environment and relevant output. Reconcile 45 vs 48 Playwright claims using the current suite inventory; if historical cause cannot be established, label it unknown rather than inventing an explanation.
- Serve exported `out/` under the correct base path and verify Home plus four routes, direct loads and navigation. Check browser console/network. Record the Windows prefetch behavior without weakening tests.
- Record fresh baseline captures and known failures. Keep generated evidence outside tracked source unless explicitly included by policy.

### P00-D — Management documentation

- Reconcile this roadmap against existing `docs/ROADMAP.md`, `MOTION-SPEC.md`, `HOME-REVIEW.md` and `HOME-MOTION-AUDIT.md`. Preserve prior phase history and approved design intent; archive or link rather than silently overwrite contradictory material.
- Record the agreed stable operating rules in `AGENTS.md` only after review; update roadmap status and decision log with baseline SHA and current evidence.

**Gate G00:** Safe recoverable checkpoint, known working-tree state, fresh test results (or explicitly scoped remediation), no accidental publication, current documentation. If baseline checks reveal regressions that block safe iteration, authorize narrow fixes before P01. Unrelated feature requests do not enter P00.

## 5. P01 — Desktop visual acceptance and motion refinement

**Objective:** Finish the existing hero interaction as a coherent composition, not a rewrite.

### P01-A — Review and decision package

Use `docs/HOME-REVIEW.md`, `docs/HOME-MOTION-AUDIT.md`, `docs/MOTION-SPEC.md`, design handoff and current preview. Record owner decisions on desktop layout, portrait crop, glow placement, loader duration, hero entrance, text and CTA stagger, portrait-art reveal size and liquid navigation. Compare baseline and proposed variants on the same viewport and timeline; provide screenshots/video and measured timings where useful.

### P01-B — Intro, ambient glow and typography

- Keep the existing single GSAP master timeline, readiness bounds, watchdog, static no-JS path, SplitText cleanup and reduced-motion behavior.
- Refine sequencing, easing, masked text, portrait and glow only against approved review notes. Avoid viewport clipping of intended ambient glow while preventing horizontal overflow.
- Preserve Bodoni Moda/Geist and readable settled state. No additional loaders or animation frameworks.
- Test cold/warm loads, font/image readiness failure, interruption, route leave/return and reduced motion. User must always reach content.

### P01-C — Portrait artwork reveal

- Use the supplied fixed illustration from `design/ascii-art.txt` behind the original portrait; do not generate characters from image pixels or add a canvas engine.
- Refine the feathered cursor reveal's size, alignment and contrast against owner review. Keep the artwork decorative and preserve the original photograph when the pointer leaves.
- Keep touch and reduced-motion layouts static. Pointer-only decoration must never gate access.

### P01-D — Liquid navigation

- Preserve existing desktop capsule separation concept, clickable monogram and work link. Tune neck geometry, easing and separation timing after review.
- Optical refraction is optional, not a requirement; if approved, prototype independently and keep a cheap static fallback. Do not adopt a shader/3D dependency by default.
- Verify all navigation remains usable during and after the animation, with focus states and no hit-area drift or invisible interception.

**Gate G01:** Owner accepts settled desktop hero and each motion clip; evidence covers relevant lifecycle/fallback checks; no new critical bugs; scoped commits recorded. Technical passes alone do not equal approval.

## 6. P02 — Scroll experience and desktop Home continuity

### P02-A — Choose scrolling behavior

Compare existing native, Lenis, light-transition-only and combined previews on the same Home route. Evaluate feel, keyboard scrolling, touch/trackpad, anchors, browser back restoration, reduced motion and performance. Native scroll remains default until explicit acceptance. If Lenis is selected, keep native fallback and avoid competing RAF/ScrollTrigger ownership.

### P02-B — Projects environment and scroll choreography (Selected Projects Phase 01)

- Implemented. The Hero glow expands into a viewport-wide `#03C39A` surface, with a staged heading and row reveal, a desktop pin, and a return to the original page palette after release. The sequence reverses with scroll.
- Native scrolling remains the default. Phase 01 used a 901 × 760 minimum. Phase 02 now requires a fine, hover-capable pointer, a viewport at least 901 × 900 CSS pixels, and motion permission to fit the preserved rows and reserved expansion area. Touch-capable devices and reduced-motion, short, narrow, or script-free layouts use the natural green section with manual accordion buttons and dedicated-route CTAs.
- The earlier light-transition preview is still available via its existing query parameter and runs separately from the green sequence.

### P02-C — Work arrival and optional indicator

- Selected Projects Phase 01 establishes the work arrival, anchors, and one normalized scroll segment for each existing project. Phase 02 preserves their numbering, typography, spacing and separators while introducing row buttons and explicit project CTAs.
- Decide whether scroll progress indicators are included; do not build by default. If approved, keep indicators unobtrusive and accessible.
- Once selected behavior passes, remove or isolate non-release preview flags through a scoped task; retain review evidence. No accidental experiment exposure in production.

**Gate G02:** Owner selects production scroll configuration and approves complete forward/reverse visual sequence; contrast checks pass, native/reduced-motion fallback works, no blocked scroll or broken anchors. Desktop motion is frozen except regression fixes.

#### Selected Projects Phase 02 integration

- Implemented: the client accordion uses `useSyncExternalStore` with the existing controller's active-project store. Scroll and row clicks share that state; natural layouts use the same store for manual exclusive expansion and collapse. No second scroll controller was added.
- Four equal pinned segments follow the existing project order, each spanning 0.85 viewport heights. Clicking a row navigates to its segment center through an interruptible GSAP tween, including the existing Lenis preview. Wheel, touch, pointer, scroll keys, native external scroll changes, refresh and disposal cancel navigation. The final project remains open through the original exit sequence.
- Pinned outer geometry and the expansion area have stable dimensions. Panel changes do not refresh ScrollTrigger. A local ResizeObserver handles intrinsic content-size changes without observing animated panel heights. Short, narrow, touch-capable and reduced-motion layouts scroll naturally.
- The reusable carousel supports zero/one/two/many images, controls, indicators, keyboard, RTL, pointer drag and touch swipe. It does not autoplay, clone images or capture vertical scrolling. Mounted instances retain their selected slide across accordion changes during a Home visit.
- **Media gap:** no actual project screenshots were found for Orbit Store, Tisheh Manager, Janatahrir or Codex CoS Team. Their data arrays remain empty and their panels show an honest missing-media message. Carousel captures use an isolated, visibly labeled test fixture outside the exported app. Real-media visual verification is pending.
- Evidence and changed-file details: [Selected Projects Phase 02 report](SELECTED-PROJECTS-PHASE-02.md). Owner visual acceptance is not claimed. The subsequent bounded Selected Projects Phase 03 refinement is recorded below.

#### Selected Projects Phase 03 — final integration and motion polish

- **TECHNICALLY VERIFIED (2026-12-06).** This bounded refinement is separate from the portfolio-wide P03 localization phase below. No broader mobile redesign, full localization, dedicated-page changes, dependencies, refactor or deployment.
- Reviewed the continuous forward/reverse Hero-to-Projects-to-exit sequence through recorded browser playback frames and transient captures. Preserved the existing controller, shared state, project order, pin geometry, scroll segments and environment timing.
- Corrected the scroll cue's fallback contrast (sampled 4.32:1 → 7.19:1), made accordion turnover more immediate without changing outer geometry, fitted carousel shadows to intrinsic image bounds, and added the automatically declared static SVG favicon. Dense palette sampling has a minimum after ratio of approximately 4.64:1 at sampled positions.
- TypeScript, lint, formatting, 6 unit tests and static production build passed. Five targeted polish checks passed. The full 64-test Chromium regression ran once after refinement and its completed passed status was recovered after the chat interruption; three focused production-export checks also passed. All four static project routes and `/portfolio/icon.svg` return 200.
- [Phase 03 report and before/after evidence](SELECTED-PROJECTS-PHASE-03.md); [exact project media integration instructions](PROJECT-MEDIA.md).
- **Content pending:** every production image array remains empty. Test imagery stays isolated. Real screenshots, real-media visual checks and owner acceptance are still required; technical verification does not complete those gates.

#### Projects interaction acceptance follow-up — 2026-12-07

- **Root cause confirmed: revision mismatch.** The owner reviewed `0656296` using `npm run dev`. That revision contains the Phase 01 scroll publisher but no accordion consumer/panel markup; its rows are dedicated-page links. The completed implementation had been pushed separately as `124c0af` on `work`, while `main` stayed at `0656296`.
- Reproduced both reported failures in an isolated production export of `0656296` under `/portfolio/`. The same real-wheel/click reproduction on `124c0af` expands all four projects with zero images and retains the Home URL on row clicks. No runtime patch, pinning/environment change, merge or deployment was needed or performed.
- Added `npm run test:projects:export`: fresh production build, isolated static server, no development-server reuse or media fixtures. Four acceptance cases passed with real wheel, click and keyboard input, covering forward/reverse expansion, full-row selection, all four CTAs, visible metadata/description/empty states, zero screenshots, mobile/short/reduced fallbacks and Hero/environment readiness and release.
- The new gate intentionally fails against the old export because its row buttons are missing. Earlier passing tests applied to the completed branch, not the owner's older checkout. Branch/revision handoff and artifact provenance were the missing acceptance step.
- [Root-cause report, recordings, screenshots and review commands](PROJECTS-INTERACTION-HOTFIX.md). Owner visual acceptance remains pending review of the completed revision; media/content acceptance remains pending. The owner subsequently authorized including this verification tooling in the consolidation into `main`.

### Technology Core — Stage 01 audit and content (2026-12-08)

- **Stage 01 complete.** The verified short-list implementation was recovered from the earlier Cloud workspace and integrated into `main`. Technology Core sits between Selected Projects and About and uses the existing Projects restoration handoff.
- The approved 26 technologies have practical descriptions and local marks. The three orbits contain 5 Design, 12 Engineering and 9 Motion & Workflow nodes. GSAP + ScrollTrigger and WebGL / GLSL each share a node. Lenis continues to support the existing scroll preview and is excluded from the display.
- Canvas 2D and Codex use text marks. Sources and license notices ship with the static export. The section uses the existing English content model while the portfolio-wide language foundation remains pending. [Asset sources and licenses](../public/licenses/technology-marks.txt)
- Chromium production verification under `/portfolio/` covered the inventory and logo requests, responsive clearance, hover, keyboard and touch inspection, static fallbacks, and the forward and reverse Projects handoff in both native and Lenis modes. Local desktop, mobile and paused-orbit captures are in `test-results/technology-core/`.
- **Stage 01 owner accepted.** Checkpoint `c3d1ec5` is the approved baseline for Stage 02.

### Technology Core — Stage 02 visual refinement and interaction (2026-12-09)

- **Stage 02 owner visually accepted (2026-12-09).** The final inventory is 27 nodes across 5 Design, 12 Engineering and 10 Motion & Workflow. OpenCode and Claude have local marks and descriptions, and Canvas 2D and Lenis are absent from the display. Lenis remains available to the existing scroll preview.
- The existing AB monogram sits at the center. The Technology Core desktop width cap is 1500px. A single Canvas 2D surface paints the green pixel field and pointer halo, and the node marks respond to hover within their fixed button bounds. The entrance starts after the Projects color has fully cleared.
- The Live Note sits below “Ideas into experiences.” and follows technology and category inspection. Compact screens use category-specific technology controls, and a collapsed directory preserves access to all descriptions in reduced-motion or script-free use.
- Verification against the static export under `/portfolio/` covered the inventory, assets, motion and visibility controls, responsive geometry, keyboard and touch inspection, and native and Lenis Projects transitions. Review captures and the short interaction recording are in `test-results/technology-core-stage02/`.

### Professional Experience — Stage 01 content and implementation (2026-12-09)

- **Stage 01 technically accepted at `746f9ab`.** Experience follows Technology Core on Home. The desktop timeline pins when its content fits, synchronizes chapter content, marker and progress with scroll position, and supports direct selection. Compact, short, reduced-motion and script-free layouts render the full chronological list in document flow.
- The Stage 01 export contained one verified chapter, Eskan Tisheh. The approved résumé documents the role, period and responsibilities. [Résumé](Resume.pdf) · [Tisheh Manager project entry](../src/data/projects.ts)
- TypeScript, scoped ESLint and Prettier, six unit tests, and the static build passed. The repository-wide format check flagged 26 existing files outside this change. All 17 production Chromium cases passed against `/portfolio/`, including Experience, Selected Projects and Technology Core. All four existing project routes returned HTTP 200.
- Desktop and mobile production screenshots are in `test-results/professional-experience-stage01/`. The `fixture/` subfolder contains four-chapter progression screenshots and a short recording. An isolated static export used clearly labeled sample chapters to verify forward and reverse progression in native and Lenis modes.

### Professional Experience — Stage 02 content and visual polish (2026-12-09)

- **Stage 02 has final owner acceptance.** Almas Computer Services opens the public timeline, followed by Chap Online and Eskan Tisheh. Dates retain month-level precision. Tuka Graphic is deferred pending employment details.
- English and Persian copy share the same record order and chapter IDs. The section supports RTL and Persian chapter numbering. English remains the public Home locale pending the portfolio-wide language foundation.
- The chapter panel has more room for long company names, the timeline has a shorter green marker and thin row rules, and the chapter reveal, marker and progress use coordinated timing. The pin length derives from the number of records. Timeline activation jumps to the selected segment through the current scroll owner.
- TypeScript, scoped ESLint and Prettier, six unit tests, the static build and seven targeted Chromium cases passed. The cases covered all three public chapters in both scroll modes, direct selection and pin release, mobile and tablet layouts, shorter screens, reduced motion and script-free access, plus Projects and Technology Core interactions. The Experience cases reported no console or asset errors.
- Review the desktop and mobile captures and the scroll recording in `test-results/professional-experience-stage02/`. These use the actual three-chapter production export.

## 7. P03 — Bilingual foundations and responsive desktop adaptation

### P03-A — Locale contract and static-export design (planning only)

- Inspect current routing, data, font assets and document layout. Propose the smallest static-export-compatible localization architecture, shared typed English/Persian content, route generation, language switching and locale metadata. Preserve current public URLs; the route proposal in section 2 is not approved yet.
- Confirm D16 (default locale, URLs, persistence/switch behavior) and D17 (licensed Persian font pairing). Bodoni Moda/Geist remain the Latin typography; verify Persian glyph coverage and propose an OFL-compatible Persian pairing with suitable shaping and visual weight. Do not install fonts or dependencies until the specific choice is accepted.
- Define translation ownership, required keys and content parity; no runtime translation service or separate duplicate website. Plan direction-aware typography, layout, navigation and animation, distinguishing logical layout from artwork that should not be mirrored.

### P03-B — Implement shared locale foundation

- Implement the approved route contract, locale data, language switch and document language/direction using shared components. Keep English/Persian links on equivalent pages where available; no redirect loops, hydration mismatch or accidental mixed-language UI.
- Localize the existing Home content and project shell, including navigation, labels, accessible names and metadata. Translate newly added content in P04–P06 as part of each task, not as a post-launch activity. Owner approves public Persian and English copy.
- Confirm static export, direct loading, refresh, locale switching, browser history and basePath asset URLs for both languages. Preserve the existing desktop visuals and motion concept; verify RTL-aware animation direction and text splitting do not break Persian joining/shaping.

### P03-C — Responsive adaptation (no separate mobile redesign)

- Adapt the existing desktop composition through fluid typography, spacing, stacking, portrait crop, breakpoints and compact navigation. No separate mobile visual identity or duplicate page architecture. Review widths 320, 360, 390, 430, 768 and 1024 CSS px, landscape and safe areas in both directions.
- Keep touch-first navigation and visible CTAs; the portrait-art hover reveal is decorative and desktop-only. Use native scrolling and restrained motion where needed for usability and performance; preserve desktop behavior.
- Verify no horizontal overflow, clipped RTL text, accidental sticky traps, inaccessible controls or reliance on hover. Define reusable responsive patterns for work, About, contact and project pages. Use physical-device checks if available and distinguish them from emulation.

**Gate G03-A:** D16 locale contract is confirmed. D17 Persian typography remains pending; use the existing system fallback until an approved licensed font is available.

**Gate G03:** Owner approves responsive captures and locale/font choices; both languages render with correct direction, shared structure and working static routes; switching and navigation work; desktop regression, touch, keyboard and reduced-motion checks pass. Record unavailable physical-device coverage for P07.

## 8. P04 — Selected work and visual showcase system

### P04-A — Information architecture and content model

- Approve work order, featured versus supporting projects, card fields, thumbnail direction, and concise visual showcase structure. Keep the four existing routes as proposed launch roster.
- Extend the typed data model only as necessary to support short bilingual showcases: title, summary, role/contribution, status, selected media with captions, key design/engineering highlights, optional verified outcome, technology and links/disclosure. Reuse shared project IDs, slugs and media; localize visitor-facing content. Optional fields render cleanly; do not fabricate results.
- Evaluate existing typed data and MDX plans; prefer the simplest consistent approach compatible with static export. New MDX/dependencies require explicit justification.

### P04-B — Work section and visual showcase template

Design and implement approved work cards and a reusable, visually led detail layout in both languages. Keep copy brief and avoid mandatory long-form narrative blocks. Include meaningful headings, accessible project imagery, responsive media, captions, back/next navigation, and appropriate metadata. Keep typography and light/dark tokens consistent with Home. Do not ship generic empty shells as finished projects.

### P04-C — Pilot one real visual showcase

#### Dedicated Project Pages — Stage 01 Project Workspace (2026-12-09)

- The owner rejected the visual direction at `6a1a605` and rejected the pannable canvas at `3aa8dfd` for limited practical value and poor animation performance. The owner approved the Project Workspace concept.
- A persistent Next.js layout now serves all four project routes. It provides the project explorer, ordered navigation and responsive DOM artboard. Orbit Store has five interactive topics with optimized previews and a fullscreen image viewer. The other routes show concise briefs drawn from repository records.
- Motion is event-driven. It covers entering the workspace, switching projects or topics and opening the explorer. The camera, pan, zoom and fit controls have been removed.
- The final production Chromium trace at 4× CPU slowdown measured 1.84 s from cold navigation through the entrance, 597–744 ms per sampled project switch, 482 ms for topic switching and 319 ms for closing the desktop drawer. These timings include browser and route handling. Cold entry had a 176 ms long task, and one project switch had a 51 ms long task. The trace recorded zero dropped begin-frame events. The two-second idle sample recorded zero long tasks, layout, paint or presented frames.
- The owner accepted the Stage 01 Project Workspace before Stage 02 began.

#### Dedicated Project Pages — Stage 02 Project Rollout (2026-12-09)

- Implemented five-topic presentations for Tisheh Manager, Motion Agency and Jana Tahrir in the persistent workspace. Motion Agency has a dedicated route in the Project Explorer. The original four routes and Home roster are preserved.
- No approved media for the three Stage 02 projects was found in the repository. The artboards reserve aspect ratios and explicitly label temporary desktop, mobile, diagram, brand and demo slots. The Orbit Store artboard continues to use its supplied screenshots and brand artwork.
- Tisheh Manager needs dashboard, warehouse and workflow/architecture media. Motion Agency needs agent, pipeline and runtime diagrams and demo/output files. Jana Tahrir needs brand, storefront, product catalog and mobile imagery as well as approved contribution details and supporting material.
- Replace a slot through `src/features/project-showcase/projectPresentations.ts`. Set its `src` to an approved static import or a public URL prefixed with `/portfolio/`, and update the alternative text and caption for that asset. Keep the slot's aspect ratio for stable layout. Demo slots accept video URLs.
- Stage 02 owner visual and content acceptance is pending. Publication and bilingual rollout remain separate.

**Gate G04:** Owner accepts work section and pilot layout; static route navigation/direct refresh works; remaining project authoring is data/content-led rather than bespoke code duplication.

## 9. P05 — Complete bilingual project showcases

One project per worker task. Order after pilot is provisional and may change with owner evidence. For each, prepare an owner-approved brief, collect permission-cleared screenshots/diagrams, implement concise localized content and selected media, verify both languages at desktop/mobile, and record any claims requiring confirmation.

| Project        | Proposed narrative (not yet verified for publication)                                         | Required evidence                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Tisheh Manager | Construction materials ERP/CRM; complex workflows, frontend architecture and operational UI   | Approved role/scope, anonymized UI, workflow diagram, stack and measured outcomes where available      |
| Orbit Store    | AI API / digital-item storefront; brand, product UX, frontend architecture and commerce flows | Current development/launch status, real screenshots, owner role and what is implemented versus planned |
| Jana Tahrir    | Owner-confirmed product/design/data workflow; exact showcase scope to be supplied             | Actual responsibilities, screenshots, permissions, verified before/after or outcomes if applicable     |
| Codex COS Team | Owner-confirmed developer tooling / agent orchestration project                               | Repository or approved architecture evidence, actual features, demo and limitations                    |

### Per-project acceptance checklist

- Identify the project, role/contribution and status; include a short summary and selected design/engineering highlights. Include outcomes only where verified and useful; distinguish personal work from team/client work. Long-form problem/process narratives are not required.
- Include meaningful visual evidence: approved real screenshots, flow diagrams or clearly labeled concept/mockup imagery. No fake production metrics or simulated customer evidence presented as real.
- Remove or redact confidential customer data, credentials, proprietary internals and third-party assets without publication rights. Verify links; omit private repo/live link or label unavailable rather than inventing it.
- Optimize images locally, set dimensions/alt text, preserve visual quality, avoid giant raw assets. Add video only if useful and accessible with a still fallback.
- Verify both locale routes, localized metadata, responsive LTR/RTL rendering, accessibility and navigation. Record owner approval of both language versions.

**Gate G05:** Four approved, concise bilingual visual showcases (or explicitly revised roster), no placeholder copy, broken media, fabricated results or confidential content. The project list reflects actual showcases in both languages.

## 10. P06 — Personal identity, About, contact and résumé

### P06-A — Content and positioning

Use the approved positioning: UI/UX Designer & Front-End Developer. Confirm public name/branding, localized headline, years of experience if published, bio, skill emphasis and availability. Use the résumé as a source to reconcile claims, not a license to invent them. Prepare equivalent English and Persian public copy with owner review; reuse P03 localization infrastructure.

### P06-B — About and professional proof

Expand existing short bio into a concise, designed section communicating design/engineering overlap, approach, selected skills and experience. Avoid duplicating the full résumé or burying work. Optional experience timeline/technology group only if it improves the narrative and owner approves.

### P06-C — Contact and résumé

- Implement a clear contact section and verified destinations: email, GitHub, LinkedIn, résumé; other channels only with owner approval. Do not publish phone, address or personal data merely because they appear in a résumé.
- Approved static contact: email link and approved external professional profiles, no backend or submission form in V1. Use clear labels, keyboard focus, touch targets and visible fallback.
- Confirm whether a public résumé destination is included and, if so, download versus viewing link; if local PDF, ensure publication permission, current content, correct path under basePath and accessible filename. Verify direct URL and mobile behavior.
- Integrate Home/project navigation, CTA anchors, footer and return journey. No dead ends or inert buttons. External links must be correct and safe.

**Gate G06:** Owner accepts both language versions of public copy and all published destinations; résumé verified if included; visitor can discover work, learn about owner and initiate contact from desktop/mobile without JavaScript-dependent gating.

## 11. P07 — Release-quality engineering

Work through small independent quality tasks rather than one giant polish prompt. Preserve approved visuals; any visual regression fix affecting intent goes back to owner.

### P07-A — Design system and integration

Audit tokens, typography, spacing, icon treatment, hover/focus/active states, media and section rhythm across routes. Remove unused preview-only logic/assets or dependencies only after evidence and approval. Reconcile Tailwind preference/configuration separately if needed; no framework migration. Confirm no secrets and all production fonts/assets have appropriate notices.

### P07-B — Accessibility

Target WCAG 2.2 AA as a release standard, not a claim of certification. Check semantics/landmarks/headings, skip link, focus order and visibility, accessible names, keyboard navigation, contrast including transitions, touch targets, alt/caption text, zoom/reflow, reduced motion and non-JS fallback. Use existing tooling or browser checks before adding dependencies; automated checks supplement manual review. Test content access during loading, failed initialization and animation interruption. Record any unmet criteria and severity.

### P07-C — Motion and runtime performance

Profile cold/warm loads, intro, portrait-art hover, scroll and route changes. Check long tasks, layout/paint costs, dropped frames, pointer latency, memory growth, repeated navigation and cleanup. Optimize image/font payload and client JS without changing approved visuals. Test desktop and constrained/mobile settings; physical device checks if available. Prefer native fallback for expensive optional effects.

Proposed performance targets, to confirm with baseline and owner: lab LCP <= 2.5s, CLS <= 0.1, Lighthouse mobile performance >= 90 on a documented repeatable setup (aspirational release budget); field INP <= 200ms if sufficient real-user data exists. Do not claim field metrics from Lighthouse/headless tests. Record median of repeatable runs and device/network/browser settings; investigate material regressions. If lab target cannot be reached, document cause and obtain explicit trade-off decision rather than manipulating scores or hiding content.

### P07-D — Cross-browser / responsive / failure matrix

| Coverage      | Minimum proposed check                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop       | Chromium, Firefox, WebKit (Playwright where available); 1280/1440/1920 px representative layouts                                                |
| Mobile/tablet | 320/360/390/430/768/1024 px; touch, orientation, real Android/iOS device if available                                                           |
| Navigation    | Direct routes for both locales, language switch on Home/projects, back/forward, refresh, anchors, résumé if included, all external destinations |
| Localization  | EN/FA parity, no missing keys or mixed-language chrome, lang/dir, Persian shaping, RTL layout/animation, localized accessible names/metadata    |
| Motion        | Full and reduced motion; native fallback, image/font failure, pointer cancellation, route remount, scroll reversal                              |
| Accessibility | Keyboard-only, zoom/reflow, contrast crossover, representative screen-reader smoke if available                                                 |
| Static export | Linux release environment and local Windows discrepancy reproduction                                                                            |

Investigate four reported Windows prefetch 404s: capture exact requests, reproduce against export under `/portfolio/`, compare Linux output, distinguish framework/platform issue from broken navigation, and fix if release-impacting. If genuinely platform-only with no production impact, record evidence, mitigation and owner/manager risk acceptance. Do not hide failures by disabling tests or changing unrelated routing.

### P07-E — Content, discoverability and metadata

Verify localized page titles/descriptions, self-canonical URLs, reciprocal hreflang alternates for English/Persian, share metadata, favicon, robots/sitemap where appropriate to the GitHub Pages base path, semantic headings and a useful static 404 experience. Check bilingual content parity and localized accessibility labels. Validate all URLs and asset paths under the production base path, including any social preview media. Do not include private data in metadata. Document any search-indexing expectations; search ranking itself is not a release guarantee.

**Gate G07:** Fresh complete release checks; no unresolved launch-blocking defects; accessibility and performance evidence recorded; physical/cross-browser limitations honestly documented and reviewed. Owner approves integrated visuals. Known residual issues are explicitly accepted, not silently waived.

## 12. P08 — Release candidate and public deployment

### P08-A — Freeze and verify

- Create a reviewed release candidate on a non-deploying branch. Ensure tracked source and lockfile reproduce the build; exclude generated evidence and secrets from release commits.
- Run clean lockfile-based install in approved isolated/CI environment; verify Node version, typecheck, lint, formatting, unit tests, production build and full E2E suite. Check exported route list for both languages, assets, fonts, localized metadata, base path and trailing slash behavior. Record commit SHA, exact commands and pass/fail/skip counts.
- Run GitHub Actions-equivalent Linux export. Inspect workflow triggers and permissions; do not trigger deployment early. Validate preview locally or using existing authorized preview mechanism, not an invented hosting service.
- Confirm both language versions and all four showcases are complete, no placeholder content, missing translations, dead links, preview flags exposed unintentionally, unlicensed assets, console errors affecting users, or unaccepted high-severity issues.

### P08-B — Launch approval

Present release candidate URL or reproducible local preview, desktop/mobile captures, final evidence, known limitations and rollback instructions to owner. Obtain explicit approval of the complete bilingual V1 candidate and public publication at the confirmed GitHub Pages URL and release commit. No incremental public feature releases. No push to `main` before this gate because current workflow publishes on main pushes.

### P08-C — Deploy and smoke-test

After approval, follow the repository's existing reviewed merge/push and GitHub Pages workflow, keeping prior deployed revision identifiable. Verify actual workflow status and public Home plus all four project routes in both locales via direct URLs, locale switching, assets, console/network, résumé if included and contact links. Check production base path and mobile rendering; compare with candidate. Record deployed SHA and URL. If launch-blocking regression occurs, stop expansion and follow approved rollback/revert procedure (never force push).

**Gate G08:** Approved release is publicly reachable, deployment and smoke checks verified, no launch-blocking regression. If access to production or CI is unavailable, status remains unverified rather than complete.

## 13. P09 — Handoff and maintenance baseline

- Document how to run, test, build, preview, deploy and roll back; actual commands only.
- Document bilingual data/content editing, locale routing and translation parity checks, media handling, typography licenses, motion configuration and fallback behavior; update architecture/stack docs to reflect final implementation.
- Record V1 release SHA/tag (tag only with approval), final decisions, known accepted limitations, and deferred V1.1 backlog. Preserve original design source and final approved reference captures without exposing private assets.
- Make later enhancements independent tasks. No unapproved automatic publication or recurring paid services.

**Gate G09 / project complete:** Owner receives final link, recoverable source history, maintenance instructions and known-issues list; launch criteria in section 1 are met or explicitly revised by owner.

## 14. Owner decision register

Eight product decisions were explicitly approved by the owner on 2026-12-05. They set scope, not implementation or launch authorization. Manager asks only the questions needed to unblock the current phase; later choices can wait until review evidence exists.

| Approved product decision | Value                                | Affected phases |
| ------------------------- | ------------------------------------ | --------------- |
| Language                  | Bilingual English/Persian            | P03–P08         |
| Professional positioning  | UI/UX Designer & Front-End Developer | P04–P06         |
| Creative direction        | Preserve and refine current design   | P01–P07         |
| Mobile experience         | Responsive desktop adaptation        | P03–P07         |
| Case studies              | Short visual showcases               | P04–P05         |
| Contact                   | Professional links and email         | P06–P08         |
| Hosting                   | GitHub Pages                         | P00/P03/P07/P08 |
| Launch strategy           | Complete V1 public launch            | P08             |

Remaining decision gates:

| ID  | Decision                                     | Recommended default / options                                                                                                 | Gate    | Status   |
| --- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- | -------- |
| D00 | Protect current dirty tree                   | Local checkpoint with reviewed source/design scope; no push                                                                   | G00-A   | PENDING  |
| D01 | Public identity and audience                 | Approved bilingual UI/UX Designer & Front-End Developer positioning; confirm public name and target audience                  | G04/G06 | PARTIAL  |
| D02 | Desktop intro / portrait / glow              | Preserve and refine current design approved; specific motion and visual acceptance pending                                    | G01     | PARTIAL  |
| D03 | Portrait artwork reveal                      | Use `design/ascii-art.txt` behind the portrait; approve reveal size and contrast from the live variant                        | G01     | PARTIAL  |
| D04 | Liquid nav                                   | Existing geometry, optical refraction only if useful                                                                          | G01     | PENDING  |
| D05 | Scroll                                       | Compare four previews; native default until approved                                                                          | G02     | PENDING  |
| D06 | Light transition                             | Approve colors/timing/departure/work arrival; contrast non-negotiable                                                         | G02     | PENDING  |
| D07 | Progress indicators                          | Defer unless useful and approved                                                                                              | G02     | PENDING  |
| D08 | Mobile composition and motion                | Responsive desktop adaptation approved; touch fallback and responsive visual acceptance pending                               | G03     | PARTIAL  |
| D09 | Project roster/order                         | Short visual showcases approved; retain four routes by default; Tisheh suggested pilot; order and roster confirmation pending | G04     | PARTIAL  |
| D10 | Case-study claims, media and confidentiality | Real evidence only; owner approves publishing rights and project status                                                       | G05     | PENDING  |
| D11 | About/CTA/contact/résumé                     | Professional links and email approved; confirm actual destinations, résumé inclusion and bilingual copy                       | G06     | PARTIAL  |
| D12 | Stack cleanup                                | Preserve CSS Modules; inspect actual Tailwind/HeroUI usage before deciding                                                    | G07     | PENDING  |
| D13 | Performance and device coverage              | Section 11 targets proposed; confirm available devices and acceptable trade-offs                                              | G07     | PENDING  |
| D14 | Hosting and launch scope                     | GitHub Pages; complete V1 public launch                                                                                       | G08     | APPROVED |
| D15 | Launch authority and residual risks          | Explicit approval of candidate and public deployment                                                                          | G08     | PENDING  |
| D16 | Locale route contract                        | Existing URLs, English default, local persisted language switch; no separate locale routes                                    | G03-A   | APPROVED |
| D17 | Persian typography                           | Licensed local Persian-compatible font pairing; approve visual samples and shaping                                            | G03-A   | PENDING  |

**Decision recording:** ID, date, exact decision, approved by, affected phases, evidence/preview reference. If a decision changes after acceptance, reopen only the affected scope and tests.

## 15. Worker operating protocol

1. Manager issues one scoped task, with allowed paths, constraints, acceptance checks and expected report. Codex reads relevant `AGENTS.md` and docs, inspects only necessary code and stops after the task. Do not issue all roadmap phases as one execution prompt.
2. Default to one worker. Subagents only for a clearly independent bounded task and explicit manager authorization; no model-routing claims without evidence. Use appropriate available skills, not imaginary skill names. Preserve quota; if scope grows, stop with evidence and split the task.
3. Keep changes small, auditable and reversible. Do not change architecture, introduce dependencies, delete assets, overwrite unrelated owner work, publish data, or push without applicable authorization. No broad cosmetic refactor. Don't weaken tests to make them pass.
4. For implementation tasks, run relevant focused checks and visual comparison. Full suites at baseline, integration and release gates, plus when risk justifies them. Record actual outputs/exit codes. Distinguish historical from fresh and emulated from physical testing.
5. Report: task ID, status (`COMPLETE`, `PARTIAL`, `BLOCKED`), changed files/reasons, commands/results, evidence paths, scope deviations, known issues/assumptions, commit SHA if authorized, and suggested next task. A report is not an approval.
6. Manager reviews: `ACCEPTED`, `ACCEPTED WITH FIXES`, or `REJECTED`. Update this roadmap only after review; owner acceptance is tracked separately from technical status. Stop at creative/product/publication gates.

### Definition of done for any task

Objective met; no unrelated changes; relevant tests and manual/visual checks documented; no hidden skips or unsupported claims; required approvals recorded; checkpoint/commit state clear; roadmap and evidence consistent. Any unmet required item is partial or blocked, not complete.

### Status vocabulary

`NOT STARTED` / `READY` / `IN PROGRESS` / `BLOCKED` / `TECHNICALLY VERIFIED` / `OWNER ACCEPTED` / `COMPLETE` / `DEFERRED`. Use `COMPLETE` only when all phase gates are met. Record date and evidence with transitions.

## 16. Risk register

| Risk                                                         | Priority    | Mitigation / phase                                                                                                 |
| ------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| Uncommitted application lost or accidentally deployed        | Critical    | Read-only inventory, reviewed local checkpoint, no main push (P00)                                                 |
| Sensitive design/client assets or restricted fonts published | High        | Review staging/permissions, redact and approve assets (P00/P05/P07)                                                |
| Motion approved technically but not visually                 | High        | Separate visual owner gates and comparable captures (P01/P02/P03)                                                  |
| Contrast dip during transition                               | High        | Accessible ink/background across progress; block inaccessible preview release (P02)                                |
| Mobile quality insufficient                                  | High        | Responsive adaptation, touch checks and LTR/RTL regression (P03/P07)                                               |
| Bilingual parity or RTL/static routing breaks                | High        | Early locale contract, shared data/components, Persian shaping and export verification in both languages (P03–P08) |
| Visual showcases vague or unsupported                        | High        | Concise media-led content, evidence and owner approval (P04/P05)                                                   |
| Slow interactions / memory leaks                             | High        | Profiling, lifecycle checks, graceful fallback (P07)                                                               |
| Windows prefetch discrepancy / static-path regression        | Medium–High | Compare Windows/Linux, verify actual deployed direct routes (P00/P07/P08)                                          |
| Contradictory historic test totals                           | Medium      | Fresh run and test inventory, no guessed reconciliation (P00)                                                      |
| Quota exhausted by oversized worker tasks                    | High        | Small task packets, single worker default, focused checks, explicit stop gates (all)                               |
| Live site or real devices inaccessible for validation        | Medium–High | Mark unverified, obtain access or explicit noncritical risk decision; never claim checks performed (P07/P08)       |

## 17. First executable task — P00-A

Copy only the following task to Codex. The rest of the roadmap is management context, not a command to execute every phase.

```text
TASK P00-A — READ-ONLY CHECKPOINT INVENTORY

Context: Portfolio repo D:/Aryan/Programming/Projects/portfolio.
The Dec 5 audit reported main at 8e2c282, 10 modified tracked files,
and numerous untracked files. Current implementation is not recoverable
from HEAD alone; pushes to main may publish GitHub Pages.

Objective: prepare a safe, reviewed local checkpoint plan before changes.

Inspect git status, HEAD, diff summaries, untracked paths, ignore rules,
AGENTS.md, existing docs/ROADMAP.md and deployment workflow triggers.
Classify paths into: checkpoint source/docs/tests/assets; generated or
local files to exclude; sensitive/licensing/large-file risks; and original
design material needing separate backup or review. Confirm audit deltas.
Do not print secrets or file contents containing private credentials.

Propose exact local checkpoint branch and staging/commit commands, with
explicit path groups and recovery/backup steps for excluded valuable work.
Explain whether branch creation will preserve the dirty tree and how the
checkpoint will avoid triggering public deployment. Do not execute them.
Identify current roadmap history/decisions that must be preserved when
integrating the new roadmap. No full code review or test run is needed.

Constraints: read-only; no edits, staging, commits, branch changes,
reset, clean, stash, installs, pushes, workflow dispatch or subagents.
Keep discovery bounded. Stop after report.

Report: current branch/HEAD and status counts; path classification;
risks and recommended treatment; proposed commands; existing roadmap
conflicts; any owner approvals needed; actual commands run and results.
```

## 18. Progress log and evidence index

| Date       | Event                                                         | Evidence / status                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-03 | Historical Home integration/motion verification               | Docs report 45/48 Playwright and 6 Vitest; counts require fresh reconciliation                                                                                                           |
| 2026-12-05 | Read-only project audit                                       | Codex status report accepted as reported baseline, no fresh tests                                                                                                                        |
| 2026-12-05 | Manager roadmap v1.0 drafted                                  | P00-A ready; creative and publication decisions pending                                                                                                                                  |
| 2026-12-05 | Owner confirmed eight product decisions; roadmap v1.1 updated | Bilingual scope, positioning, design, responsive approach, showcases, contact, hosting and complete V1 launch approved; implementation gates pending                                     |
| 2026-12-06 | Selected Projects Phase 01 implemented                        | Typecheck, lint, Vitest, static build and 47 Playwright tests passed. Home and all four project routes loaded under `/portfolio/`. The Windows export still returned four prefetch 404s. |

Selected Projects Phase 02 interaction code reached **TECHNICALLY VERIFIED** on 2026-12-06: TypeScript, lint, formatting, 6 unit tests, the production static build, all 59 development Chromium browser tests, and 12 production-export showcase tests passed. Home and all four project URLs returned HTTP 200 under `/portfolio/`. Production route smoke observed no JavaScript runtime errors or failed application-resource/prefetch responses; the browser's implicit `/favicon.ico` request still returned a pre-existing 404. See [the Phase 02 implementation report](SELECTED-PROJECTS-PHASE-02.md) for changed files, captures and preview instructions. All four screenshot sets remain missing; fixture images are test-only. Owner visual acceptance is pending. Phase 03 was not started.

Selected Projects Phase 03 final integration and motion polish reached **TECHNICALLY VERIFIED** on 2026-12-06. Scoped fixes, checks, before/after captures, recovered regression evidence and content handoff are recorded in [the Phase 03 report](SELECTED-PROJECTS-PHASE-03.md). This is separate from the portfolio-wide P03 locale/responsive phase. All four projects still need approved screenshots; owner visual acceptance is pending. No deployment was performed.

On 2026-12-07 the owner reported missing expansion and direct row navigation while reviewing `0656296`. Production reproduction confirmed both behaviors in that Phase 01 revision; the completed `124c0af` revision on `work` passed four new fresh-export acceptance cases. An expected-failing negative control rejects the old artifact. [Investigation and evidence](PROJECTS-INTERACTION-HOTFIX.md). Application runtime code is unchanged; no merge or deployment was performed. Owner re-review of the completed revision remains pending.

On 2026-12-07 the owner authorized consolidating all completed implementation and acceptance work into `main`, and requested a single development branch. `main` is the review/development branch going forward; pushing it triggers the existing GitHub Pages deployment workflow. Owner visual and real-media acceptance remain pending. Historical branch references above document the revision mismatch that prompted this change.

Existing repository references (as reported, not reopened by the manager): `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/TECH-STACK.md`, `docs/HOME-REVIEW.md`, `docs/HOME-MOTION-AUDIT.md`, `docs/MOTION-SPEC.md`, prior `docs/ROADMAP.md`, `design/handoff/PHASE-02-REPORT.md`, `src/app/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/data/projects.ts`, `src/features/experience/`, `src/features/home/PortraitReveal.tsx`, `tests/e2e/`.

Selected Projects Phase 01 also passed 18 checks across Chromium, Firefox, and WebKit against the static export. The sampled scroll cue and project numbers stayed above 4.5:1 at the palette crossover.

**Current status:** Selected Projects implementation (`124c0af` and descendants) is technically verified and consolidated for review on `main` at the owner’s request. Professional Experience and the Stage 01 Project Workspace have owner acceptance. Stage 02 has implemented the three dedicated presentations with temporary media and is ready for owner review. The portfolio-wide checkpoint review, locale contract, font pairing, content decisions, and publication authorization remain separate gates.

## 19. Bilingual integration (2026-12-09)

The owner accepted Dedicated Project Pages Stage 02. English and Persian copy has been integrated into Home, navigation, the Technology Core, the existing experience chapters, and all five workspace routes and their topics. Project slugs, the static export, base path, media placeholders, and unverified Janatahrir contribution boundary remain unchanged.

Persian uses the system Tahoma/Arial fallback: the repository has no approved Persian font. Static exported SEO metadata and no-JavaScript fallback content remain English. The continuation restores saved Persian direction before hydration and switches content in a layout effect without hiding the page; a brief English-content flash is still possible before JavaScript loads. Client title and description are synchronized with the active locale. These limitations remain open.

Verification: TypeScript, scoped ESLint and formatting, six existing unit tests, and a production static build passed. The production suite passed 16 of 17 cases; the Technology Core geometry case initially timed out while concurrent browser work ran, and passed in an isolated rerun. Focused browser checks covered all five routes, persisted locale, active topic, repeated switching, mobile drawer state, mobile document width, and sampled switch latency. Full bilingual interaction, visual, assistive-technology and breakpoint review remains outstanding. No deployment was performed.

**Continuation, 2026-12-09 — technically verified for the scoped bilingual integration.** Retained the existing URLs and typed dictionaries, localized direction and controls, preserved topic/viewer/drawer state, and reduced the returning-visitor language flash without adding a blank-screen gate. A single active metadata observer prevents competing page effects from blocking Home-to-Workspace navigation. Topic exit animations now retain their final composited state until the incoming visual commits. No new dependencies, redesign, contact/footer work or deployment.

- TypeScript, scoped ESLint, six unit tests and static production builds passed. The initial sequential production run passed 19/24; two bilingual checks had premature animation measurements or ambiguous selectors, two Technology Core checks passed in isolation without runtime changes, and the long Projects test reproduced a blocked CTA navigation. After the metadata fix, all eight bilingual production checks passed in 39.4 seconds (no skips, retries or flaky results); the long Projects acceptance passed in 51.7 seconds. After the final topic-animation fix, its focused regression and four affected bilingual checks passed against the rebuilt export. These are staged verification runs, not a single full-suite pass against the final revision.
- Six public routes were checked in both languages at 320, 390, 768, 1024, 1440 and 1920 CSS px. Normal and 4x CPU switching samples (five per mode/surface) recorded Home medians of 20.6/100.2 ms and Workspace medians of 5.6/39 ms before the final narrow animation adjustment; the performance threshold passed again afterward. Browser keyboard/focus, touch and reduced-motion checks passed within the tested scope.
- Evidence: `tests/production/bilingual-integration.spec.ts`, `tests/e2e/project-showcase.spec.ts`, and local `test-results/bilingual-*` outputs. Owner visual acceptance, approved Persian font, physical-device and real screen-reader review remain outstanding. Static SEO and no-JavaScript content remain English by design; pre-hydration English content can still appear briefly. P03 remains partial at the wider owner-acceptance gate. No push or deployment.
