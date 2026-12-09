'use client'

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CenterFocusWeakIcon from '@mui/icons-material/CenterFocusWeak'
import CloseIcon from '@mui/icons-material/Close'
import RemoveIcon from '@mui/icons-material/Remove'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { showcaseLabels as labels, type ShowcaseImage } from './presentation'
import {
  connectWorkspaceCamera,
  reducedMotionMedia,
  workspaceMedia,
  type CameraAction,
} from './workspaceCamera'
import styles from './ProjectShowcase.module.css'

gsap.registerPlugin(useGSAP)

function imageOffset(source: DOMRect, destination: DOMRect) {
  return {
    x: source.x + source.width / 2 - destination.x - destination.width / 2,
    y: source.y + source.height / 2 - destination.y - destination.height / 2,
    scale: source.width / destination.width,
  }
}

export function ShowcaseInteractions({
  children,
  media,
  navigation,
  arranged,
}: {
  children: ReactNode
  media: readonly ShowcaseImage[]
  navigation?: ReactNode
  arranged: boolean
}) {
  const root = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const zoom = useRef<HTMLOutputElement>(null)
  const camera = useRef<ReturnType<typeof connectWorkspaceCamera> | null>(null)
  const entrance = useRef<gsap.core.Timeline>(null)
  const departure = useRef<gsap.core.Tween>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewerFrame = useRef<HTMLDivElement>(null)
  const viewerChrome = useRef<HTMLDivElement>(null)
  const viewerScrim = useRef<HTMLDivElement>(null)
  const inspection = useRef<gsap.core.Timeline>(null)
  const opener = useRef<HTMLAnchorElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const selected = index === null ? undefined : media[index]
  const router = useRouter()
  const finishEntrance = () => entrance.current?.progress(1)

  useGSAP(
    () => {
      if (arranged && viewport.current && board.current && zoom.current) {
        camera.current = connectWorkspaceCamera(
          viewport.current,
          board.current,
          zoom.current,
          finishEntrance,
        )
      }

      const motion = gsap.matchMedia()
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        const find = gsap.utils.selector(root)
        const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
        entrance.current = timeline

        function reveal(selector: string, from: gsap.TweenVars, time: number) {
          const elements = find(selector)
          if (elements.length)
            timeline.from(
              elements,
              { ...from, clearProps: 'transform,opacity,filter,clipPath' },
              time,
            )
        }

        reveal('[data-board-dots]', { opacity: 0, duration: 0.62 }, 0)
        reveal('[data-board-nav]', { y: -22, opacity: 0, duration: 0.48 }, 0.1)
        timeline.fromTo(
          find('[data-board-title]'),
          { y: 58, clipPath: 'inset(-0.2em -0.15em 100% -0.15em)' },
          {
            y: 0,
            clipPath: 'inset(-0.2em -0.15em -0.2em -0.15em)',
            duration: 0.76,
            clearProps: 'transform,clipPath',
          },
          0.23,
        )
        reveal(
          '[data-board-intro]',
          {
            y: 14,
            opacity: 0,
            filter: 'blur(5px)',
            duration: 0.52,
            stagger: 0.07,
          },
          0.39,
        )
        if (arranged && matchMedia(workspaceMedia).matches) {
          reveal(
            '[data-board-stage]',
            { scale: 1.12, y: 17, duration: 1.15 },
            0.25,
          )
        }
        reveal(
          '[data-board-module="lead"]',
          { x: -72, y: 44, opacity: 0, filter: 'blur(7px)', duration: 0.78 },
          0.43,
        )
        reveal(
          '[data-board-module="companion"]',
          { x: 52, y: -48, opacity: 0, filter: 'blur(7px)', duration: 0.7 },
          0.56,
        )
        reveal(
          '[data-board-module="detail"]',
          { x: 64, y: 38, opacity: 0, filter: 'blur(7px)', duration: 0.65 },
          0.72,
        )
        reveal(
          '[data-board-module="identity"], [data-board-module="notes"], [data-board-module="extra"]',
          {
            y: 28,
            opacity: 0,
            filter: 'blur(6px)',
            duration: 0.52,
            stagger: 0.065,
          },
          0.88,
        )
        reveal(
          '[data-board-marker], [data-board-controls]',
          {
            y: 11,
            opacity: 0,
            duration: 0.36,
            stagger: { amount: 0.16 },
          },
          1.16,
        )

        return () => {
          entrance.current = null
        }
      })

      return () => {
        motion.revert()
        camera.current?.dispose()
        departure.current?.kill()
        inspection.current?.kill()
      }
    },
    { scope: root },
  )

  function animateToProject(href: string) {
    if (!board.current || matchMedia(reducedMotionMedia).matches) {
      router.push(href)
      return
    }
    if (departure.current?.isActive()) return

    finishEntrance()
    departure.current = gsap.fromTo(
      stage.current,
      { opacity: 1, scale: 1 },
      {
        opacity: 0,
        scale: 0.975,
        y: 14,
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => router.push(href),
      },
    )
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return
    const navigationLink = event.target.closest<HTMLAnchorElement>(
      'a[data-project-nav]',
    )
    if (navigationLink?.dataset.projectNav) {
      event.preventDefault()
      animateToProject(navigationLink.dataset.projectNav)
      return
    }

    const link = event.target.closest<HTMLAnchorElement>(
      'a[data-inspect-image]',
    )
    if (!link || !dialog.current || dialog.current.open) return
    const imageIndex = Number(link.dataset.inspectImage)
    if (!media[imageIndex]) return

    event.preventDefault()
    finishEntrance()
    opener.current = link
    const source = link.querySelector('img')?.getBoundingClientRect()
    flushSync(() => setIndex(imageIndex))
    dialog.current.showModal()
    if (root.current) root.current.dataset.inspecting = ''

    const frame = viewerFrame.current
    if (!source || !frame || matchMedia(reducedMotionMedia).matches) return
    const destination = frame.getBoundingClientRect()
    inspection.current = gsap
      .timeline({ defaults: { ease: 'power3.inOut' } })
      .from(
        viewerScrim.current,
        { opacity: 0, duration: 0.38, clearProps: 'opacity' },
        0,
      )
      .from(
        viewerChrome.current,
        { opacity: 0, duration: 0.24, clearProps: 'opacity' },
        0.17,
      )
      .from(
        frame,
        {
          ...imageOffset(source, destination),
          duration: 0.46,
          clearProps: 'transform',
        },
        0,
      )
  }

  function dismissImage() {
    const viewer = dialog.current
    const frame = viewerFrame.current
    if (!viewer?.open || viewer.dataset.closing) return
    if (!frame || matchMedia(reducedMotionMedia).matches) {
      viewer.close()
      return
    }

    viewer.dataset.closing = 'true'
    inspection.current?.progress(1)
    if (root.current) delete root.current.dataset.inspecting
    const source = opener.current?.querySelector('img')?.getBoundingClientRect()
    const canReturnToImage =
      source && Number(opener.current?.dataset.inspectImage) === index
    inspection.current = gsap
      .timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => viewer.close(),
      })
      .to(viewerChrome.current, { opacity: 0, duration: 0.17 }, 0)
      .to(viewerScrim.current, { opacity: 0, duration: 0.3 }, 0)
      .to(
        frame,
        {
          ...(canReturnToImage
            ? imageOffset(source, frame.getBoundingClientRect())
            : { scale: 0.95, opacity: 0 }),
          duration: 0.33,
        },
        0,
      )
  }

  function closeImage() {
    inspection.current?.kill()
    gsap.set([viewerFrame.current, viewerChrome.current, viewerScrim.current], {
      clearProps: 'transform,opacity',
    })
    if (dialog.current) delete dialog.current.dataset.closing
    if (root.current) delete root.current.dataset.inspecting
    setIndex(null)
    if (opener.current) {
      if (camera.current) camera.current.restoreFocus(opener.current)
      else opener.current.focus({ preventScroll: true })
    }
    opener.current = null
  }

  function moveImage(step: number) {
    if (dialog.current?.dataset.closing) return
    inspection.current?.progress(1)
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
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault()
          const target = event.shiftKey ? last : first
          target.focus()
        }
      } else if (
        media.length > 1 &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      ) {
        const direction = getComputedStyle(viewer).direction === 'rtl' ? -1 : 1
        event.preventDefault()
        moveImage(event.key === 'ArrowRight' ? direction : -direction)
      }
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

  function changeView(action: CameraAction) {
    if (action === 'reset') {
      root.current
        ?.querySelectorAll<HTMLDetailsElement>('[data-project-note][open]')
        .forEach((note) => {
          note.open = false
        })
    }
    camera.current?.command(action)
  }

  return (
    <main
      className={styles.page}
      data-workspace={arranged ? '' : undefined}
      ref={root}
      onClickCapture={handleClick}
      onKeyDown={handleKeys}
    >
      {navigation}
      <section
        className={styles.viewport}
        ref={viewport}
        aria-label={labels.artboard}
      >
        <div className={styles.dotField} data-board-dots aria-hidden="true" />
        <div className={styles.board} ref={board}>
          <div className={styles.stage} ref={stage} data-board-stage>
            {children}
          </div>
        </div>
        {arranged && (
          <div className={styles.controls} data-board-controls>
            <p className={styles.panHint}>{labels.panHint}</p>
            <span className={styles.visuallyHidden} id="workspace-keys">
              {labels.keyboardHint}
            </span>
            <div
              className={styles.toolbar}
              role="group"
              aria-label={labels.toolbar}
            >
              <button
                type="button"
                onClick={() => changeView('out')}
                aria-label={labels.zoomOut}
                title={labels.zoomOut}
              >
                <RemoveIcon />
              </button>
              <output ref={zoom} aria-label={labels.zoom}>
                100%
              </output>
              <button
                type="button"
                onClick={() => changeView('in')}
                aria-label={labels.zoomIn}
                title={labels.zoomIn}
              >
                <AddIcon />
              </button>
              <span className={styles.toolbarDivider} aria-hidden="true" />
              <button
                type="button"
                onClick={() => changeView('fit')}
                aria-label={labels.fit}
                title={labels.fit}
              >
                <CenterFocusWeakIcon />
                <span>Fit</span>
              </button>
              <button
                type="button"
                onClick={() => changeView('reset')}
                aria-label={labels.reset}
                title={labels.reset}
              >
                <RestartAltIcon />
              </button>
            </div>
          </div>
        )}
      </section>
      {media.length > 0 && (
        <dialog
          ref={dialog}
          className={styles.viewer}
          aria-labelledby="image-viewer-title"
          onCancel={(event) => {
            event.preventDefault()
            dismissImage()
          }}
          onClose={closeImage}
        >
          <div
            className={styles.viewerScrim}
            ref={viewerScrim}
            aria-hidden="true"
          />
          <div className={styles.viewerChrome} ref={viewerChrome}>
            <div className={styles.viewerHeader}>
              <h2 id="image-viewer-title">{selected?.label}</h2>
              <button
                type="button"
                className={styles.viewerButton}
                aria-label={labels.close}
                onClick={dismissImage}
              >
                <CloseIcon />
              </button>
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
          </div>
          <div className={styles.viewerStage}>
            <div
              ref={viewerFrame}
              className={styles.viewerFrame}
              style={
                selected &&
                ({
                  '--viewer-ratio':
                    selected.image.width / selected.image.height,
                } as CSSProperties)
              }
            >
              {selected && (
                <Image
                  src={selected.image}
                  alt={selected.alt}
                  loading="eager"
                />
              )}
            </div>
          </div>
        </dialog>
      )}
    </main>
  )
}
