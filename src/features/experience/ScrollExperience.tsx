'use client'

import { useEffect } from 'react'
import { scrollConfig } from './scrollConfig'
import { createHomeScenes } from './scrollScenes'
import { createLightTransition } from './lightTransition'

/** Home-only enhancement; native scrolling is the default and failure path. */
export function ScrollExperience() {
  useEffect(() => {
    const root = document.documentElement
    const query = new URLSearchParams(location.search)
    const wantsSmooth =
      query.get(scrollConfig.previewParameter) === scrollConfig.previewValue
    const wantsLight =
      query.get(scrollConfig.light.parameter) === scrollConfig.light.value
    if (!wantsSmooth && !wantsLight) return

    const media = matchMedia(scrollConfig.media)
    let disposed = false
    let generation = 0
    let stop: (() => void) | undefined
    const configure = () => {
      const current = ++generation
      stop?.()
      stop = undefined
      delete root.dataset.scrollMode
      if (!media.matches || navigator.maxTouchPoints > 0 || disposed) return

      void Promise.all([
        wantsSmooth ? import('lenis') : Promise.resolve(null),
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
          let restoreLight: (() => void) | undefined
          const scenes = createHomeScenes(ScrollTrigger)
          const refresh = () => {
            if (!active || frame) return
            frame = requestAnimationFrame(() => {
              frame = 0
              if (!active) return
              lenis?.resize()
              ScrollTrigger.refresh()
            })
          }
          const cleanup = () => {
            if (!active) return
            active = false
            cancelAnimationFrame(frame)
            observer?.disconnect()
            window.removeEventListener('load', refresh)
            if (tick) gsap.ticker.remove(tick)
            unsubscribe?.()
            scenes.dispose()
            restoreLight?.()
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
                  restoreLight = createLightTransition(gsap, scenes)
                } catch {
                  restoreLight?.()
                }
              }
              refresh()
              return true
            }
            if (!finishIntro()) {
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
    return () => {
      disposed = true
      generation++
      media.removeEventListener('change', configure)
      stop?.()
    }
  }, [])
  return null
}
