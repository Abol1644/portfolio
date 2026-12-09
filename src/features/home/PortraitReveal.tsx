'use client'

import Image from 'next/image'
import { useLocale } from '@/i18n/Locale'
import { useEffect, useRef } from 'react'
import portrait from '@/assets/portrait.webp'
import { portraitConfig } from './portraitConfig'
import styles from './Hero.module.css'

export function PortraitReveal({ artwork }: { artwork: string }) {
  const { locale } = useLocale()
  const portraitFrame = useRef<HTMLDivElement>(null)
  const rows = artwork.replace(/\r/g, '').replace(/\n$/, '').split('\n')
  const columns = Math.max(...rows.map((row) => row.length))
  const rowHeight = portrait.height / rows.length

  useEffect(() => {
    const frame = portraitFrame.current
    const hero = frame?.closest<HTMLElement>('#home')
    if (!frame || !hero) return

    const media = window.matchMedia(portraitConfig.media)
    let raf = 0
    let previousTime = 0
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0
    let pointer: { x: number; y: number } | undefined
    const setPosition = () => {
      frame.style.setProperty('--portrait-x', `${x.toFixed(3)}px`)
      frame.style.setProperty('--portrait-y', `${y.toFixed(3)}px`)
    }
    const reset = () => {
      pointer = undefined
      targetX = targetY = 0
      frame.dataset.revealing = 'false'
      schedule()
    }
    const animate = (time: number) => {
      raf = 0
      const bounds = hero.getBoundingClientRect()
      const box = frame.getBoundingClientRect()
      if (pointer) {
        const insideHero =
          pointer.x >= bounds.left &&
          pointer.x <= bounds.right &&
          pointer.y >= bounds.top &&
          pointer.y <= bounds.bottom
        targetX = insideHero
          ? ((pointer.x - bounds.left) / bounds.width - 0.5) *
            2 *
            portraitConfig.offsetX
          : 0
        targetY = insideHero
          ? ((pointer.y - bounds.top) / bounds.height - 0.5) *
            2 *
            portraitConfig.offsetY
          : 0
        // The SVG and photograph share the same contained image rectangle,
        // not the larger frame's letterbox area.
        const scale = Math.min(
          box.width / portrait.width,
          box.height / portrait.height,
        )
        const width = portrait.width * scale
        const height = portrait.height * scale
        const left = box.left + (box.width - width) / 2 + x
        const top = box.bottom - height + y
        frame.dataset.revealing = String(
          insideHero &&
            pointer.x >= left &&
            pointer.x <= left + width &&
            pointer.y >= top &&
            pointer.y <= top + height,
        )
      }
      const delta = previousTime ? Math.min(time - previousTime, 64) : 16
      previousTime = time
      const blend = 1 - Math.exp(-delta / portraitConfig.responseMs)
      x += (targetX - x) * blend
      y += (targetY - y) * blend
      const resting =
        Math.abs(targetX - x) < portraitConfig.restThreshold &&
        Math.abs(targetY - y) < portraitConfig.restThreshold
      if (resting) {
        x = targetX
        y = targetY
        previousTime = 0
      }
      if (pointer) {
        // Keep the reveal centered on the cursor as the shared portrait moves.
        frame.style.setProperty('--reveal-x', `${pointer.x - box.left - x}px`)
        frame.style.setProperty('--reveal-y', `${pointer.y - box.top - y}px`)
      }
      setPosition()
      if (!resting) schedule()
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(animate)
    }
    const movePointer = (event: globalThis.PointerEvent) => {
      const intro = document.documentElement.dataset.intro ?? ''
      if (event.pointerType === 'touch') {
        reset()
        return
      }
      if (!media.matches || ['boot', 'waiting', 'intro'].includes(intro)) return
      pointer = { x: event.clientX, y: event.clientY }
      schedule()
    }
    const cancelPointer = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'touch') reset()
    }
    const changeMedia = () => {
      cancelAnimationFrame(raf)
      raf = previousTime = x = y = targetX = targetY = 0
      pointer = undefined
      frame.dataset.revealing = 'false'
      setPosition()
    }

    window.addEventListener('pointermove', movePointer, { passive: true })
    window.addEventListener('pointercancel', cancelPointer)
    window.addEventListener('blur', reset)
    window.addEventListener('scroll', reset, { passive: true })
    window.addEventListener('resize', reset)
    document.addEventListener('pointerleave', reset)
    media.addEventListener('change', changeMedia)

    return () => {
      window.removeEventListener('pointermove', movePointer)
      window.removeEventListener('pointercancel', cancelPointer)
      window.removeEventListener('blur', reset)
      window.removeEventListener('scroll', reset)
      window.removeEventListener('resize', reset)
      document.removeEventListener('pointerleave', reset)
      media.removeEventListener('change', changeMedia)
      cancelAnimationFrame(raf)
      frame.style.removeProperty('--portrait-x')
      frame.style.removeProperty('--portrait-y')
      frame.style.removeProperty('--reveal-x')
      frame.style.removeProperty('--reveal-y')
      delete frame.dataset.revealing
    }
  }, [])

  return (
    <div
      ref={portraitFrame}
      className={styles.portrait}
      data-intro-portrait
      data-portrait-reveal
    >
      <div className={styles.portraitMotion} data-portrait-motion>
        <svg
          className={styles.portraitArtwork}
          data-portrait-artwork
          viewBox={`0 0 ${portrait.width} ${portrait.height}`}
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
          focusable="false"
          xmlSpace="preserve"
        >
          {rows.map((row, index) => (
            <text
              key={index}
              x="0"
              y={index * rowHeight}
              fontSize={rowHeight}
              dominantBaseline="text-before-edge"
              textLength={portrait.width}
              lengthAdjust="spacingAndGlyphs"
              fill="currentColor"
            >
              {row.padEnd(columns, ' ')}
            </text>
          ))}
        </svg>
        <Image
          src={portrait}
          alt={
            locale === 'fa'
              ? 'پرترهٔ ابوالفضل باقری'
              : 'Portrait of Abolfazl Bagheri'
          }
          priority
          data-critical-portrait
          sizes="(max-width: 700px) 100vw, 55vw"
        />
      </div>
    </div>
  )
}
