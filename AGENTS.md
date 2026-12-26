# Repository guidance

Use `main` for ongoing development and owner review. Create another branch only when the owner explicitly requests one. Pushing `main` triggers the GitHub Pages deployment workflow.

Preserve existing user changes and original files in `design/`. Do not launch FigCraft for implementation. The browser is the visual review environment. The app is a static Next.js export served under `/portfolio/`; preserve `basePath`, trailing slashes, existing project routes and data. Use feature-based modules, server components by default, CSS Modules and scoped tokens. Do not add Three.js, React Three Fiber, Framer Motion, Lucide, Supabase or GSAP Flip. Install dependencies only when required. Never ship unlicensed fonts. See `docs/` for the stack, architecture, motion plan and phase status.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
