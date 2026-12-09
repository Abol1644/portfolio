'use client'

import { useEffect } from 'react'
import { scrollConfig } from './scrollConfig'
import { createHomeScenes } from './scrollScenes'
import { createLightTransition } from './lightTransition'
import { createProjectsScene } from './projectsScene'
import { createExperienceScene } from '../professional-experience/experienceScene'

/** Home-only enhancement; native scrolling is the default and failure path. */
export function ScrollExperience() {
  useEffect(() => {
    const root = document.documentElement
    const query = new URLSearchParams(location.search)
    const wantsSmooth =
      query.get(scrollConfig.previewParameter) === scrollConfig.previewValue
    const wantsLight =
      query.get(scrollConfig.light.parameter) === scrollConfig.light.value
    const media = matchMedia(scrollConfig.media)
    const projectsHeight = matchMedia(scrollConfig.projectsHeight)
    let disposed = false
    let generation = 0
    let stop: (() => void) | undefined
    const configure = () => {
      const current = ++generation
      stop?.()
      stop = undefined
      delete root.dataset.scrollMode
      if (!media.matches || navigator.maxTouchPoints > 0 || disposed) return
      const wantsProjects = !wantsLight && projectsHeight.matches

      void Promise.all([
        wantsSmooth ? import('lenis').catch(() => null) : Promise.resolve(null),
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
        .then(([lenisModule, { gsap }, { ScrollTrigger }]) => {
          if (disposed || current !== generation || !media.matches) return
          gsap.registerPlugin(ScrollTrigger)
          let lenis: import('lenis').default | undefined
          let frame = 0
          let observer: MutationObserver | undefined
          let active = true
          let tick: ((time: number) => void) | undefined
          let unsubscribe: (() => void) | undefined
          let restoreScene: (() => void) | undefined
          let restoreExperience: (() => void) | undefined
          const wantsToolkitAnchor =
            current === 1 && location.hash === '#technology-core'
          let pendingToolkitAnchor = wantsToolkitAnchor
          const cancelToolkitAnchor = () => {
            pendingToolkitAnchor = false
          }
          if (wantsToolkitAnchor) {
            for (const event of [
              'wheel',
              'touchstart',
              'pointerdown',
              'keydown',
            ])
              window.addEventListener(event, cancelToolkitAnchor, {
                passive: true,
              })
          }
          const scenes = createHomeScenes(ScrollTrigger)
          const refresh = () => {
            if (!active || frame) return
            frame = requestAnimationFrame(() => {
              frame = 0
              if (!active) return
              lenis?.resize()
              ScrollTrigger.refresh()
              // Refresh restores its recorded scroll position. Settle a direct
              // Toolkit anchor once after intro/font layout, using the same
              // scroll owner. Any user input cancels this final correction.
              if (
                pendingToolkitAnchor &&
                !['boot', 'waiting', 'intro'].includes(root.dataset.intro ?? '')
              ) {
                pendingToolkitAnchor = false
                const toolkit = document.getElementById('technology-core')
                if (toolkit) {
                  const top =
                    window.scrollY + toolkit.getBoundingClientRect().top
                  if (lenis)
                    lenis.scrollTo(top, { immediate: true, force: true })
                  else window.scrollTo({ top, behavior: 'instant' })
                  ScrollTrigger.update()
                }
              }
            })
          }
          const cleanup = () => {
            if (!active) return
            active = false
            cancelAnimationFrame(frame)
            observer?.disconnect()
            for (const event of [
              'wheel',
              'touchstart',
              'pointerdown',
              'keydown',
            ])
              window.removeEventListener(event, cancelToolkitAnchor)
            window.removeEventListener('load', refresh)
            if (tick) gsap.ticker.remove(tick)
            unsubscribe?.()
            restoreExperience?.()
            restoreScene?.()
            scenes.dispose()
            lenis?.destroy()
            delete root.dataset.scrollMode
            delete root.dataset.scrollTestProgress
          }
          try {
            if (lenisModule) {
              lenis = new lenisModule.default({
                autoRaf: false,
                lerp: scrollConfig.lerp,
                anchors: true,
                allowNestedScroll: true,
                stopInertiaOnNavigate: true,
              })
              unsubscribe = lenis.on('scroll', () => ScrollTrigger.update())
              tick = (time) => lenis?.raf(time * 1000)
              gsap.ticker.add(tick)
              root.dataset.scrollMode = 'lenis'
            }
            // A non-visual development probe exercises ownership and progress.
            if (
              process.env.NODE_ENV !== 'production' &&
              query.has('scroll-test')
            ) {
              scenes.register('measurement', {
                trigger: document.querySelector('#home'),
                start: 'top top',
                end: 'bottom top',
                onUpdate: (scene) => {
                  root.dataset.scrollTestProgress = scene.progress.toFixed(3)
                },
              })
            }
            const initialHash = current === 1 ? location.hash : ''
            const setScroll = lenis
              ? (top: number, refresh?: boolean) => {
                  if (refresh) lenis?.resize()
                  lenis?.scrollTo(top, { immediate: true, force: true })
                }
              : undefined
            if (wantsProjects) {
              restoreScene = createProjectsScene(
                gsap,
                scenes,
                initialHash,
                setScroll,
              )
            }
            restoreExperience = createExperienceScene(
              gsap,
              ScrollTrigger,
              initialHash,
              setScroll,
            )
            refresh()
            if (document.readyState !== 'complete')
              window.addEventListener('load', refresh, { once: true })
            void document.fonts?.ready.then(refresh).catch(() => undefined)
            const finishIntro = () => {
              const state = root.dataset.intro ?? ''
              if (['boot', 'waiting', 'intro'].includes(state)) return false
              observer?.disconnect()
              if (wantsLight && state !== 'failed') {
                try {
                  restoreScene = createLightTransition(gsap, scenes)
                } catch {
                  restoreScene?.()
                }
              }
              refresh()
              return true
            }
            if ((wantsLight || wantsToolkitAnchor) && !finishIntro()) {
              observer = new MutationObserver(() => {
                finishIntro()
              })
              observer.observe(root, {
                attributes: true,
                attributeFilter: ['data-intro'],
              })
            }
            stop = cleanup
          } catch {
            cleanup()
          }
        })
        .catch(() => {
          // Loading the enhancement must never prevent native scrolling.
        })
    }
    configure()
    media.addEventListener('change', configure)
    if (!wantsLight) projectsHeight.addEventListener('change', configure)
    return () => {
      disposed = true
      generation++
      media.removeEventListener('change', configure)
      projectsHeight.removeEventListener('change', configure)
      stop?.()
    }
  }, [])
  return null
}
