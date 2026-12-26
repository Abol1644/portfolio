'use client'

import Image from 'next/image'
import { diagramUrl } from '@/data/cosDiagrams'
import { DiagramToggle } from '@/features/projects/DiagramToggle'
import { useLocale, useWorkspaceLabels } from '@/i18n/Locale'
import { projectsFa } from '@/i18n/projects.fa'
import { localizePresentation } from '@/i18n/localizeProjects'
import { syncDocumentMetadata } from '@/i18n/syncDocumentMetadata'
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import OpenInFull from '@mui/icons-material/OpenInFull'
import ArrowBack from '@mui/icons-material/ArrowBack'
import ArrowForward from '@mui/icons-material/ArrowForward'
import Close from '@mui/icons-material/Close'
import { StudyArtboard } from './StudyArtboard'
import {
  numberLabel,
  type Project,
  type Presentation,
  type Media,
  type Topic,
} from './presentation'
import styles from './ProjectShowcase.module.css'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

type ViewerImage = {
  animated?: boolean
  src: string | Media['image']
  caption: string
  alt: string
}
type ViewerSelection =
  | { kind: 'screens'; index: number }
  | { kind: 'diagram'; index: number }
  | { kind: 'study'; topicIndex: number }

function Viewer({
  images,
  index,
  still,
  toggle,
  onDismiss,
}: {
  images: ViewerImage[]
  index: number
  still: boolean
  toggle: () => void
  onDismiss: () => void
}) {
  const labels = useWorkspaceLabels()
  const { locale } = useLocale()
  const dialog = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState(index)
  const selected = images[active]
  const numberFormat = new Intl.NumberFormat(locale)
  useLayoutEffect(() => {
    const viewer = dialog.current!
    viewer.showModal()
    return () => viewer.close()
  }, [])
  function dismiss() {
    const viewer = dialog.current
    const close = () => {
      viewer?.close()
      onDismiss()
    }
    if (!viewer || reduced()) {
      close()
      return
    }
    if (viewer.dataset.closing) return
    viewer.dataset.closing = ''
    viewer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140,
      fill: 'forwards',
    }).onfinish = close
  }
  function move(delta: number) {
    setActive((i) => (i + delta + images.length) % images.length)
  }
  function keys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Tab') {
      const buttons = event.currentTarget.querySelectorAll('button')
      const first = buttons[0],
        last = buttons[buttons.length - 1]
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const target = event.shiftKey ? last : first
        target.focus()
      }
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const direction =
        getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
      event.preventDefault()
      move(event.key === 'ArrowRight' ? direction : -direction)
    }
  }
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
      aria-labelledby="viewer-title"
      onKeyDown={keys}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
    >
      <header>
        <h2 id="viewer-title">{selected.caption}</h2>
        {selected.animated && <DiagramToggle still={still} toggle={toggle} />}
        <button aria-label={labels.close} onClick={dismiss}>
          <Close />
        </button>
      </header>
      {typeof selected.src === 'string' ? (
        <figure className={styles.viewerMedia}>
          <Image
            key={active}
            src={selected.src}
            alt={selected.alt}
            loading="eager"
            fill
          />
        </figure>
      ) : (
        <Image
          key={active}
          src={selected.src}
          alt={selected.alt}
          loading="eager"
        />
      )}
      {images.length > 1 && (
        <div>
          <button aria-label={labels.previousImage} onClick={() => move(-1)}>
            {locale === 'fa' ? <ArrowForward /> : <ArrowBack />}
          </button>
          <span role="status">
            {numberFormat.format(active + 1)} /{' '}
            {numberFormat.format(images.length)}
          </span>
          <button aria-label={labels.nextImage} onClick={() => move(1)}>
            {locale === 'fa' ? <ArrowBack /> : <ArrowForward />}
          </button>
        </div>
      )}
    </dialog>
  )
}

