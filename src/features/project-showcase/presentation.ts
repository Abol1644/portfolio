import type { StaticImageData } from 'next/image'

export type ProjectNote = {
  title: string
  text: string
}

export type ShowcaseImage = {
  image: StaticImageData
  label: string
  alt: string
  placement?: 'lead' | 'companion' | 'detail'
  note?: ProjectNote
}

export type ProjectPresentation = {
  category?: string
  scope?: string
  summary?: string
  artboard?: {
    workspace?: boolean
    media?: readonly ShowcaseImage[]
    identity?: {
      image?: StaticImageData
      alt?: string
      colors?: readonly { name: string; hex: string }[]
      note?: ProjectNote
    }
    notes?: readonly ProjectNote[]
  }
  highlights?: readonly ProjectNote[]
  stack?: readonly string[]
}

export const showcaseLabels = {
  archive: 'Project archive',
  back: 'Back to Selected Projects',
  next: 'Next project',
  previous: 'Previous project',
  artboard: 'Project workspace',
  toolbar: 'Workspace controls',
  panHint: 'Drag empty space to pan',
  keyboardHint:
    'Use arrow keys to pan, plus and minus to zoom, or zero to reset.',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoom: 'Current zoom',
  fit: 'Fit to view',
  reset: 'Reset view',
  inspect: (label: string) => `Inspect ${label}`,
  identity: 'Brand identity',
  palette: 'Interface palette',
  engineering: 'Engineering highlights',
  stack: 'Technology stack',
  close: 'Close image viewer',
  previousImage: 'Previous image',
  nextImage: 'Next image',
  imageCount: (current: number, total: number) => `${current} / ${total}`,
}
