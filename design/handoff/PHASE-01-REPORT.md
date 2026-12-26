# Phase 01 — Desktop Hero report

## Baseline and preservation

- Inspected both handoff documents in full, both supplied references, the portrait asset, repository configuration, design-system CSS, git status and the native document. The original direction uses a dark field, large italic name, rim-lit upward-facing portrait and teal glow. The concept adds navigation, actions, indicators and an ASCII interaction; its generated face is not used.
- Local master: `design/Porfolio.figcraft` (the spelling is intentional). It was already modified in git at preflight. SHA-256 before and after: `71A047BF0C5D44D1AD784DABE5E25172B686DF7BDB01EE64754FB5792CC3A5CF`.
- Native baseline: one page, Home frame 1920 × 1080, five children including an image layer, two editable Moralana text layers, a blurred ellipse and a hidden rectangle; three additional color swatches on the page. Two embedded images, no defined styles and no variables. The original frame uses #050C13 and #03C39A; existing title text uses Moralana Regular at 150 and 128 px.
- `design/Teal-Rimmed Profile Silhouette.png` is a portrait photograph with a dark, teal-lit background, not a transparent cutout. The subject matches the original visual direction. The asset and master were not changed. Its embedded background limits completely independent control of the light around the silhouette.
- The existing CSS tokens, application source, configuration, dependencies and deployment files were not edited.

## FigCraft and safe workflow

- Installed `figcraft-cli 0.19.0`, storyteller/storytold FigCraft. The configured MCP server was not exposed to this session and its bare startup returned: `error: headless mcp requires both --automation-read-root and --automation-write-root`. A separate confined headless MCP session was successfully started with the documented `--headless`, `--automation-read-root`, and `--automation-write-root` options, using this repository as its root.
- MCP initialize, `open_file`, `inspect_document`, `run_command`, duplication with descendant ID mapping, `create_node`, `set_properties`, `save_file`, `export` and `screenshot` were exercised. Documentation/command discovery reports gradient fills, masks, image imports and prototyping; those specific capabilities were not separately verified in this design. The existing blur and embedded photographic fill were retained. No native hover prototype or shader was created or tested.
- A byte-for-byte copy was made and checked against the master hash before opening. The MCP reported the copy path as the active document before edits. The original page and nodes were retained; two duplicate Home frames were added on the existing page and placed clear of the existing swatches.

## Deliverables

- Editable working document: `design/working/Portfolio-Hero-v01.figcraft`
- Actual FigCraft screenshot, Default: `design/previews/Hero-Desktop-Default-v01.png`
- Actual FigCraft screenshot, static hover study: `design/previews/Hero-Desktop-ASCII-preview-v01.png`

Both frames are 1920 × 1080, matching the existing canvas. Natural portrait, editable name, and ambient blur were duplicated from the original frame. New native text, rectangles, ellipses and editable fills provide navigation, labels, actions, chapter dots and scroll cue. Layers are individually named; related elements are named consistently but are not nested into formal groups or reusable components. The retained hidden original rectangle remains in each duplicate. The document was saved with the original page still intact.

## Fonts and scoped design choices

- FigCraft's font report confirms Moralana Regular is available for the display face. The installed file is `Moralana DEMO.otf`; check licensing and full-face availability before production. The display is naturally italic in appearance, and no separate italic style was reported.
- Exact family `IRANSansX` returned no styles. The installed `IRANSansXV` variable family is available and was used for body/navigation; Regular and Medium were selected. This is a local family-name substitution, not a CSS token change. Liberation Mono Regular is used only for the static ASCII study. FigCraft reported zero missing families, but no font files are embedded in the design.
- Scoped frame background is #071017; the existing accent #03C39A, off-white and secondary colors are retained. The local pill shapes do not change the global zero-radius token. No showreel duration or unverified links were added; About Me is a proposed secondary label. No tech icon claims were added.

## Visual QA and limitations

- Inspected the actual 1920 × 1080 FigCraft screenshot of each frame after refinement. The default preserves the photograph and has no ASCII layer. Title, navigation, text, actions, portrait, glow and indicators are visible; the glow was reduced after the first render, and introduction/actions were moved down to clear the title descender. The portrait is a separate image layer, with the original expression and rim light.
- Relative to the generated concept, the portrait is darker and the glow is broader; the portrait's embedded background and the original's existing blur limit independent compositing. The new layout preserves more empty space and omits the optional orbit, icon row, horizon and cursor cue. The monogram is text rather than a multicolor mark. No native masks were applied. The Home frame is a duplicate, not a newly constructed component system.
- The hover screenshot is a **static approximation**: sampled brightness from a region of the original photograph was translated into editable monospaced characters over the natural portrait. It is not a faithful per-pixel conversion or a cursor-local reveal, and the sampled pattern can extend beyond the silhouette because the source has a lit background. The photograph remains underneath; no live interaction, recovery animation, or prototype was verified. The ASCII preview layer is named accordingly. It should not be treated as an implementation specification for the effect.
- Screenshots show the frame itself at 1×; they do not prove how every font will render on another machine. Frame positions were adjusted on the page after the screenshots to avoid pre-existing swatches; their internal content did not change. No responsive frames or web rendering were made.

## Motion direction for later review

Default retains the natural portrait and teal glow. A future hover could reveal cursor-local ASCII and recover smoothly on leave, with a static or tap alternative on mobile. The brief's provisional scroll sequence grows the glow, eases title and portrait out, desaturates teal toward white, then reveals Selected Work. Timing and intensity remain unapproved; provide a reduced-motion fallback and avoid flashes. Nothing is implemented or prototyped here.

## Git state and review gate

At preflight: `main...origin/main`; `design/Porfolio.figcraft` modified, `design/handoff/` and `design/references/` untracked. At delivery those same pre-existing changes remain; `design/working/` and `design/previews/` are additional untracked outputs, and this report is inside the already-untracked handoff directory. `git diff --stat` reports only the pre-existing master binary change (3,264,651 → 3,256,564 bytes); untracked outputs do not appear in that diff. No commit or push was made.

Stop here for desktop Hero approval. The static hover approximation, portrait compositing and font availability need review before any implementation.