function Visual({
  visual,
  media,
  description,
  topicIndex,
  inspect,
}: {
  visual: Topic['visual']
  media: Media[]
  description: string
  topicIndex: number
  inspect: (selection: ViewerSelection, button: HTMLButtonElement) => void
}) {
  const labels = useWorkspaceLabels()
  if (visual.kind === 'screens')
    return (
      <div
        className={
          visual.indices.length > 1 ? styles.comparison : styles.single
        }
      >
        {visual.indices.map((i) => {
          const item = media[i]
          return (
            <button
              key={i}
              className={styles.preview}
              aria-label={labels.inspect(item.label)}
              aria-haspopup="dialog"
              onClick={(e) =>
                inspect({ kind: 'screens', index: i }, e.currentTarget)
              }
            >
              <Image src={item.preview} alt={item.alt} loading="eager" />
              <span>
                <OpenInFull />
              </span>
            </button>
          )
        })}
      </div>
    )
  if (visual.kind === 'identity')
    return (
      <div className={styles.identity}>
        <Image src={visual.logo} alt={visual.alt} loading="eager" />
        <ul>
          {visual.palette.map((color) => (
            <li key={color.hex}>
              <i style={{ background: color.hex }} />
              <span>{color.name}</span>
              <b>{color.hex}</b>
            </li>
          ))}
        </ul>
      </div>
    )
  if (visual.kind === 'engineering')
    return (
      <div className={styles.engineering}>
        <ul>
          {visual.stack.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        {visual.highlights.map((item) => (
          <div key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    )
  if (visual.kind === 'study')
    return (
      <StudyArtboard
        visual={visual}
        inspect={(event) => {
          const { src, format } = visual.media
          if (src && format !== 'video')
            inspect({ kind: 'study', topicIndex }, event.currentTarget)
        }}
      />
    )
  return (
    <div className={styles.brief}>
      <p>{description}</p>
      <ul>
        {visual.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export function ProjectShowcase({
  project,
  presentation,
}: {
  project: Project
  presentation: Presentation
}) {
  const labels = useWorkspaceLabels()
  const { locale } = useLocale()
  const localized =
    locale === 'fa'
      ? localizePresentation(project.slug, presentation)
      : presentation
  const projectCopy = locale === 'fa' ? projectsFa[project.slug] : project
  const { topics, media = [] } = localized
  const [selection, setSelection] = useState({ index: 0, animated: false })
  const active = selection.index
  const [selected, setSelected] = useState<ViewerSelection | null>(null)
  const container = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const outgoing = useRef<Animation | null>(null)
  const pendingTopic = useRef<number | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const topic = topics[active]
  const [still, setStill] = useState(false)
  const diagram = topic.diagram
  const diagrams = topics.filter((item) => item.diagram)
  const [category, scope] = projectCopy.category.split(' · ')
  let viewerImages: ViewerImage[] = []
  let viewerIndex = 0
  if (selected?.kind === 'screens') {
    viewerImages = media.map(({ image, label, alt }) => ({
      src: image,
      caption: label,
      alt,
    }))
    viewerIndex = selected.index
  } else if (selected?.kind === 'diagram') {
    viewerImages = diagrams.map(({ diagram, caption }) => ({
      src: diagramUrl(diagram!, locale, still),
      caption,
      alt: locale === 'fa' ? (diagram!.altFa ?? diagram!.alt) : diagram!.alt,
      animated: diagram!.diagram === 'animated',
    }))
    viewerIndex = selected.index
  } else if (selected?.kind === 'study') {
    const visual = topics[selected.topicIndex]?.visual
    if (
      visual?.kind === 'study' &&
      visual.media.format !== 'video' &&
      visual.media.src
    ) {
      const { src, caption, alt } = visual.media
      const gallery = 'images' in project ? project.images : []
      const index = gallery.findIndex((image) => image.src === src)
      if (index < 0) {
        viewerImages = [{ src, caption, alt }]
      } else {
        viewerIndex = index
        viewerImages = gallery.map((image) => {
          const label = locale === 'fa' ? (image.altFa ?? image.alt) : image.alt
          return { src: image.src, caption: label, alt: label }
        })
      }
    }
  }

  function updateTopic(index: number) {
    setSelection({ index, animated: true })
  }

  useLayoutEffect(() => {
    return syncDocumentMetadata(
      `${project.title} | Abolfazl Bagheri`,
      projectCopy.description,
    )
  }, [project.title, projectCopy.description])

  useLayoutEffect(() => {
    const node = container.current!
    const shell = node.closest<HTMLElement>('[data-workspace]')!
    const first = !shell.hasAttribute('data-entered')
    shell.dataset.entered = ''
    const animations: Animation[] = []
    if (!reduced()) {
      node
        .querySelectorAll<HTMLElement>('[data-reveal]')
        .forEach((el, index) => {
          const delay = first ? [350, 480, 550, 630, 790][index] : index * 28
          const title = el.hasAttribute('data-title')
          animations.push(
            el.animate(
              [
                {
                  transform: title ? 'translateY(90%)' : 'translateY(18px)',
                  opacity: title ? 1 : 0,
                },
                { transform: 'translateY(0)', opacity: 1 },
              ],
              {
                delay,
                duration: first ? 360 : 250,
                easing: 'cubic-bezier(.2,.7,.25,1)',
                fill: 'backwards',
              },
            ),
          )
        })
    }
    return () => {
      animations.forEach((animation) => animation.cancel())
      outgoing.current?.cancel()
    }
  }, [])

  useLayoutEffect(() => {
    outgoing.current?.cancel()
    outgoing.current = null
  }, [active])

  useLayoutEffect(() => {
    const pending = pendingTopic.current
    outgoing.current?.cancel()
    outgoing.current = null
    pendingTopic.current = null
    if (pending !== null) updateTopic(pending)
  }, [locale])

  function select(index: number) {
    outgoing.current?.cancel()
    outgoing.current = null
    pendingTopic.current = null
    if (active === index) return
    if (reduced() || !frame.current) {
      updateTopic(index)
      return
    }
    pendingTopic.current = index
    const exit = frame.current.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0.25, transform: 'translateY(-8px)' },
      ],
      { duration: 85, easing: 'ease-in', fill: 'forwards' },
    )
    outgoing.current = exit
    exit.onfinish = () => {
      if (outgoing.current === exit) {
        // Keep the exit composited until React commits the incoming topic.
        // The layout effect for `active` then cancels it before the next paint.
        pendingTopic.current = null
        updateTopic(index)
      }
    }
  }

  const topicVisual = (
    <Visual
      visual={topic.visual}
      media={media}
      description={projectCopy.description}
      topicIndex={active}
      inspect={(mediaSelection, button) => {
        opener.current = button
        setSelected(mediaSelection)
      }}
    />
  )
  return (
    <article
      className={styles.project}
      ref={container}
      lang={locale}
      data-project={project.slug}
      data-topic-motion={selection.animated || undefined}
    >
      <div className={styles.crumb} data-reveal>
        {labels.projects}
        <span>/</span>
        <strong>{project.title}</strong>
      </div>
      <header className={styles.heading}>
        <div>
          <p className={styles.category}>{localized.category ?? category}</p>
          <div className={styles.mask}>
            <h1 data-title data-reveal>
              {project.title}
              <span aria-hidden="true">.</span>
            </h1>
          </div>
        </div>
        <div className={styles.scope}>
          <p>{localized.scope ?? scope}</p>
          {'endDate' in project && (
            <p>
              {locale === 'fa' ? 'تاریخ پایان' : 'Completed'}{' '}
              <time dateTime={project.endDate}>
                {new Intl.DateTimeFormat(
                  locale === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US',
                  { dateStyle: 'long', timeZone: 'UTC' },
                ).format(new Date(project.endDate))}
              </time>
            </p>
          )}
        </div>
      </header>
      <div className={styles.content}>
        <section
          className={styles.index}
          data-reveal
          aria-labelledby="index-title"
        >
          <h2 id="index-title">{labels.index}</h2>
          <div className={styles.topics}>
            <div
              className={styles.topicMarker}
              style={{ transform: 'translateY(' + active * 100 + '%)' }}
            />
            {topics.map((item, index) => (
              <button
                key={index}
                aria-pressed={active === index}
                onClick={() => select(index)}
              >
                <span aria-hidden="true">{numberLabel(index + 1, locale)}</span>
                {item.title}
              </button>
            ))}
          </div>
        </section>
        <section
          className={styles.inspector}
          data-reveal
          aria-labelledby="inspector-title"
        >
          <div className={styles.caption}>
            <h2 id="inspector-title">{labels.inspector}</h2>
            <span>{topic.caption}</span>
            {diagram?.diagram === 'animated' && (
              <DiagramToggle still={still} toggle={() => setStill(!still)} />
            )}
          </div>
          <div
            className={styles.frame}
            ref={frame}
            data-study-frame={
              !!diagram || topic.visual.kind === 'study' || undefined
            }
          >
            <div
              className={styles.visual}
              key={active}
              data-visual={topic.visual.kind}
            >
              {diagram && (
                <button
                  type="button"
                  className={styles.preview}
                  aria-label={labels.inspect(topic.caption)}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    opener.current = event.currentTarget
                    setSelected({
                      kind: 'diagram',
                      index: diagrams.indexOf(topic),
                    })
                  }}
                >
                  <Image
                    src={diagramUrl(diagram, locale, still || !!selected)}
                    width={diagram.width}
                    height={diagram.height}
                    alt={
                      locale === 'fa'
                        ? (diagram.altFa ?? diagram.alt)
                        : diagram.alt
                    }
                  />
                  <span>
                    <OpenInFull />
                  </span>
                </button>
              )}
              {diagram ? (
                <details className={styles.diagramDetails}>
                  <summary>
                    {locale === 'fa' ? 'جزئیات فنی' : 'Technical details'}
                  </summary>
                  {topicVisual}
                </details>
              ) : (
                topicVisual
              )}
            </div>
          </div>
        </section>
        <section
          className={styles.note}
          data-reveal
          aria-labelledby="note-title"
        >
          <h2 id="note-title">{labels.note}</h2>
          <div aria-live="polite">
            <p key={active}>{topic.note}</p>
          </div>
        </section>
      </div>
      {selected !== null && viewerImages.length > 0 && (
        <Viewer
          images={viewerImages}
          still={still}
          toggle={() => setStill(!still)}
          index={viewerIndex}
          onDismiss={() => {
            setSelected(null)
            opener.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </article>
  )
}
