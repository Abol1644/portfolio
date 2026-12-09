import { projectsFa } from './projects.fa'
import type {
  Presentation,
  Topic,
} from '@/features/project-showcase/presentation'

type Translation = {
  title: string
  caption: string
  note: string
  visual?: {
    heading?: string
    details?:
      | { title: string; text: string }[]
      | readonly { title: string; text: string }[]
    media?: { alt: string; caption: string; placeholderLabel: string }
    alt?: string
    palette?: readonly { name: string; hex: string }[]
  }
  highlights?: readonly { title: string; text: string }[]
  items?: readonly string[]
}
export function localizePresentation(
  slug: keyof typeof projectsFa,
  original: Presentation,
): Presentation {
  const copy = projectsFa[slug].presentation as {
    category?: string
    scope?: string
    media?: readonly { label: string; alt: string }[]
    topics: readonly Translation[]
  }
  return {
    ...original,
    category: copy.category ?? original.category,
    scope: copy.scope ?? original.scope,
    media: original.media?.map((item, i) => ({ ...item, ...copy.media?.[i] })),
    topics: original.topics.map((topic, i) => {
      const translated = copy.topics[i]
      if (!translated) return topic
      let visual: Topic['visual'] = topic.visual
      if (visual.kind === 'study' && translated.visual)
        visual = {
          ...visual,
          heading: translated.visual.heading ?? visual.heading,
          details: translated.visual.details
            ? [...translated.visual.details]
            : visual.details,
          media: { ...visual.media, ...translated.visual.media },
        }
      else if (visual.kind === 'identity' && translated.visual)
        visual = {
          ...visual,
          alt: translated.visual.alt ?? visual.alt,
          palette: translated.visual.palette
            ? [...translated.visual.palette]
            : visual.palette,
        }
      else if (visual.kind === 'engineering' && translated.highlights)
        visual = { ...visual, highlights: [...translated.highlights] }
      else if (visual.kind === 'brief' && translated.items)
        visual = { ...visual, items: [...translated.items] }
      return {
        ...topic,
        title: translated.title,
        caption: translated.caption,
        note: translated.note,
        visual,
      }
    }),
  }
}
