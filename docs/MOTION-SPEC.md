# Motion specification

## Home pixel background

Desktop viewports from 901px wide and 600px high use one Projects-owned sequence: the hero light grows to scale 4, fills the viewport, hands off to a green surface, pins all four project segments, and fades back to the original dark background after release. The Projects section has no pre-painted green background while enhanced. Below 900px high, compact heading, row and panel spacing keeps the complete composition inside the pinned viewport. The separate short-desktop light-only fallback has been removed. Reduced motion, touch, mobile and viewports below 600px high retain the static fallback. The original ambient light and Projects surface layer order is preserved.

The canvas is a sibling of the original main and footer, with no wrapper around the pinned scenes. A home-only body paint isolation contains its negative layer without changing the scroll ancestors. Pin lifecycle, viewport eligibility and scroll ownership remain with the existing scroll scenes. Regression coverage checks pixel animation while Projects is pinned, preference changes and the original pin/release sequence; palette checks temporarily hide the decorative canvas to measure the scene surface itself.

The home route, including its footer, owns a fixed decorative canvas behind the content; the existing ambient light and Projects color surface keep their original paint order. It reuses the technology ground's crossing wave rhythm on a 12px square lattice, with 3.5px rounded pixels in muted `#36534e` at 0.055–0.185 opacity. Only brightness changes; text and layout stay stationary. Rendering is capped at 24fps and 1.5 device pixel ratio. A 120px animated tile with 100 pixels is repeated across the viewport to reduce CPU work. Reduced motion keeps a static frame; hidden tabs suspend rendering. Resize, preference and visibility listeners and animation frames are disposed on route exit. Project detail routes do not mount the effect.

## Phase 02D

The home-only pre-paint bootstrap shows the loader before hydration and fails open after 10 seconds if the client never takes ownership. Readiness is bounded at 4 seconds and the client lifecycle has a 9-second safety timeout. Reduced motion shows the static composition from first paint and finishes an active intro when enabled mid-visit. A client-side return to Home or a visit without JavaScript also shows the static content.

One master timeline starts at readiness: ring and overlay exit at 0–0.65 seconds; portrait at 0.35–1.75 (negative horizontal offset to rest, scale 0.8 to 1, opacity 0 to 1, blur 14px to clear); ambient light at 0.60–2.65 (opacity 0.2 to 1, preserving its settled intensity and dimensions). Mobile uses shorter, smaller movement. After fonts settle, SplitText reveals the name per character at 1.65 seconds, overlapping the two lines: negative vertical offset, blur and zero opacity settle to the original type. Roles and description use the same treatment per word at 2.25 seconds. No clipping mask or rotation is used. Hero CTAs have been removed. Font readiness timeout leaves text static. The light remains separate and continuous beyond the hero. All parameters live in `introConfig.ts`.

## Phase 03 — visual acceptance pending

The supplied `design/ascii-art.txt` is rendered in a registered SVG layer using the photograph's 1024 × 1536 coordinate space, including the text file's original whitespace. The source photograph and artwork move together in a child wrapper, independently from the intro transform. Desktop cursor movement over the hero drives eased translation bounded at 14px horizontally and 10px vertically, with a 120ms response. Hovering the contained photograph rectangle fades the photograph from opacity 1 to 0.1 and the cursor-local artwork from 0 to 1 over 260ms through a feathered 198px circular mask. Pointer leave, cancellation, scroll and blur restore the photo; leaving the hero returns the movement to rest. Touch, narrow layouts and reduced-motion preferences keep the static photograph. The outer portrait mask and independent ambient light remain unchanged. `portraitConfig.ts` centralizes interaction settings.

## Header — liquid animation removed

The liquid formation and separation animation, decorative SVG, runtime geometry modules and related intro settings have been removed at the owner's request. The header stays in its final layout and remains usable throughout the portrait/text intro. Its existing glass styling and logo hover behavior remain. The optional light-transition preview can still fade the header with the rest of the hero.

## Phase 05A — technical foundation

Native scrolling remains the default. Preview uses Lenis 1.3.30 with provisional `lerp: 0.1`, coordinated with ScrollTrigger by the GSAP ticker. Reduced-motion, touch-capable and narrow devices use native scrolling. This preview is technically testable, not an approved scrolling feel.

## Phase 05B — experimental preview

Run `npm run dev` and compare these temporary URLs; no preference is stored:

- Baseline: `http://localhost:3000/portfolio/`
- Smooth scrolling only: `http://localhost:3000/portfolio/?smooth-scroll=1`
- Light transition with native scrolling: `http://localhost:3000/portfolio/?light-transition=1`
- Combined: `http://localhost:3000/portfolio/?smooth-scroll=1&light-transition=1`

The opt-in scene scrubs across the unpinned Hero height. It expands the original light from scale 1 to 3 by 45% and to 10 at the end, fades the Hero between 20–45%, and shifts the light from green to `246 247 242` between 45–75%. Intensity reaches 1, gradient radius 100%, and its solid core 80%. Work and About text move toward white over 38–49%, switch to dark ink near 57%, and settle into the existing dark palette over 67–75%. The polarity switch avoids the lowest contrast in the midpoint of the old text color blend. The dynamic backdrop still has a short range of reduced contrast for some small text. The scene starts after intro cleanup. Failed intros, reduced motion, narrow screens and touch-capable devices retain the baseline. All settings are provisional in `src/features/experience/scrollConfig.ts`. Reloading without the query parameters restores the baseline. Final light, timing, scrolling feel, departures and work-section presentation await owner review.

## Planned, subject to review

Future timeline segments include indicators at 3.90–4.50. Keep timings configurable.

The adapted Dots Ring is from loading-ui, MIT-licensed; its notice is in `public/licenses/loading-ui-MIT.txt`. It replaces the source utility helper and Tailwind classes with scoped CSS and needs no additional UI library. The portrait uses the supplied artwork in SVG with a shared photograph coordinate system; a generated Canvas replacement and liquid header are no longer planned. Provide reduced-motion and failure fallbacks. Navigation must retain one semantic structure and no duplicate focus targets. Future scroll transition grows and desaturates the independently controlled glow to white before selected work. Clean up all animation resources.

## Landing polish — 6 December 2026

The logo keeps A anchored and B green. On hover or keyboard focus the missing letters expand between and after the initials to form “Abolfazl Bagheri” at the same size and baseline; pointer leave and focus departure contract the name back to AB. The expanded name remains inside the same link so hovering the revealed letters does not collapse it. Header geometry stays fixed. Below 1100px, the navigation labels fade while the name expands into their space and return when the logo contracts; keyboard focus entering navigation restores it immediately. Reduced motion changes the logo instantly. Download serves a byte-identical public copy of `docs/Resume.pdf` from `public/downloads/Resume.pdf`. Its replaceable URL is in `src/features/home/homeLinks.ts` and includes `/portfolio` in production. Small screens retain an accessible download icon.

### Playback correction

The pre-paint bootstrap now recognizes both the development home URL `/` and the `/portfolio/` deployment/alias URL. Previously it recognized only `/portfolio/`, so `/` bypassed the entire GSAP timeline and showed only the CSS logo hover. Regression checks now verify the initial portrait scale/offset/blur/opacity, light opacity, character and word movement, and final cleanup on both URLs. Refresh the page after updating, since hot reload does not replay the head bootstrap. Reduced motion continues to use the static composition.
