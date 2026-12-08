import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '@/data/projects'
import type { createHomeScenes } from './scrollScenes'

export type ProjectSlug = (typeof projects)[number]['slug']

let activeProject: ProjectSlug | null = null
const subscribers = new Set<() => void>()

export function getActiveProject() {
  return activeProject
}

export function subscribeToActiveProject(listener: () => void) {
  subscribers.add(listener)
  return () => {
    subscribers.delete(listener)
  }
}

let navigateToProject: ((slug: ProjectSlug) => void) | undefined

/** One command path: scroll owns desktop selection; the same store owns fallback selection. */
export function selectProject(slug: ProjectSlug) {
  if (navigateToProject) navigateToProject(slug)
  else publishActiveProject(activeProject === slug ? null : slug)
}

export function publishActiveProject(slug: ProjectSlug | null) {
  if (activeProject === slug) return
  const projectsSection = document.querySelector<HTMLElement>('#projects')
  if (projectsSection) {
    const closingPanel = projectsSection.querySelector<HTMLElement>(
      `[data-project-panel="${activeProject}"]`,
    )
    if (closingPanel?.contains(document.activeElement)) {
      closingPanel
        .closest('li')
        ?.querySelector('button')
        ?.focus({ preventScroll: true })
    }
    if (slug) projectsSection.dataset.activeProject = slug
    else delete projectsSection.dataset.activeProject
  }
  activeProject = slug
  subscribers.forEach((listener) => listener())
}

const surfaceStart = 0.49
const surfaceEnd = 0.7

