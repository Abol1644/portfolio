# Phase 02 — Desktop Hero visual refinement

## Deliverables and review gate

- Editable FigCraft document: `design/working/Portfolio-Hero-v02.figcraft`
- Default screenshot: `design/previews/Hero-Desktop-Default-v02.png`
- Cursor-local ASCII study: `design/previews/Hero-Desktop-ASCII-preview-v02.png`
- Full ASCII study: `design/previews/Hero-Desktop-Full-ASCII-v02.png`

All three previews are actual FigCraft MCP screenshots, verified as 1920 × 1080 and visually inspected. These are desktop design studies; no website, responsive layout, prototype, or animation was implemented. Acceptance at 90/100 has not been independently assessed. Review is required, especially for ASCII fidelity and font licensing.

## Preservation and baseline

The v02 file began as a byte-identical copy of v01 and was verified as the active FigCraft document before editing. The original master and v01 remained unchanged across the work:

| File | SHA-256 before and after |
| --- | --- |
| `design/Porfolio.figcraft` | `71a047bf0c5d44d1ad784dabe5e25172b686df7bdb01ee64754fb5792cc3a5cf` |
| `design/working/Portfolio-Hero-v01.figcraft` | `adbb15b779a9216ede547a90fb30f6b246cce0aaf496e374883e5fda28335b5a` |

The portrait asset remains `design/Teal-Rimmed Profile Silhouette.png` (SHA-256 `4bc8acedb21c86693394c3995faf16f046da51c0f64bec5ce74aaea23095c328`). It is a dark photograph with a baked-in green background, not a transparent cutout. The master, v01 frames, and their existing page remain in the v02 document; the three v02 frames were added on the existing page. Application source, dependencies, configuration, and `design/design-system.css` were not edited by this design pass.

## Visual refinement

- The editable Moralana name and existing professional copy remain. The first name moved up by 32 px and the last name by 27 px, reducing the visible role-to-name gap by roughly 30%; the introduction and actions moved up to restore the compact composition. No technology logo row was added.
- The original photo remains a separate image layer. FigCraft's non-destructive image adjustments were used: exposure +0.10, shadows +0.22, and saturation −0.08. The separate blurred ambient ellipse was shifted and its opacity reduced from 0.68 to 0.43. No white horizon was introduced.
- The monogram uses separate white A and green B text layers. The active chapter and remaining dots now have a subtle connecting line, and the scroll cue is brighter. Explore Work and About Me remain the two actions. Navigation positions were retained from v01 apart from the monogram; no claim is made that every spacing issue has been resolved.
- Compared with v01 and the two references, the default is more compact and the face is easier to read while retaining the source identity and cinematic darkness. The ambient glow remains visible and the crop/background are constrained by the original photograph.

## ASCII studies and limitations

Both studies are explicitly labeled static in the frame and are not working interactions. A regular 5 × 8 px character grid samples the original photograph and maps adjusted brightness to a varied character-density ramp. The samples were toned to suppress green-only background; individual characters are rasterized into a separate image layer rather than individually editable text. This is a static image-to-ASCII study, not a shader or real-time conversion.

The cursor-local study uses a feathered circular alpha on an opaque ASCII rendering: within its center the rendered ASCII/background replaces the underlying photo, with a crossfade back to the natural photo at the edge. The full study places the full ASCII image over the natural photo. The original photo remains separately editable underneath. The feather is baked into the raster, not an editable native mask.

Visual inspection shows more character variety and an approximate profile, but facial structure is still difficult to recognize at normal page scale, and some green-background samples remain. The tonal filtering cannot reliably distinguish rim light from background and does not guarantee that all unrelated background characters are excluded. The full study is not yet a faithful likeness. A cleaner source portrait or a carefully reviewed subject segmentation would be needed for a reliable mask and stronger likeness. No subject cutout was created or represented as accurate.

## Document architecture and FigCraft verification

A confined headless FigCraft 0.19.0 MCP session opened and saved the separate copy. The v02 default contains native groups named `Environment`, `Portrait`, `Navigation`, `Identity`, and `Navigation Aids`; both study frames also retain these groups, with an additional study label. Text, shapes, original photo and glow remain separate native layers. The ASCII study images are raster layers.

FigCraft `component.create` successfully created in-place components for the active navigation item, both CTA buttons and the active chapter indicator. Their editable child layers are retained. Instances and variant synchronization were not tested. Four scoped styles were created from the design: `Hero/Accent`, `Hero/Text`, `Hero/Display`, and `Hero/Body`; they are available in the document but were not applied as bindings to all matching layers. No global CSS tokens were modified. FigCraft commands report mask support, but a reliable subject mask and an editable feathered mask were not verified or used.

## Font availability and production licensing

Moralana Regular remains the original editable display family; the locally installed file is `Moralana DEMO.otf`. The exact `IRANSansX` family was not available in Phase 01, so the existing v01 body choice, installed `IRANSansXV` Regular/Medium, was retained. No additional font substitution was made. These fonts are not embedded in the design, so rendering on a different machine requires the appropriate installed faces.

Moralana is identified as a Rahagita typeface by [MyFonts](https://www.myfonts.com/collections/moralana-font-rahagita-type/). [Rahagita's license page](https://rahagita.com/license/) distinguishes commercial and webfont use; a [demo listing](https://www.1001fonts.com/moralana-font.html) describes its demo as personal-use only. Do not assume the installed demo grants production or web embedding rights; verify the exact purchased license with the foundry.

For IRANSans, the [Fontiran license document](https://www.chnaihe.ac.ir/public/IRANSans4/license.pdf) describes proprietary files and project-specific licensing, including separate noncommercial and commercial terms. That document concerns an older IRANSans release and does not establish the terms of this particular IRANSansXV file. Verify the owner's purchase and current IRANSansX/variable-font web license directly with Fontiran before publication. No license ownership was verified.

## Git state

At Phase 02 preflight, Git showed the pre-existing modification to `design/Porfolio.figcraft`, plus untracked `design/handoff/`, `design/previews/`, `design/references/`, and `design/working/`. During the interruption before this report, additional modifications and untracked application/configuration files appeared in the working tree. They were not changed or reverted by this design pass and remain for their owner to inspect. This report and the four v02 deliverables are the Phase 02 outputs. No commit or push was made.
