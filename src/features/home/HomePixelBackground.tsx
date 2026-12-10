'use client'

import { useEffect, useRef } from 'react'
import styles from './HomePixelBackground.module.css'

type Pixel = { x: number; y: number; phase: number; cross: number }

// The technology ground's two crossing waves, softened for a reading surface.
export function HomePixelBackground() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 12
    const brush = sprite.getContext('2d')
    if (!brush) return
    brush.fillStyle = getComputedStyle(element)
      .getPropertyValue('--home-pixel-color')
      .trim()
    brush.beginPath()
    brush.roundRect(0, 0, 12, 12, 2.5)
    brush.fill()
    const tile = document.createElement('canvas')
    tile.width = tile.height = 120
    const tileContext = tile.getContext('2d')
    if (!tileContext) return

    let pixels: Pixel[] = []
    let width = 0
    let height = 0
    let clock = 0
    let previous = 0
    let frame = 0

    function draw() {
      if (!context || !tileContext) return
      context.clearRect(0, 0, width, height)
      tileContext.clearRect(0, 0, 120, 120)
      for (const { x, y, phase, cross } of pixels) {
        const wave =
          (Math.sin(phase - clock * 1.1) +
            Math.sin(cross + clock * 0.72) * 0.55 +
            1.55) /
          3.1
        tileContext.globalAlpha = 0.055 + wave * 0.13
        tileContext.drawImage(sprite, x - 1.75, y - 1.75, 3.5, 3.5)
      }
      const pattern = context.createPattern(tile, 'repeat')
      if (!pattern) return
      context.globalAlpha = 1
      context.fillStyle = pattern
      context.fillRect(0, 0, width, height)
    }

    function resize() {
      if (!element || !context) return
      width = element.clientWidth
      height = element.clientHeight
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      element.width = Math.round(width * dpr)
      element.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const pitch = 12
      pixels = []
      for (let y = 6; y < 120; y += pitch) {
        for (let x = 6; x < 120; x += pitch) {
          pixels.push({
            x,
            y,
            phase: x * 0.031 + y * 0.022 + Math.sin(y * 0.015) * 1.25,
            cross: y * 0.034 - x * 0.012,
          })
        }
      }
      draw()
    }

    function tick(time: number) {
      const elapsed = previous ? time - previous : 42
      if (elapsed >= 1000 / 24) {
        clock += Math.min(elapsed, 100) / 1000
        previous = time
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    function synchronize() {
      cancelAnimationFrame(frame)
      previous = 0
      if (!reduced.matches && !document.hidden) {
        frame = requestAnimationFrame(tick)
      } else {
        draw()
      }
    }

    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(element)
    reduced.addEventListener('change', synchronize)
    document.addEventListener('visibilitychange', synchronize)
    synchronize()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reduced.removeEventListener('change', synchronize)
      document.removeEventListener('visibilitychange', synchronize)
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      className={styles.canvas}
      data-home-pixels
      aria-hidden="true"
    />
  )
}
