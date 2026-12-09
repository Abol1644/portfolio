import { gsap } from 'gsap'

export const workspaceMedia = '(min-width: 980px) and (min-height: 620px)'
export const reducedMotionMedia = '(prefers-reduced-motion: reduce)'

export type CameraAction = 'in' | 'out' | 'fit' | 'reset'

type View = { x: number; y: number; scale: number }

export function connectWorkspaceCamera(
  viewport: HTMLElement,
  board: HTMLElement,
  output: HTMLOutputElement,
  finishEntrance: () => void,
) {
  const media = matchMedia(workspaceMedia)
  const reducedMotion = matchMedia(reducedMotionMedia)
  const events = new AbortController()
  const camera = { x: 0, y: 0, scale: 1 }
  let target = { ...camera }
  let fit = 1
  let viewportWidth = 0
  let viewportHeight = 0
  let boardWidth = 0
  let boardHeight = 0
  let restoringFocus = false
  let tween: gsap.core.Tween | undefined
  let drag: { id: number; x: number; y: number; origin: View } | undefined

  function draw() {
    const { x, y, scale } = camera
    board.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
    viewport.style.setProperty('--grid-step', `${24 * scale}px`)
    viewport.style.setProperty(
      '--grid-x',
      `${x + (viewportWidth - boardWidth * scale) / 2}px`,
    )
    viewport.style.setProperty(
      '--grid-y',
      `${y + (viewportHeight - boardHeight * scale) / 2}px`,
    )
  }

  function move(view: View, duration: number) {
    const { scale } = view
    const limitX =
      Math.max(0, (boardWidth * scale - viewportWidth + 64) / 2) + 108
    const limitY =
      Math.max(0, (boardHeight * scale - viewportHeight + 132) / 2) + 66
    target = {
      scale,
      x: gsap.utils.clamp(-limitX, limitX, view.x),
      y: gsap.utils.clamp(-limitY, limitY, view.y),
    }

    tween?.kill()
    if (reducedMotion.matches || !duration) {
      Object.assign(camera, target)
      draw()
    } else {
      tween = gsap.to(camera, {
        ...target,
        duration,
        ease: 'power3.out',
        onUpdate: draw,
      })
    }
    const zoom = `${Math.round(scale * 100)}%`
    if (output.value !== zoom) output.value = zoom
  }

  function command(action: CameraAction) {
    if (!media.matches) return
    finishEntrance()
    if (action === 'fit' || action === 'reset') {
      move({ x: 0, y: 0, scale: fit }, 0.44)
      return
    }
    const scale = gsap.utils.clamp(
      fit * 0.74,
      fit * 2.8,
      target.scale * (action === 'in' ? 1.25 : 0.8),
    )
    const factor = scale / target.scale
    move({ x: target.x * factor, y: target.y * factor, scale }, 0.32)
  }

  function endDrag(event?: PointerEvent) {
    if (!drag || (event && drag.id !== event.pointerId)) return
    const { id } = drag
    drag = undefined
    delete viewport.dataset.dragging
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id)
  }

  function resize() {
    if (!media.matches) {
      endDrag()
      tween?.kill()
      board.style.removeProperty('transform')
      viewport.removeAttribute('tabindex')
      viewport.removeAttribute('aria-describedby')
      viewport.removeAttribute('style')
      delete viewport.dataset.canvasReady
      return
    }

    const width = viewport.clientWidth
    const height = viewport.clientHeight
    if (
      width === viewportWidth &&
      height === viewportHeight &&
      viewport.dataset.canvasReady
    )
      return
    viewportWidth = width
    viewportHeight = height
    boardWidth = board.offsetWidth
    boardHeight = board.offsetHeight
    fit = Math.min(
      (width - 48) / boardWidth,
      (height - 136) / boardHeight,
      1.24,
    )
    viewport.dataset.canvasReady = ''
    viewport.tabIndex = 0
    viewport.setAttribute('aria-describedby', 'workspace-keys')
    endDrag()
    move({ x: 0, y: 0, scale: fit }, 0)
  }

  const options = { signal: events.signal }
  viewport.addEventListener(
    'pointerdown',
    (event) => {
      if (
        !media.matches ||
        !event.isPrimary ||
        event.button !== 0 ||
        !(event.target instanceof Element) ||
        event.target.closest(
          '[data-board-module], a, button, summary, input, select, textarea',
        )
      )
        return

      finishEntrance()
      tween?.kill()
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        origin: { ...camera },
      }
      viewport.setPointerCapture(event.pointerId)
      viewport.dataset.dragging = ''
      event.preventDefault()
    },
    options,
  )
  viewport.addEventListener(
    'pointermove',
    (event) => {
      if (!media.matches) return
      if (!drag || drag.id !== event.pointerId) {
        if (event.pointerType === 'mouse') {
          viewport.style.setProperty('--light-x', `${event.clientX}px`)
          viewport.style.setProperty('--light-y', `${event.clientY}px`)
        }
        return
      }
      const { origin } = drag
      move(
        {
          x: origin.x + event.clientX - drag.x,
          y: origin.y + event.clientY - drag.y,
          scale: origin.scale,
        },
        0.17,
      )
    },
    options,
  )
  for (const event of [
    'pointerup',
    'pointercancel',
    'lostpointercapture',
  ] as const) {
    viewport.addEventListener(event, endDrag, options)
  }
  viewport.addEventListener(
    'focusin',
    (event) => {
      const element = event.target
      if (
        restoringFocus ||
        !media.matches ||
        !(element instanceof HTMLElement) ||
        !element.matches(':focus-visible') ||
        !element.closest('[data-board-module]')
      )
        return

      const { left, right, top, bottom } = element.getBoundingClientRect()
      const x = (left + right) / 2
      const y = (top + bottom) / 2
      const dx = gsap.utils.clamp(48, viewportWidth - 48, x) - x
      const dy = gsap.utils.clamp(76, viewportHeight - 80, y) - y
      if (dx || dy)
        move({ ...camera, x: camera.x + dx, y: camera.y + dy }, 0.24)
    },
    options,
  )
  viewport.addEventListener(
    'keydown',
    (event) => {
      if (
        !media.matches ||
        event.target !== viewport ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return
      const shift = 56
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [shift, 0],
        ArrowRight: [-shift, 0],
        ArrowUp: [0, shift],
        ArrowDown: [0, -shift],
      }
      const direction = directions[event.key]
      if (direction) {
        event.preventDefault()
        finishEntrance()
        move(
          { ...target, x: target.x + direction[0], y: target.y + direction[1] },
          0.25,
        )
      } else if (['+', '=', '-', '0'].includes(event.key)) {
        event.preventDefault()
        command(event.key === '0' ? 'fit' : event.key === '-' ? 'out' : 'in')
      }
    },
    options,
  )

  const observer = new ResizeObserver(resize)
  observer.observe(viewport)
  media.addEventListener('change', resize, options)
  resize()

  return {
    command,
    restoreFocus(element: HTMLElement) {
      restoringFocus = true
      element.focus({ preventScroll: true })
      restoringFocus = false
    },
    dispose() {
      observer.disconnect()
      events.abort()
      endDrag()
      tween?.kill()
    },
  }
}
