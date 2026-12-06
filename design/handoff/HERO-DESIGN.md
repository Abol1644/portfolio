# Human. By Design. — Desktop Hero

## Scope and source priority
This is a proposal for a desktop Hero redesign, not an instruction to implement the website or replace its existing design system. Preserve the existing FigCraft master and inspect it first. Source priority: the owner's original portrait and typography; the existing native document; `../references/home-original.webp` (2048 × 1152, original direction); `../references/home-concept.png` (1672 × 941, generated composition reference). The generated portrait is NOT an identity asset. Use `../Teal-Rimmed Profile Silhouette.png` if inspection confirms it is the original portrait asset. Never flatten an entire reference into a final frame.

## Existing repository baseline
Observed in Abol1644/portfolio, main: `design/Porfolio.figcraft` (note spelling), `design/Teal-Rimmed Profile Silhouette.png`, `design/design-system.css`. Next.js App Router, React, TypeScript, static export, basePath `/portfolio`, GitHub Pages deploy on push to main. Home and project routes are currently minimal. Keep all source code, dependencies, configuration and deployment unchanged during this design pass. Local checkout may differ: inspect it before work.

Existing tokens include #1B1D1D background, #252828 surface, #343838 elevated, #03C39A accent, #087B64 accent-dark, #F5F6F4 foreground, #C4CAC7 secondary, #858E89 muted, #454B48 border, Moralana display, IRANSansX body, zero radius, 1600px container and 144px section spacing. Preserve these foundations; propose scoped hero colors and local pill shapes rather than globally replacing tokens. Inspect the native design's font settings and installed font styles before choosing fonts. Do not silently substitute a font.

## Composition
Use the existing canvas dimensions if appropriate. Otherwise use a 1440 × 810 desktop reference frame. All numerical positions below are approximate targets inferred from the concept, not pixel-exact measurements. Scale proportionally to the chosen canvas.

- Dark full-bleed background: proposed Hero-specific #071017; teal ambient radial glow around (54%, 68%), soft falloff. Keep the text readable and preserve negative space.
- Horizontal navigation: approximately 7.5% side margins, 2–3% top inset, AB monogram on left; center Home / Projects / About / Experience / Contact; right Open Resume with download icon. Home has a thin outlined pill and accent dot. Other items remain plain.
- Content begins near 7.5% from left and 19% from top. Small letter-spaced line: UI/UX DESIGNER · FRONTEND DEVELOPER · AI BUILDER. Thin teal rule before label. The name is the focal point, two editable lines, Abolfazl in #03C39A and Bagheri in off-white. Preserve the original serif italic type and tight leading. Approx. 116px display type on a 1440px frame, adjust to actual font metrics. Do not stretch glyphs.
- Description: “Designing and building digital products at the intersection of design, code, and artificial intelligence.” Two lines, around 17–18px, restrained contrast.
- Primary Explore Work pill with diagonal arrow; optional outlined Showreel action. No fictional duration or media. If no video is verified, use About Me as a proposed placeholder action, or omit secondary CTA. No fake links or professional claims.
- Technology icons in concept: React, Next.js, TypeScript, MUI, database, AI. They are optional and should be a separate layer group, not clutter the primary composition. The repo currently uses Next.js, React, TypeScript; other icons are not claims about its implementation. Hide this group by default if the layout feels crowded.
- Portrait on right: retain the original photograph, silhouette, expression, rim light and upward-facing composition. Do not substitute the generated face. Use a separate image layer and native masks if supported. Keep the natural portrait fully visible in Default. Position around the rightmost 35–40% of the frame. ASCII is an interaction state, not the default.
- Optional thin orbital arc and teal dot; subtle only, removable group. Vertical progress indicators 01–05 near right edge; 01 active, other dots muted. Bottom centered scroll label and mouse/chevron cue. White horizon barely visible in default, if needed, not a fully white footer. Separate glow from the portrait so it can be animated independently.

## Editable structure
Suggested names (adapt to existing hierarchy): `Hero / Desktop / Default`, `Background / Base`, `Background / Ambient glow`, `Background / Horizon`, `Portrait / Natural`, `Portrait / ASCII`, `Decorations / Orbit`, `Header / Navigation`, `Identity / Roles`, `Identity / Name`, `Identity / Introduction`, `Actions`, `Indicators / Chapter`, `Indicators / Scroll`. Use real text, vectors, editable gradients and masks when supported. Photographs or an ASCII preview may be raster assets; document limitations. No screenshot-as-UI. Preserve layer/component identities when duplicating the current design.

## Motion direction (documentation only for first pass)
Default: natural portrait, teal glow. Hover: cursor-local ASCII conversion revealing original image elsewhere; smooth recovery on leave. Mobile eventually uses a tap or static fallback. Scroll: 0–20% glow grows; 20–40% title and portrait ease out; 40–65% teal desaturates toward white; 65–85% light fills the view; 85–100% Selected Work emerges on white. Timing and intensity are provisional; avoid flashing and provide reduced-motion fallback. The web implementation will use a lightweight Canvas/CSS approach and a scroll timeline if approved. Native prototype and shader capabilities must be verified, not assumed. No runtime animation implementation now.

## Review gate
Deliver only the editable desktop Default and ASCII hover preview, plus screenshots, a short audit and motion notes. No tablet/mobile, full-site design, new dependencies or web implementation until visual approval. Keep the original file safe. Report every mismatch, missing font, unsupported effect and asset uncertainty.
