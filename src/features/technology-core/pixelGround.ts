type Point = { x: number; y: number }

export function createPixelGround(
  canvas: HTMLCanvasElement,
  diagram: HTMLElement,
) {
  const context = canvas.getContext('2d')
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 12
  const brush = sprite.getContext('2d')
  if (!context || !brush) return

  brush.fillStyle = '#03C39A'
  brush.roundRect(0, 0, 12, 12, 2.5)
  brush.fill()

  let size = 0
  let pixels: (Point & { fade: number; phase: number; cross: number })[] = []
  let clock = 0
  let previous = 0
  let frame = 0
  let running = false
  let reactive = false
  let pointer: Point | null = null
  let halo: Point | null = null
  let haloStrength = 0
  let emphasis: Point | null = null
  let emphasisStrength = 0
  let hit: HTMLElement | null = null
  let visual: HTMLElement | null = null

  function draw(delta: number) {
    if (!context || !size) return
    clock += delta
    const ease = 1 - Math.exp(-delta * 12)
    if (pointer && halo) {
      halo.x += (pointer.x - halo.x) * ease
      halo.y += (pointer.y - halo.y) * ease
    }
    haloStrength += ((pointer ? 1 : 0) - haloStrength) * ease
    emphasisStrength += ((hit ? 1 : 0) - emphasisStrength) * ease

    context.clearRect(0, 0, size, size)
    const radius = Math.max(40, size * 0.1)
    for (const { x, y, fade, phase, cross } of pixels) {
      const wave =
        (Math.sin(phase - clock * 1.1) +
          Math.sin(cross + clock * 0.72) * 0.55 +
          1.55) /
        3.1
      let light = 0.065 + wave * 0.2 + emphasisStrength * 0.035
      if (halo && haloStrength > 0.005) {
        const distance = Math.hypot(x - halo.x, y - halo.y)
        const band = Math.max(0, 1 - Math.abs(distance - radius) / 17)
        light += band * band * haloStrength * 0.76
      }
      if (emphasis && emphasisStrength > 0.005) {
        const falloff = Math.max(
          0,
          1 - Math.hypot(x - emphasis.x, y - emphasis.y) / 88,
        )
        light += falloff * falloff * emphasisStrength * 0.24
      }
      context.globalAlpha = Math.min(0.94, light * fade)
      const width = size < 400 ? 3 : 3.7
      context.drawImage(sprite, x - width / 2, y - width / 2, width, width)
    }
  }

  function resize() {
    if (!context) return
    size = canvas.clientWidth
    if (!size) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = canvas.height = Math.round(size * dpr)
    context.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0)
    pixels = []
    const center = size / 2
    const pitch = size < 400 ? 8 : 10
    const steps = Math.ceil(center / pitch)
    for (let row = -steps; row <= steps; row++) {
      for (let column = -steps; column <= steps; column++) {
        const x = center + column * pitch
        const y = center + row * pitch
        const distance = Math.hypot(x - center, y - center) / center
        if (distance >= 1.08) continue
        const edge = Math.max(0, Math.min(1, (1.08 - distance) / 0.36))
        pixels.push({
          x,
          y,
          fade: edge * edge * (3 - 2 * edge),
          phase: x * 0.031 + y * 0.022 + Math.sin(y * 0.015) * 1.25,
          cross: y * 0.034 - x * 0.012,
        })
      }
    }
    draw(0)
  }

  function tick(time: number) {
    if (!running) return
    const elapsed = previous ? time - previous : 34
    if (elapsed >= 30) {
      previous = time
      draw(Math.min(elapsed, 50) / 1000)
    }
    frame = requestAnimationFrame(tick)
  }

  function release() {
    visual?.style.removeProperty('--magnet')
    hit = visual = null
  }

  function leave() {
    pointer = null
    release()
  }

  function move(event: PointerEvent) {
    if (!reactive || event.pointerType !== 'mouse') return
    const rect = diagram.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (Math.hypot(x - size / 2, y - size / 2) > size * 0.49) {
      leave()
      return
    }
    if (!pointer && haloStrength < 0.03) halo = { x, y }
    pointer = { x, y }

    const target = (event.target as Element).closest<HTMLElement>(
      '[data-node-hit]',
    )
    if (target !== hit) {
      release()
      hit = target
      if (hit) {
        const box = hit.getBoundingClientRect()
        emphasis = {
          x: box.left + box.width / 2 - rect.left,
          y: box.top + box.height / 2 - rect.top,
        }
        visual = hit.querySelector('[data-node-visual]')
      }
    }
    if (visual && emphasis) {
      const dx = x - emphasis.x
      const dy = y - emphasis.y
      const pull = Math.min(0.32, 7 / Math.max(1, Math.hypot(dx, dy)))
      visual.style.setProperty('--magnet', `${dx * pull}px ${dy * pull}px`)
    }
  }

  function out(event: PointerEvent) {
    if (
      hit?.contains(event.target as Node) &&
      !hit.contains(event.relatedTarget as Node | null)
    )
      release()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  diagram.addEventListener('pointermove', move, { passive: true })
  diagram.addEventListener('pointerout', out)
  diagram.addEventListener('pointerleave', leave)

  return {
    setMotion(animate: boolean, interact: boolean) {
      reactive = interact
      diagram.toggleAttribute('data-reactive', reactive)
      if (!reactive) leave()
      if (animate === running) return
      running = animate
      if (running) {
        previous = 0
        frame = requestAnimationFrame(tick)
      } else {
        cancelAnimationFrame(frame)
        haloStrength = emphasisStrength = 0
        draw(0)
      }
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      diagram.removeEventListener('pointermove', move)
      diagram.removeEventListener('pointerout', out)
      diagram.removeEventListener('pointerleave', leave)
      leave()
    },
  }
}
