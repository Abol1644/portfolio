'use client'

import { useRef, useState } from 'react'
import { useLocale } from '@/i18n/Locale'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { SplitText } from 'gsap/SplitText'
import { DotsRing } from './DotsRing'
import { introConfig, type IntroState } from './introConfig'
import styles from './LoadingExperience.module.css'

gsap.registerPlugin(useGSAP, SplitText)

export function LoadingExperience() {
  const { locale } = useLocale()
  const [overlayMounted, setOverlayMounted] = useState(true)
  const overlay = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useGSAP((context) => {
    const root = document.documentElement
    const element = overlay.current
    const ringElement = ring.current
    // Client-side navigation and an expired bootstrap always render the static hero.
    if (
      !element ||
      !ringElement ||
      !['boot', 'waiting'].includes(root.dataset.intro ?? '')
    ) {
      setOverlayMounted(false)
      return
    }
    let active = true
    let readinessTimer: number | undefined
    let safetyTimer: number | undefined
    let timeline: gsap.core.Timeline | undefined
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotionChange = () => {
      if (motion.matches) finish('complete')
    }
    const clearReadiness = () => {
      if (readinessTimer !== undefined) window.clearTimeout(readinessTimer)
    }
    const cleanup = () => {
      clearReadiness()
      if (safetyTimer !== undefined) window.clearTimeout(safetyTimer)
      motion.removeEventListener('change', onMotionChange)
      window.removeEventListener('portfolio-locale-changing', onLocaleChange)
    }
    const setState = (state: IntroState) => {
      root.dataset.intro = state
    }
    const finish = (state: 'complete' | 'failed') => {
      if (!active) return
      active = false
      cleanup()
      context?.revert()
      setState(state)
      setOverlayMounted(false)
    }

    const onLocaleChange = () => finish('complete')
    window.addEventListener('portfolio-locale-changing', onLocaleChange)

    try {
      if (motion.matches) {
        finish('complete')
        return
      }
      motion.addEventListener('change', onMotionChange)
      const portrait = document.querySelector<HTMLElement>(
        '[data-intro-portrait]',
      )
      const image = document.querySelector<HTMLImageElement>(
        '[data-critical-portrait]',
      )
      const light = document.querySelector<HTMLElement>('[data-ambient-light]')
      if (!portrait || !image || !light) {
        finish('failed')
        return
      }
      const mobile = window.matchMedia('(max-width: 700px)').matches
      gsap.set(portrait, {
        x: mobile ? introConfig.mobile.portraitX : introConfig.portrait.x,
        autoAlpha: 0,
        scale: introConfig.portrait.scale,
        filter: `blur(${introConfig.portrait.blur}px)`,
      })
      gsap.set(light, {
        opacity: introConfig.light.fromOpacity,
      })
      setState('waiting')
      timeline = gsap.timeline({
        paused: true,
        onComplete: () => finish('complete'),
      })
      const labels = introConfig.labels
      for (const [label, time] of Object.entries(labels))
        timeline.addLabel(label, time)
      timeline
        .to(
          ringElement,
          {
            autoAlpha: 0,
            scale: introConfig.ring.scale,
            duration: introConfig.ring.duration,
            ease: introConfig.ring.ease,
          },
          'ready',
        )
        .to(
          element,
          {
            clipPath: 'inset(0 0 100% 0)',
            duration: introConfig.overlay.duration,
            ease: introConfig.overlay.ease,
          },
          introConfig.overlay.start,
        )
        .call(
          () => {
            if (active) setOverlayMounted(false)
          },
          [],
          introConfig.overlay.start + introConfig.overlay.duration,
        )
        .to(
          portrait,
          {
            x: 0,
            autoAlpha: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: mobile
              ? introConfig.mobile.portraitDuration
              : introConfig.portrait.duration,
            ease: introConfig.portrait.ease,
          },
          'portrait',
        )
        .to(
          light,
          {
            opacity: 1,
            duration: mobile
              ? introConfig.mobile.lightDuration
              : introConfig.light.duration,
            ease: introConfig.light.ease,
          },
          'light',
        )
      safetyTimer = window.setTimeout(
        () => finish('failed'),
        introConfig.failOpenTimeoutMs,
      )
      const imageReady = image.decode().catch(() => undefined)
      let fontsSettled = !document.fonts
      const fontsReady = document.fonts
        ? document.fonts.ready.then(() => {
            fontsSettled = true
          })
        : Promise.resolve()
      const bounded = new Promise<void>((resolve) => {
        readinessTimer = window.setTimeout(
          resolve,
          introConfig.readinessTimeoutMs,
        )
      })
      void Promise.race([Promise.allSettled([imageReady, fontsReady]), bounded])
        .then(() => {
          if (!active) return
          clearReadiness()
          if (motion.matches) finish('complete')
          else {
            // Build text segments only after fonts have settled. On a font timeout,
            // leave text static so a later font swap cannot invalidate the split.
            context?.add(() => {
              const nameLines = Array.from(
                document.querySelectorAll<HTMLElement>('[data-intro-name]'),
              )
              const roles = Array.from(
                document.querySelectorAll<HTMLElement>('[data-intro-roles]'),
              )
              const description = document.querySelector<HTMLElement>(
                '[data-intro-description]',
              )
              if (
                !timeline ||
                nameLines.length !== 2 ||
                roles.length === 0 ||
                !description
              )
                throw new Error('Missing intro content')
              if (fontsSettled) {
                const names = nameLines.map((line) =>
                  SplitText.create(line, {
                    type: 'words,chars',
                    tag: 'span',
                    wordsClass: 'intro-name-word',
                    charsClass: 'intro-name-char',
                  }),
                )
                const roleSplit = SplitText.create(roles, {
                  type: 'words',
                  tag: 'span',
                  wordsClass: 'intro-copy-word',
                })
                const descriptionSplit = SplitText.create(description, {
                  type: 'words',
                  tag: 'span',
                  wordsClass: 'intro-copy-word',
                })
                names.forEach((split, index) => {
                  gsap.set(split.chars, {
                    yPercent: introConfig.name.yPercent,
                    filter: `blur(${introConfig.name.blur}px)`,
                    autoAlpha: 0,
                  })
                  timeline?.to(
                    split.chars,
                    {
                      yPercent: 0,
                      filter: 'blur(0px)',
                      autoAlpha: 1,
                      duration: introConfig.name.duration,
                      stagger: introConfig.name.stagger,
                      ease: introConfig.name.ease,
                    },
                    introConfig.labels.name +
                      index * introConfig.name.lineOffset,
                  )
                })
                for (const [split, offset] of [
                  [roleSplit, 0],
                  [descriptionSplit, introConfig.copy.descriptionOffset],
                ] as const) {
                  gsap.set(split.words, {
                    yPercent: introConfig.copy.yPercent,
                    filter: `blur(${introConfig.copy.blur}px)`,
                    autoAlpha: 0,
                  })
                  timeline.to(
                    split.words,
                    {
                      yPercent: 0,
                      filter: 'blur(0px)',
                      autoAlpha: 1,
                      duration: introConfig.copy.duration,
                      stagger: introConfig.copy.stagger,
                      ease: introConfig.copy.ease,
                    },
                    introConfig.labels.roles + offset,
                  )
                }
              }
            })
            setState('intro')
            timeline?.play()
          }
        })
        .catch(() => finish('failed'))
    } catch {
      finish('failed')
    }
    return () => {
      active = false
      cleanup()
      if (['boot', 'waiting', 'intro'].includes(root.dataset.intro ?? '')) {
        root.dataset.intro = 'boot'
        queueMicrotask(() => {
          if (!element.isConnected && root.dataset.intro === 'boot')
            delete root.dataset.intro
        })
      }
    }
  })

  if (!overlayMounted) return null
  return (
    <div
      ref={overlay}
      className={styles.overlay}
      data-loading-overlay
      role="status"
      aria-label={
        locale === 'fa' ? 'در حال بارگذاری نمونه‌کارها' : 'Loading portfolio'
      }
    >
      <div ref={ring}>
        <DotsRing />
      </div>
    </div>
  )
}
