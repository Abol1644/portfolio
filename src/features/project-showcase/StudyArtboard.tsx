import Image from 'next/image'
import { useLocale, useWorkspaceLabels } from '@/i18n/Locale'
import { interfaceFa } from '@/i18n/interface.fa'
import { useState, type CSSProperties, type MouseEventHandler } from 'react'
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined'
import CollectionsOutlined from '@mui/icons-material/CollectionsOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import OpenInFull from '@mui/icons-material/OpenInFull'
import PlayCircleOutlined from '@mui/icons-material/PlayCircleOutlined'
import SmartphoneOutlined from '@mui/icons-material/SmartphoneOutlined'
import { type ProjectMedia, type StudyVisual } from './presentation'
import styles from './StudyArtboard.module.css'

const placeholderIcons = {
  desktop: ImageOutlined,
  mobile: SmartphoneOutlined,
  diagram: AccountTreeOutlined,
  brand: CollectionsOutlined,
  demo: PlayCircleOutlined,
}

function MediaFrame({
  media,
  inspect,
}: {
  media: ProjectMedia
  inspect: MouseEventHandler<HTMLButtonElement>
}) {
  const labels = useWorkspaceLabels()
  const { locale } = useLocale()
  const [unavailable, setUnavailable] = useState(false)
  const Icon = placeholderIcons[media.placeholderType]

  return (
    <figure
      className={styles.media}
      data-media-type={media.placeholderType}
      style={
        {
          '--media-ratio': media.aspectRatio,
          '--media-accent': media.accent,
        } as CSSProperties
      }
    >
      <div className={styles.mediaFrame}>
        {media.src && !unavailable ? (
          media.format === 'video' ? (
            <video
              src={media.src}
              aria-label={media.alt}
              controls
              playsInline
              preload="none"
              onError={() => setUnavailable(true)}
            />
          ) : (
            <button
              type="button"
              className={styles.inspect}
              aria-label={labels.inspect(media.caption)}
              aria-haspopup="dialog"
              onClick={inspect}
            >
              <Image
                src={media.src}
                alt={media.alt}
                fill
                onError={() => setUnavailable(true)}
              />
              <span>
                <OpenInFull />
              </span>
            </button>
          )
        ) : (
          <div className={styles.placeholder} data-media-placeholder>
            <Icon aria-hidden="true" />
            <strong>{media.placeholderLabel}</strong>
            <span>
              {locale === 'fa'
                ? interfaceFa.visible['Media will be replaced']
                : 'Media will be replaced'}
            </span>
          </div>
        )}
      </div>
      <figcaption>{media.caption}</figcaption>
    </figure>
  )
}

export function StudyArtboard({
  visual,
  inspect,
}: {
  visual: StudyVisual
  inspect: MouseEventHandler<HTMLButtonElement>
}) {
  const { layout, heading, details, media } = visual
  const List = layout === 'flow' ? 'ol' : 'ul'

  return (
    <div className={styles.container}>
      <div className={styles.study} data-layout={layout}>
        <h3>{heading}</h3>
        <List className={styles.details} role="list">
          {details.map(({ title, text }) => (
            <li key={title}>
              <h4>{title}</h4>
              <p>{text}</p>
            </li>
          ))}
        </List>
        <MediaFrame media={media} inspect={inspect} />
      </div>
    </div>
  )
}
