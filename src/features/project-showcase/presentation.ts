import type { StaticImageData } from 'next/image'
import type { projects } from '@/data/projects'

export type Project = (typeof projects)[number]
export type Media = {
  image: StaticImageData
  preview: StaticImageData
  label: string
  alt: string
}
export type Topic = {
  title: string
  caption: string
  note: string
  visual:
    | { kind: 'screens'; indices: number[] }
    | {
        kind: 'identity'
        logo: StaticImageData
        alt: string
        palette: { name: string; hex: string }[]
      }
    | {
        kind: 'engineering'
        stack: string[]
        highlights: { title: string; text: string }[]
      }
    | { kind: 'brief'; items: string[] }
}
export type Presentation = {
  category?: string
  scope?: string
  media?: Media[]
  topics: Topic[]
}

export const projectBriefs: Record<
  Exclude<Project['slug'], 'orbit-store'>,
  Presentation
> = {
  'tisheh-manager': {
    topics: [
      {
        title: 'Overview',
        caption: 'Construction management',
        note: 'The application uses a Persian right-to-left interface.',
        visual: {
          kind: 'brief',
          items: ['Sales', 'Orders', 'Warehouses', 'Distribution'],
        },
      },
    ],
  },
  janatahrir: {
    topics: [
      {
        title: 'Overview',
        caption: 'Catalog and pricing',
        note: 'Pricing tools support product price audits and comparisons.',
        visual: {
          kind: 'brief',
          items: ['Product catalog', 'Price auditing', 'Price comparison'],
        },
      },
    ],
  },
  'codex-cos-team': {
    topics: [
      {
        title: 'Overview',
        caption: 'Local MCP server',
        note: 'The server coordinates work through Chat On Steroids.',
        visual: {
          kind: 'brief',
          items: ['Coding tasks', 'Owner approvals', 'Independent reviews'],
        },
      },
    ],
  },
}

export const labels = {
  home: 'Back to Home',
  workspace: 'Project workspace',
  explorer: 'Project explorer',
  projects: 'Projects',
  navigation: 'Project navigation',
  previous: 'Previous project',
  next: 'Next project',
  index: 'Project index',
  inspector: 'Visual inspector',
  note: 'Live note',
  inspect: (label: string) => 'Inspect ' + label,
  close: 'Close image viewer',
  previousImage: 'Previous image',
  nextImage: 'Next image',
  toggle: 'Toggle project explorer',
  closeExplorer: 'Close project explorer',
}
export const numberLabel = (index: number) => String(index).padStart(2, '0')
