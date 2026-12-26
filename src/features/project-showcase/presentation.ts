import type { StaticImageData } from 'next/image'
import type { workspaceProjects } from './workspaceProjects'

export type Project = (typeof workspaceProjects)[number]
export type Media = {
  image: StaticImageData
  preview: StaticImageData
  label: string
  alt: string
}

export type ProjectMedia = {
  alt: string
  caption: string
  aspectRatio: number
  placeholderLabel: string
  placeholderType: 'desktop' | 'mobile' | 'diagram' | 'brand' | 'demo'
  accent?: string
} & (
  | { src: string | StaticImageData | null; format?: 'image' }
  | { src: string | null; format: 'video' }
)

export type StudyVisual = {
  kind: 'study'
  layout: 'operations' | 'flow' | 'commerce'
  heading: string
  details: { title: string; text: string }[]
  media: ProjectMedia
}

export type Topic = {
  diagram?: import('@/data/projects').ProjectImage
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
    | StudyVisual
}
export type Presentation = {
  category?: string
  scope?: string
  media?: Media[]
  topics: Topic[]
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
export const numberLabel = (index: number, locale: 'en' | 'fa' = 'en') =>
  new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(index)
