---
name: Abolfazl Bagheri Portfolio
colors:
  background: "#071017"
  surface: "#101C20"
  accent: "#03C39A"
  foreground: "#F5F6F4"
  secondary: "#C4CAC7"
  muted: "#9DAAA4"
  border: "#454B48"
---

# Design System: Abolfazl Bagheri Portfolio

## 1. Visual Theme & Atmosphere

The portfolio uses a restrained, dark editorial style. Deep blue-black space, a single teal accent, a large italic serif name, and a carefully lit portrait create the main identity. The page should feel personal and considered, with generous negative space and a quiet sense of depth. Avoid dashboard patterns, bright gradients, decorative cards, and generic startup visuals.

The Home hero is a settled composition: a compact header sits above an identity block on the left, while the supplied upward-facing portrait anchors the right. A soft teal ambient light sits behind the portrait and fades into the dark background. Keep the portrait photographic and recognizable. Its ASCII treatment is a cursor-reveal interaction state, not the default artwork. Later Home sections continue the dark editorial language with clear, spacious project, technology, experience, and about sections.

## 2. Color Palette & Roles

### Primary Foundation

- **Ink background** `#071017`: the Home page canvas and hero background.
- **Deep surface** `#101C20`: subtle elevated surfaces, including the navigation capsule.
- **Primary text** `#F5F6F4`: the name's second line, headings, and high-priority content.
- **Secondary text** `#C4CAC7`: supporting copy and inactive navigation.
- **Muted text** `#9DAAA4`: lower-priority labels and secondary details.
- **Hairline border** `#454B48`: understated outlines and separators.

### Accent & Interactive

- **Portfolio teal** `#03C39A`: the first name, active navigation indicator, small rules, section labels, and focus treatment. Use it sparingly as a strong identity signal.
- **Portrait reveal teal** `#63E5C7`: the supplied ASCII artwork when the cursor reveal is active.
- **Ambient teal light**: a broad, soft glow behind the portrait. It should blend into the dark canvas without a hard edge or a bright solid core.
- **Focus**: use a clearly visible 2px teal outline with a 4px offset on keyboard-focused links and controls.

### Typography & Text Hierarchy

- Display type is the locally supplied **Bodoni Moda**, usually italic, for the name and large editorial headings.
- Interface and paragraph type is the locally supplied **Geist** sans serif.
- **JetBrains Mono** is reserved for the supplied ASCII portrait artwork.
- Keep text in sentence case except for the compact, letter-spaced uppercase role line and section labels.

### Functional States

- The active Home link has a thin teal outline, a small teal dot, and high-contrast text.
- Other navigation links use secondary text and gain clearer contrast on hover or keyboard focus.
- Portrait hover reveals a feathered circular region of ASCII artwork while dimming, but not removing, the photograph. Leaving the portrait restores the natural photo.
- Reduced-motion and touch layouts use a stable photographic portrait and preserve all navigation and content.

## 3. Typography Rules

### Hierarchy & Weights

- Set the desktop name in a large, tightly led italic Bodoni Moda, with “Abolfazl” in teal and “Bagheri” in near-white on separate lines.
- Set the role line above the name in small uppercase Geist with generous tracking and compact teal rule at its left.
- Set the introduction in regular Geist with relaxed line height and a restrained measure of about 36rem.
- Navigation is compact Geist, around 0.85rem on desktop. Body copy scales fluidly and stays comfortable on narrow screens.
- Use font weights already present in the local font files. Do not introduce a new or unlicensed typeface.

### Spacing Principles

- On desktop, align the header and hero content to a centered width of 85%, capped at 1600px. At 1440px this leaves approximately 7.5% side margins.
- The header is about 100px tall. The hero fills at least the viewport and never shrinks below 720px on desktop.
- Separate the role line, name, and description with deliberate vertical rhythm. Keep the large display name visually dominant without crowding the role line or supporting copy.
- Use generous section spacing and whitespace. Do not add a card grid around the hero content.

## 4. Component Stylings

### Buttons

The Home hero has no primary CTA. The header includes a restrained outlined résumé-download control with a small download icon. Preserve its compact pill shape and do not invent extra actions or destinations.

### Cards & Domain-Specific Containers

