# Selected Projects media integration

Orbit Store now uses three real approved preview images already present in the portfolio, copied to `public/images/projects/orbit-store/`. The other three Home project arrays remain empty. No screenshots were fabricated, and test fixtures are not production content. The existing `ProjectImage` contract and `ProjectList → ProjectCarousel` prop path support insertion through data alone.

## Exact paths

Create these directories only when approved assets are supplied. They do not currently contain project images.

| Project / data slug               | Suggested first source file                              | Production `src`                                                     |
| --------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------- |
| Orbit Store / `orbit-store`       | `public/images/projects/orbit-store/01-overview.webp`    | `/portfolio/images/projects/orbit-store/01-overview.webp` (provided) |
| Tisheh Manager / `tisheh-manager` | `public/images/projects/tisheh-manager/01-overview.webp` | `/portfolio/images/projects/tisheh-manager/01-overview.webp`         |
| Janatahrir / `janatahrir`         | `public/images/projects/janatahrir/01-overview.webp`     | `/portfolio/images/projects/janatahrir/01-overview.webp`             |
| Codex CoS Team / `codex-cos-team` | `public/images/projects/codex-cos-team/01-overview.webp` | `/portfolio/images/projects/codex-cos-team/01-overview.webp`         |

Use `02-detail.webp`, `03-workflow.webp`, etc. for additional images, changing the extension to match the actual format. Filenames are case-sensitive on GitHub Pages; use lowercase ASCII names without spaces. `public` is a filesystem directory, not part of the browser URL. Keep `/portfolio` in each `src`; development already rewrites that prefix and production needs it.

## Configuration

Replace only the remaining empty project's `images` property, retaining the existing order, slug, title, category and description:

```ts
images: [
  {
    src: '/portfolio/images/projects/tisheh-manager/01-overview.webp',
    alt: 'Write a concise, accurate description of the supplied Tisheh Manager screen.',
    width: 1600,
    height: 1000,
  },
] as readonly ProjectImage[],
```

This is a configuration example, not a delivered asset or approved alt text. Repeat with the matching slug/path for each project. `width` and `height` must be the actual intrinsic pixel dimensions, not desired CSS dimensions. `alt` should identify the actual screen and useful visible workflow; use `altFa` for an accurate Persian equivalent. Each source URL should occur once. Array order controls the gallery order; index zero is the first displayed image.

Zero images retain the honest empty state. One image displays without redundant controls. Two or more enable previous/next, indicators, keyboard, drag and swipe without duplicating assets. Each mounted carousel retains its selected image across accordion changes during the current Home visit. Navigating away and remounting Home starts a new visit.

## Formats and sizing

- Prefer static WebP or AVIF; PNG and JPEG (`.jpg` / `.jpeg`) also work through native `<img>`. Trusted static SVG is supported by browsers and used only in the isolated current test fixture. Avoid animated media: it cannot be paused by the carousel's no-autoplay behavior or reduced-motion handling.
- Recommended desktop screenshot exports: **1600 × 1000 (16:10)** or **1920 × 1080 (16:9)**. Keep a consistent ratio within each project when practical. Portrait and wide images remain contained without cropping; review their readable size within the reserved area.
- Export at sufficient resolution for approximately 2× the rendered image width. Optimize each file (roughly 150–350 KB is a useful starting budget, not an acceptance threshold); retain readable text and edges. Do not upscale small originals to meet a nominal size.
- The desktop accordion reserves its existing height. The stack scales to fit and the shadow follows the actual image bounds. Long full-page screenshots become small; prefer an approved focused crop or multiple real detail captures. Do not change components simply to insert content.
- Preserve real colors and proportions. Redact confidential information before adding files. Approval must cover publication rights and the visible content.

## Validation and acceptance

1. Supply approved screenshots and truthful alt text for the remaining empty projects. Preserve Orbit Store's existing images.
2. Add the actual files at the paths above and update only the matching image arrays. Confirm each URL and intrinsic dimensions.
3. Run type checking and the static build. Serve `out/` beneath `/portfolio/`; directly request each configured image URL and inspect decoding, proportions and clarity.
4. Check zero/one/two/many images as appropriate; verify retained selection, keyboard focus, touch swipe, vertical scrolling, RTL direction, mobile and reduced motion. Existing isolated carousel tests cover these mechanics, but cannot approve real screenshots.
5. Capture production desktop/mobile states with the actual media and obtain owner visual/content acceptance. Phase 03 technical verification is not content completion or visual acceptance.

The Vite harness in `tests/fixtures/carousel/` imports the same component and uses the same typed image shape with explicitly labeled abstract test assets. It stays outside Next routes and the static export. Never copy those fixture images or their data URLs into production project records.
