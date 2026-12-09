'use client'

import {
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type KeyboardEvent,
} from 'react'
import Image from 'next/image'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CloseIcon from '@mui/icons-material/Close'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { showcaseLabels as labels, type ShowcaseImage } from './presentation'
import styles from './ProjectShowcase.module.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function ShowcaseInteractions({
  children,
  media,
}: {
  children: ReactNode
  media: readonly ShowcaseImage[]
}) {
  const root = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLAnchorElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const selected = index === null ? undefined : media[index]

  useGSAP(
    () => {
      const motion = gsap.matchMedia()
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        const find = gsap.utils.selector(root)
        const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
        timeline
          .from(find('[data-showcase-meta]'), {
            y: 9,
            opacity: 0,
            filter: 'blur(3px)',
            duration: 0.28,
            stagger: 0.03,
            clearProps: 'transform,opacity,filter',
          })
          .from(
            find('[data-showcase-title]'),
            {
              clipPath: 'inset(0 0 100% 0)',
              y: 14,
              duration: 0.52,
              clearProps: 'clipPath,transform',
            },
            0.1,
          )

        const dots = find('[data-showcase-dots]')
        const primary = find('[data-showcase-module="primary"]')
        const supporting = find('[data-showcase-module="support"]')
        const details = find('[data-showcase-details]')[0]

        if (dots.length)
          timeline.from(dots, { opacity: 0, duration: 0.45 }, 0.25)
        if (primary.length)
          timeline.from(
            primary,
            {
              clipPath: 'inset(0 0 100% 0)',
              duration: 0.56,
              clearProps: 'clipPath',
            },
            0.36,
          )
        if (supporting.length)
          timeline.from(
            supporting,
            {
              y: 15,
              opacity: 0,
              filter: 'blur(4px)',
              duration: 0.42,
              stagger: 0.06,
              clearProps: 'transform,opacity,filter',
            },
            0.53,
          )
        if (details)
          gsap.from(details, {
            y: 14,
            opacity: 0,
            duration: 0.42,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: details, start: 'top 96%', once: true },
          })
      })
      return () => motion.revert()
    },
    { scope: root },
  )

  function openImage(event: MouseEvent<HTMLElement>) {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return
    const link = event.target.closest<HTMLAnchorElement>(
      'a[data-inspect-image]',
    )
    if (!link || !dialog.current || dialog.current.open) return

    const imageIndex = Number(link.dataset.inspectImage)
    if (!media[imageIndex]) return

    event.preventDefault()
    opener.current = link
    setIndex(imageIndex)
    dialog.current.showModal()
  }

  function closeImage() {
    setIndex(null)
    opener.current?.focus({ preventScroll: true })
    opener.current = null
  }

  function moveImage(step: number) {
    setIndex((current) =>
      current === null
        ? current
        : (current + step + media.length) % media.length,
    )
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    const viewer = dialog.current
    if (viewer?.open) {
      if (event.key === 'Tab') {
        const buttons = viewer.querySelectorAll('button')
        const first = buttons[0]
        const last = buttons[buttons.length - 1]
        const boundary = event.shiftKey ? first : last
        if (event.target === boundary) {
          event.preventDefault()
          const destination = event.shiftKey ? last : first
          destination.focus()
        }
        return
      }

      if (
        media.length < 2 ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return
      const direction = getComputedStyle(viewer).direction === 'rtl' ? -1 : 1
      event.preventDefault()
      moveImage(event.key === 'ArrowRight' ? direction : -direction)
      return
    }

    if (event.key === 'Escape' && event.target instanceof Element) {
      const note = event.target.closest<HTMLDetailsElement>(
        'details[data-project-note][open]',
      )
      if (note) {
        note.open = false
        note.querySelector('summary')?.focus()
      }
    }
  }

  return (
    <main
      className={styles.page}
      ref={root}
      onClick={openImage}
      onKeyDown={handleKeys}
    >
      {children}
      {media.length > 0 && (
        <dialog
          ref={dialog}
          className={styles.viewer}
          aria-labelledby="image-viewer-title"
          onClose={closeImage}
        >
          <div className={styles.viewerHeader}>
            <h2 id="image-viewer-title">{selected?.label}</h2>
            <button
              type="button"
              className={styles.viewerButton}
              aria-label={labels.close}
              onClick={() => dialog.current?.close()}
            >
              <CloseIcon />
            </button>
          </div>
          <div className={styles.viewerStage}>
            {selected && <Image src={selected.image} alt={selected.alt} />}
          </div>
          {media.length > 1 && (
            <div className={styles.viewerControls}>
              <button
                type="button"
                className={styles.viewerButton}
                aria-label={labels.previousImage}
                onClick={() => moveImage(-1)}
              >
                <ArrowBackIcon className={styles.directional} />
              </button>
              <span role="status">
                {index !== null && labels.imageCount(index + 1, media.length)}
              </span>
              <button
                type="button"
                className={styles.viewerButton}
                aria-label={labels.nextImage}
                onClick={() => moveImage(1)}
              >
                <ArrowForwardIcon className={styles.directional} />
              </button>
            </div>
          )}
        </dialog>
      )}
    </main>
  )
}