- The header navigation uses one translucent, softly blurred capsule with a fine muted border and a subtle inner highlight.
- Project content is organized as a spacious editorial list. Project details may expand in place and use their supplied media; keep the list itself clear and low-chrome.
- Technology content is represented by its existing orbital system. Preserve the relationship between the central mark and technology nodes rather than replacing it with generic feature cards.
- Professional experience is presented as a readable timeline with generous spacing and clear chapter headings.

### Navigation

- Keep the monogram at the left, the three existing links (**Home**, **Projects**, **About**) centered, and the résumé download at the right on desktop.
- The current page uses a single semantic navigation. Do not invent additional destinations such as Contact or Experience in the header.
- The monogram reveals the full name on hover or keyboard focus while preserving the header geometry.
- On narrow layouts, keep the navigation and download control reachable; the download label may collapse to its icon as in the implementation.

### Inputs & Forms

The Home page has no forms. Do not add form controls to the Home screen.

### Portrait & Identity

- Use the original local portrait asset and preserve its upward-facing pose and teal rim lighting. Keep it as a separate image layer over the background.
- On desktop, place the portrait on the right, bottom-aligned, occupying roughly 48% of the hero width and 87% of its height. Blend its edges into the background with soft masks.
- On narrow layouts, place the portrait after the identity copy, using the existing cropped treatment. Keep the role line, name, and introduction before it.
- Treat the ASCII portrait as a pointer-driven reveal overlay, not a replacement portrait or an always-visible face filter.

## 5. Layout Principles

### Grid & Structure

- Build the desktop hero as a full-bleed, minimum-viewport composition. The header spans a centered 85% container.
- Place the role line, large name, and short introduction in the left half. Keep the portrait and ambient light on the right, with a slight visual overlap toward the center.
- Keep the scroll cue centered near the lower edge of the hero.
- Continue the homepage vertically through **Selected Work**, **Technology Core**, **Professional Experience**, and **About** in that order.

### Whitespace Strategy

Use the dark background as intentional negative space. Keep the hero text block and portrait distinct; allow the portrait glow to bridge the gap without washing out the copy. Give later sections enough vertical room to read as separate chapters.

### Alignment & Visual Balance

The left text block carries the strongest typographic weight; the portrait balances it with a large, dark silhouette rather than a bright rectangle. Keep the teal accent distributed among the first name, navigation state, section labels, and portrait rim. Avoid adding unrelated accent colors.

### Responsive Behavior & Touch

- At widths up to 900px, narrow the portrait treatment and content measure while preserving the desktop hierarchy.
- At widths up to 700px, stack the header, copy, and portrait. Use approximately 1.25rem side gutters, reduce the logo and name sizes, and hide the desktop-only scroll cue.
- On touch devices and under reduced motion, show the stable photo state without the cursor-driven ASCII reveal.
- Keep all content readable and controls usable without animation. Do not assume hover is available.

## 6. Design System Notes for Stitch Generation

### Language to Use

Use phrases such as **dark editorial portfolio**, **deep blue-black canvas**, **restrained teal accent**, **oversized italic serif identity**, **soft portrait rim light**, **subtle translucent navigation capsule**, and **generous negative space**.

### Color References

Use the named palette in section 2. Keep the background near `#071017`, use `#03C39A` as the sole vivid accent, and use `#F5F6F4` and `#C4CAC7` for readable text. Do not brighten the full canvas to make the portrait more visible.

### Component Prompts

- **Home hero:** Create a desktop editorial portfolio hero with a slim monogram/navigation/download header, a tracked role line, a two-line oversized italic serif name, a short introduction on the left, an original teal-rimmed portrait on the right, and a small centered scroll cue. Keep it calm and spacious.
- **Selected work:** Create a dark editorial project section with a clear section heading and a numbered, low-chrome project list. Let supplied project imagery and concise descriptions carry the detail.
- **Technology and experience:** Continue the same dark portfolio language with an orbital technology visualization followed by a spacious, readable experience timeline. Avoid generic dashboard cards.

### Incremental Iteration

Keep the current portfolio's content, hierarchy, portrait identity, and navigation destinations. Refine one area at a time. Do not add hero CTAs, new navigation items, speculative biography claims, placeholder imagery, new brand colors, or motion that is not described in the existing implementation.
