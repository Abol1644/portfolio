# Technology stack

## Implemented foundation

Next.js 16 App Router, React 19, strict TypeScript and npm; static export on GitHub Pages with `/portfolio` basePath and trailing slashes. Development serves Home at `/` and keeps `/portfolio/` as an alias. HeroUI v3 and its Tailwind v4/PostCSS infrastructure are configured; custom layout uses CSS Modules and CSS variables. MUI Icons with its Material and Emotion peers provide icons. ESLint, Prettier, Vitest, React Testing Library and Playwright are the test/format foundations. GitHub Actions uses Node 22 and `npm ci`.

Bodoni Moda (normal and italic, weights 400–900, optical size 6–96) is the display face; Geist (normal and italic, weights 100–900) is the body face. Both are locally hosted WOFF2 variable fonts via `next/font/local`, with OFL notices in `public/licenses/`. Bodoni optical sizing remains automatic. Geist Mono was not supplied; the existing JetBrains Mono/system monospace stack remains the technical fallback. Original supplied files are preserved in `src/assets/fonts/`.

## Approved for later phases

GSAP, @gsap/react and SplitText support the intro. Lenis is installed for the opt-in Home scroll preview, with GSAP ScrollTrigger; native scrolling remains the default. Later phases may use custom Canvas 2D, SVG, CSS masking and native WebGL/GLSL when justified; typed data, MDX, Zustand and TanStack Query when needed. Lighthouse is planned. Do not add Three.js, React Three Fiber, Framer Motion, Lucide, Supabase or GSAP Flip.