export function createProjectsScene(
  gsap: typeof Gsap,
  scenes: ReturnType<typeof createHomeScenes>,
  initialHash: string,
  setScroll: (top: number, refresh?: boolean) => void = (top) =>
    window.scrollTo({ top, behavior: 'instant' }),
) {
  const main = document.querySelector<HTMLElement>('main')
  const hero = main?.querySelector('#home')
  const light = main?.querySelector<HTMLElement>('[data-ambient-light]')
  const surface = main?.querySelector<HTMLElement>('[data-projects-surface]')
  const track = main?.querySelector<HTMLElement>('[data-projects-track]')
  const section = track?.querySelector<HTMLElement>('#projects')
  const about = main?.querySelector<HTMLElement>('#about')
  const toolkit = main?.querySelector<HTMLElement>('#technology-core')
  const [heading, ...rows] =
    section?.querySelectorAll('[data-projects-reveal]') ?? []
  if (
    !main ||
    !hero ||
    !light ||
    !surface ||
    !track ||
    !section ||
    !about ||
    !heading ||
    rows.length !== projects.length
  )
    return

  const glowIntensity = Number.parseFloat(
    getComputedStyle(light).getPropertyValue('--light-intensity'),
  )
  const aboutTop = about.getBoundingClientRect().top
  const preserveAboutAnchor =
    location.hash === '#about' && aboutTop < window.innerHeight
  const toolkitTop = toolkit?.getBoundingClientRect().top
  const preserveToolkitAnchor =
    location.hash === '#technology-core' &&
    toolkitTop !== undefined &&
    toolkitTop < window.innerHeight
  const context = gsap.context(() => {}, main)
  let navigation: ReturnType<typeof gsap.to> | undefined
  let expectedScroll: number | undefined
  const interrupt = () => {
    navigation?.kill()
    navigation = undefined
    expectedScroll = undefined
  }
  const interruptKey = (event: KeyboardEvent) => {
    if (
      [
        'ArrowDown',
        'ArrowUp',
        'PageDown',
        'PageUp',
        'Home',
        'End',
        ' ',
      ].includes(event.key)
    )
      interrupt()
  }
  const checkExternalScroll = () => {
    if (
      navigation &&
      expectedScroll !== undefined &&
      Math.abs(window.scrollY - expectedScroll) > 3
    )
      interrupt()
  }
  window.addEventListener('scroll', checkExternalScroll, { passive: true })
  window.addEventListener('wheel', interrupt, { passive: true })
  window.addEventListener('touchstart', interrupt, { passive: true })
  window.addEventListener('pointerdown', interrupt, { passive: true })
  window.addEventListener('keydown', interruptKey)
  const restore = () => {
    interrupt()
    navigateToProject = undefined
    window.removeEventListener('scroll', checkExternalScroll)
    window.removeEventListener('wheel', interrupt)
    window.removeEventListener('touchstart', interrupt)
    window.removeEventListener('pointerdown', interrupt)
    window.removeEventListener('keydown', interruptKey)
    context.revert()
    surface.style.removeProperty('opacity')
    delete main.dataset.projectsScene
    delete main.dataset.projectsCovered
    delete main.dataset.projectsTone
    delete main.dataset.projectsRestored
    track.classList.remove('pin-spacer', 'pin-spacer-home:projects-pin')
    publishActiveProject(null)
  }

  try {
    main.dataset.projectsScene = 'active'
    context.add(() => {
      const { clamp, normalize } = gsap.utils
      const arrival = gsap.timeline({ paused: true })
      const masked = { clipPath: 'inset(100% -8px -8px)', y: 16, opacity: 0 }
      const visible = {
        clipPath: 'inset(-8px -8px -8px)',
        y: 0,
        opacity: 1,
        ease: 'power2.out',
      }

      arrival
        .to(
          light,
          {
            '--light-scale': 4,
            '--light-radius': '100%',
            '--light-core': '76%',
            duration: surfaceStart,
            ease: 'power1.inOut',
          },
          0,
        )
        .fromTo(heading, masked, { ...visible, duration: 0.14 }, 0.66)
        .fromTo(
          rows,
          masked,
          { ...visible, duration: 0.106, stagger: 0.058 },
          0.72,
        )

      const pin = scenes.register('projects-pin', {
        trigger: section,
        pin: section,
        pinSpacer: track,
        start: 'top top',
        end: () => `+=${window.innerHeight * 0.85 * projects.length}`,
        onRefreshInit: interrupt,
      })

      navigateToProject = (slug) => {
        interrupt()
        const index = projects.findIndex((project) => project.slug === slug)
        const position = { y: window.scrollY }
        expectedScroll = position.y
        const target =
          pin.start + ((index + 0.5) * (pin.end - pin.start)) / projects.length
        navigation = gsap.to(position, {
          y: target,
          duration: 0.72,
          ease: 'power2.inOut',
          onUpdate: () => {
            // Native scrollbar or script writes can arrive before their scroll event.
            // Check before writing so the next animation frame cannot undo them.
            if (
              expectedScroll !== undefined &&
              Math.abs(window.scrollY - expectedScroll) > 3
            ) {
              interrupt()
              return
            }
            expectedScroll = position.y
            setScroll(position.y)
            scenes.update()
          },
          onComplete: () => {
            navigation = undefined
          },
        })
      }

      const render = (scene: ScrollTrigger) => {
        const scroll = scene.scroll()
        const entered = clamp(0, 1, normalize(scene.start, pin.start, scroll))
        const exited = clamp(0, 1, normalize(pin.end, scene.end, scroll))
        const cover = clamp(0, 1, normalize(surfaceStart, surfaceEnd, entered))
        const opacity = cover * (1 - exited)
        // Full exit, not the earlier text-polarity switch, owns the handoff.
        const restored = String(exited === 1)
        if (main.dataset.projectsRestored !== restored)
          main.dataset.projectsRestored = restored

        arrival.progress(entered)
        main.toggleAttribute('data-projects-covered', entered >= surfaceEnd)
        if (surface.style.opacity !== String(opacity))
          surface.style.opacity = String(opacity)

        // The solid layer crossfades over the fully expanded glow on arrival.
        const green =
          entered < surfaceEnd
            ? glowIntensity + (1 - glowIntensity) * cover
            : opacity
        const tone =
          entered === 0 || (exited > 0 && green < 0.28)
            ? undefined
            : green >= 0.66
              ? 'dark'
              : 'light'
        if (!tone) delete main.dataset.projectsTone
        else if (main.dataset.projectsTone !== tone)
          main.dataset.projectsTone = tone

        // Each project owns one quarter of the pin, including the start of its segment.
        const progress = normalize(pin.start, pin.end, scroll)
        const project =
          progress >= 0 && exited < 1
            ? projects[
                Math.min(
                  projects.length - 1,
                  Math.floor(progress * projects.length),
                )
              ]
            : undefined
        publishActiveProject(project?.slug ?? null)
      }

      const sequence = scenes.register('projects-sequence', {
        trigger: hero,
        start: '45% top',
        end: () => pin.end + about.offsetHeight * 0.85,
        onUpdate: render,
        onRefresh: render,
      })

      // Refreshing a new pin can interrupt the browser's initial smooth hash scroll.
      if (initialHash === '#projects') {
        section.scrollIntoView({ behavior: 'instant' })
      } else if (initialHash === '#about') {
        about.scrollIntoView({ behavior: 'instant' })
      } else if (initialHash === '#technology-core') {
        if (toolkit)
          setScroll(window.scrollY + toolkit.getBoundingClientRect().top, true)
      } else if (preserveAboutAnchor) {
        const shift = about.getBoundingClientRect().top - aboutTop
        window.scrollTo({ top: window.scrollY + shift, behavior: 'instant' })
      } else if (preserveToolkitAnchor && toolkit && toolkitTop !== undefined) {
        const shift = toolkit.getBoundingClientRect().top - toolkitTop
        setScroll(window.scrollY + shift, true)
      }
      render(sequence)
    })
  } catch (error) {
    restore()
    throw error
  }

  return restore
}
