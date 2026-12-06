import type { gsap as Gsap } from 'gsap'
import { scrollConfig } from './scrollConfig'
import type { createHomeScenes } from './scrollScenes'

/** Called only after the intro releases the ambient layer. */
export function createLightTransition(
  gsap: typeof Gsap,
  scenes: ReturnType<typeof createHomeScenes>,
) {
  const main = document.querySelector<HTMLElement>('main')
  const hero = main?.querySelector<HTMLElement>('#home')
  const light = main?.querySelector<HTMLElement>('[data-ambient-light]')
  const work = main?.querySelectorAll<HTMLElement>('#projects, #about')
  const departure = hero?.querySelectorAll<HTMLElement>(
    '[data-light-departure], [data-intro-portrait]',
  )
  if (!main || !hero || !light || !departure?.length || !work?.length)
    throw new Error('Missing light transition targets')
  const config = scrollConfig.light
  const textColor = (color: string) => ({
    color,
    '--text-primary': color,
    '--text-secondary': color,
    '--text-muted': color,
    '--accent': color,
  })
  const context = gsap.context(() => {}, main)
  try {
    context.add(() => {
      const timeline = gsap.timeline({
        paused: true,
        defaults: { ease: config.ease },
      })
      timeline
        .to(
          light,
          {
            '--light-scale': config.expansionScale,
            '--light-radius': config.finalRadius,
            duration: config.colorStart,
          },
          0,
        )
        .to(
          departure,
          {
            autoAlpha: 0,
            y: config.departureY,
            duration: config.departureDuration,
          },
          config.departureStart,
        )
        .to(
          light,
          {
            '--light-color': config.finalColor,
            '--light-intensity': config.finalIntensity,
            duration: config.colorDuration,
          },
          config.colorStart,
        )
        .to(
          light,
          {
            '--light-scale': config.finalScale,
            '--light-core': config.finalCore,
            duration: 1 - config.colorStart,
          },
          config.colorStart,
        )
        .to(
          work,
          {
            ...textColor(config.contrastLight),
            duration: config.contrastReady - config.contrastStart,
          },
          config.contrastStart,
        )
        // Crossing continuously between light and dark ink would match the
        // background mid-scrub. Switch polarity while there is contrast.
        .set(work, textColor(config.contrastDark), config.contrastSwitch)
        .to(
          work,
          {
            color: config.foreground,
            '--text-primary': config.foreground,
            '--text-secondary': config.secondary,
            '--text-muted': config.muted,
            '--accent': config.accent,
            duration:
              config.colorStart + config.colorDuration - config.paletteStart,
          },
          config.paletteStart,
        )
        .to(
          work,
          {
            '--border': config.border,
            duration:
              config.colorStart + config.colorDuration - config.contrastReady,
          },
          config.contrastReady,
        )
      scenes.register('light-transition', {
        trigger: hero,
        start: config.start,
        end: config.end,
        scrub: config.scrub,
        animation: timeline,
      })
    })
  } catch (error) {
    context.revert()
    throw error
  }
  main.dataset.lightPreview = 'active'
  return () => {
    context.revert()
    delete main.dataset.lightPreview
  }
}
