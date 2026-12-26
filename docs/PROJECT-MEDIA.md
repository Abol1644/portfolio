# Selected Projects media integration

Orbit Store has three previews. Tisheh Manager has seven images shared between the Home carousel and the full-screen viewer. Codex CoS Team shares three SVG diagrams across Home and the project viewer.

## Tisheh Manager

The gallery order and bilingual image descriptions live in `src/data/tishehImages.ts`. All seven WebP files measure 2160 × 1350 pixels. Each study opens the viewer at the matching image.

The sign-in comparison combines two empty forms from `projects/tisheh-manager/` with a diagonal gradient. The panel captures use the dark jade theme. Sales, orders, receipts and delivery examples use illustrative data. The mobile image shows three consecutive steps from right to left. The geofence is an unsaved example.

## Exact paths

| Project        | First source file                                       | Production path                                             |
| -------------- | ------------------------------------------------------- | ----------------------------------------------------------- |
| Orbit Store    | `public/images/projects/orbit-store/01-overview.webp`   | `/portfolio/images/projects/orbit-store/01-overview.webp`   |
| Tisheh Manager | `public/images/projects/tisheh-manager/01-sign-in.webp` | `/portfolio/images/projects/tisheh-manager/01-sign-in.webp` |
| Codex CoS Team | `public/images/projects/codex-cos-team/01-overview.svg` | `/portfolio/images/projects/codex-cos-team/01-overview.svg` |

## Codex CoS Team

The first two diagrams animate task dispatch and approval. The architecture diagram is static. The first three project topics link to these diagrams through `src/data/cosDiagrams.ts`. The original text remains available under Technical details.

The default SVG view uses English. Use `#fa` for Persian, `#still` for static English or `#fa-still` for static Persian. The Persian lettering uses vector outlines of Doran Bold and IRANSansX from the site's font assets. Update the outlines and the bilingual descriptions together when changing labels. The SVGs respect reduced motion. Inactive slides use still frames.

Zero images retain the honest empty state. One image displays without redundant controls. Two or more enable previous/next, indicators, keyboard, drag and swipe without duplicating assets. Each mounted carousel retains its selected image across accordion changes during the current Home visit. Navigating away and remounting Home starts a new visit.

## Formats and sizing

- Prefer static WebP or AVIF; PNG and JPEG (`.jpg` / `.jpeg`) also work through native `<img>`. Animated diagrams need a static view and a reduced-motion fallback.
- Recommended desktop screenshot exports: **1600 × 1000 (16:10)** or **1920 × 1080 (16:9)**. Keep a consistent ratio within each project when practical. Portrait and wide images remain contained without cropping; review their readable size within the reserved area.
- Export at sufficient resolution for approximately 2× the rendered image width. Optimize each file (roughly 150–350 KB is a useful starting budget, not an acceptance threshold); retain readable text and edges. Do not upscale small originals to meet a nominal size.
- The desktop accordion reserves its existing height. The stack scales to fit and the shadow follows the actual image bounds. Long full-page screenshots become small; prefer an approved focused crop or multiple real detail captures. Do not change components simply to insert content.
- Preserve real colors and proportions. Redact confidential information before adding files. Approval must cover publication rights and the visible content.

## Validation and acceptance

1. Include accurate bilingual descriptions for any additional media.
2. Add the actual files at the paths above and update only the matching image arrays. Confirm each URL and intrinsic dimensions.
3. Run type checking and the static build. Serve `out/` beneath `/portfolio/`; directly request each configured image URL and inspect decoding, proportions and clarity.
4. Check zero/one/two/many images as appropriate; verify retained selection, keyboard focus, touch swipe, vertical scrolling, RTL direction, mobile and reduced motion. Existing isolated carousel tests cover these mechanics, but cannot approve real screenshots.
5. Capture production desktop/mobile states with the actual media and obtain owner visual/content acceptance. Phase 03 technical verification is not content completion or visual acceptance.

The Vite harness in `tests/fixtures/carousel/` imports the same component and uses the same typed image shape with explicitly labeled abstract test assets. It stays outside Next routes and the static export. Never copy those fixture images or their data URLs into production project records.
