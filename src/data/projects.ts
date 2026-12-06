export type ProjectImage = {
  /** Public asset URL, including the configured base path. */
  src: string
  alt: string
  width: number
  height: number
}

export const projects = [
  {
    slug: 'orbit-store',
    category: 'Commerce · Next.js / React / TypeScript',
    images: [] as readonly ProjectImage[],
    title: 'Orbit Store',
    description:
      'A modern online storefront built with Next.js, React, and TypeScript.',
  },
  {
    slug: 'tisheh-manager',
    category: 'Operations · RTL application',
    images: [] as readonly ProjectImage[],
    title: 'Tisheh Manager',
    description:
      'A Persian, right-to-left construction management system for sales, orders, warehouses, and distribution.',
  },
  {
    slug: 'janatahrir',
    category: 'Commerce · Catalog & pricing tools',
    images: [] as readonly ProjectImage[],
    title: 'Janatahrir',
    description:
      'An e-commerce project with product catalog management and tools for auditing and comparing product prices.',
  },
  {
    slug: 'codex-cos-team',
    category: 'Developer tooling · MCP',
    images: [] as readonly ProjectImage[],
    title: 'Codex CoS Team',
    description:
      'A local MCP server that coordinates coding tasks, owner approvals, and independent reviews through Chat On Steroids.',
  },
] as const
