import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'

const pinMedia = '(min-width: 1024px) and (min-height: 760px)'
export const experienceChapterEvent = 'experiencechapterchange'

export function createExperienceScene(
  gsap: typeof Gsap,
  plugin: typeof ScrollTrigger,
  initialHash: string,
  setScroll: (top: number, refresh?: boolean) => void = (top) =>
    window.scrollTo({ top, behavior: 'instant' }),
) {
  const track = document.querySelector<HTMLElement>('[data-experience-track]')
  const chapters = track?.querySelectorAll('[data-experience-chapter]')
  const entranceParts = track?.querySelectorAll(
    '[data-experience-heading], [data-experience-composition], [data-experience-progress]',
  )
  if (!track || !chapters?.length || !entranceParts?.length) return

  const media = matchMedia(pinMedia)
  let context: ReturnType<typeof gsap.context> | undefined
  let select: ((index: number, refresh?: boolean) => void) | undefined
  let finishEntrance: (() => void) | undefined
  let lastPublished: number | null = null
  let hash = initialHash
  let disposed = false

  const publish = (index: number | null) => {
    if (lastPublished === index) return
    lastPublished = index
    track.dispatchEvent(
      new CustomEvent(experienceChapterEvent, { detail: index }),
    )
  }

  const disable = () => {
    context?.revert()
    context = undefined
    select = undefined
    finishEntrance = undefined
    delete track.dataset.experienceMotion
    delete track.dataset.experienceEnhanced
    publish(null)
  }

  const configure = () => {
    if (disposed) return
    if (!media.matches) {
      disable()
      return
    }

    // Measure the composition even when the longest chapter is inactive.
    // The grid keeps every chapter in the same slot and reserves its height.
    if (context && track.scrollHeight <= window.innerHeight + 1) return
    disable()
    track.dataset.experienceEnhanced = ''
    if (track.scrollHeight > window.innerHeight + 1) {
      disable()
      return
    }

    context = gsap.context(() => {}, track)
    try {
      context.add(() => {
        const reveal = gsap.timeline({
          paused: true,
          onComplete: () => {
            track.dataset.experienceMotion = ''
          },
        })
        if (track.getBoundingClientRect().top > window.innerHeight * 0.8) {
          reveal.fromTo(
            entranceParts,
            {
              opacity: 0,
              y: 12,
              filter: 'blur(4px)',
              clipPath: 'inset(15% -8px -8px)',
            },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              clipPath: 'inset(-8px)',
              duration: 0.34,
              stagger: 0.07,
              ease: 'power2.out',
              clearProps: 'opacity,transform,filter,clipPath',
            },
          )
          plugin.create({
            id: 'home:experience-entrance',
            trigger: track,
            start: 'top 78%',
            once: true,
            onEnter: () => reveal.play(),
          })
        } else {
          track.dataset.experienceMotion = ''
        }
        finishEntrance = () => {
          reveal.progress(1)
        }

        const syncChapter = ({ progress }: ScrollTrigger) => {
          publish(
            Math.min(
              chapters.length - 1,
              Math.floor(progress * chapters.length),
            ),
          )
        }
        const pin = plugin.create({
          id: 'home:experience-pin',
          trigger: track,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * 0.66 * chapters.length}`,
          refreshPriority: -1,
          onUpdate: syncChapter,
          onRefresh: syncChapter,
        })
        syncChapter(pin)

        select = (index, refresh) => {
          finishEntrance?.()
          // Jump with the current scroll owner. There is no tween or inertia
          // left to compete with the visitor's next wheel or keyboard input.
          const progress = (index + 0.5) / chapters.length
          setScroll(pin.start + progress * (pin.end - pin.start), refresh)
          plugin.update()
        }

        const target = Array.from(chapters).findIndex(
          ({ id }) => hash === `#${id}`,
        )
        if (target >= 0) {
          select(target, true)
        } else if (hash === '#experience' || hash === '#about') {
          const anchor = document.getElementById(hash.slice(1))
          if (anchor)
            setScroll(window.scrollY + anchor.getBoundingClientRect().top, true)
          plugin.update()
        }
        hash = ''
      })
    } catch {
      disable()
    }
  }

  const onSelect = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLElement>(
      '[data-experience-index]',
    )
    if (
      !select ||
      !link ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    event.preventDefault()
    // Lenis handles hash links on window, including prevented clicks.
    event.stopPropagation()
    select(Number(link.dataset.experienceIndex))
  }
  const onFocus = () => finishEntrance?.()

  configure()
  track.addEventListener('click', onSelect)
  track.addEventListener('focusin', onFocus)
  window.addEventListener('resize', configure)
  void document.fonts?.ready.then(configure).catch(() => undefined)
  return () => {
    disposed = true
    track.removeEventListener('click', onSelect)
    track.removeEventListener('focusin', onFocus)
    window.removeEventListener('resize', configure)
    disable()
  }
}
