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

function publishActiveProject(
  projectsSection: HTMLElement,
  slug: ProjectSlug | null,
) {
  if (activeProject === slug) return
  if (slug) projectsSection.dataset.activeProject = slug
  else delete projectsSection.dataset.activeProject

  activeProject = slug
  subscribers.forEach((listener) => listener())
}

const surfaceStart = 0.49
const surfaceEnd = 0.7

export function createProjectsScene(
  gsap: typeof Gsap,
  scenes: ReturnType<typeof createHomeScenes>,
  initialHash: string,
) {
  const main = document.querySelector<HTMLElement>('main')
  const hero = main?.querySelector('#home')
  const light = main?.querySelector<HTMLElement>('[data-ambient-light]')
  const surface = main?.querySelector<HTMLElement>('[data-projects-surface]')
  const track = main?.querySelector<HTMLElement>('[data-projects-track]')
  const section = track?.querySelector<HTMLElement>('#projects')
  const about = main?.querySelector<HTMLElement>('#about')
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
  const context = gsap.context(() => {}, main)
  const restore = () => {
    context.revert()
    surface.style.removeProperty('opacity')
    delete main.dataset.projectsScene
    delete main.dataset.projectsCovered
    delete main.dataset.projectsTone
    track.classList.remove('pin-spacer', 'pin-spacer-home:projects-pin')
    publishActiveProject(section, null)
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
        end: () => `+=${window.innerHeight * 0.32 * projects.length}`,
      })

      const render = (scene: ScrollTrigger) => {
        const scroll = scene.scroll()
        const entered = clamp(0, 1, normalize(scene.start, pin.start, scroll))
        const exited = clamp(0, 1, normalize(pin.end, scene.end, scroll))
        const cover = clamp(0, 1, normalize(surfaceStart, surfaceEnd, entered))
        const opacity = cover * (1 - exited)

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
          progress >= 0 && progress < 1
            ? projects[Math.floor(progress * projects.length)]
            : undefined
        publishActiveProject(section, project?.slug ?? null)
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
      } else if (preserveAboutAnchor) {
        const shift = about.getBoundingClientRect().top - aboutTop
        window.scrollTo({ top: window.scrollY + shift, behavior: 'instant' })
      }
      render(sequence)
    })
  } catch (error) {
    restore()
    throw error
  }

  return restore
}
