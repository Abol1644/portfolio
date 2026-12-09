'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import type {
  OrbitId,
  Technology,
  TechnologyCoreCopy,
} from '@/data/technologies'
import { LiveNote } from './LiveNote'
import { createPixelGround } from './pixelGround'
import { compactOrbitMedia, orbitConfig } from './technologyCoreConfig'
import styles from './TechnologyCore.module.css'

type Inspection = {
  hover: string | null
  focus: string | null
  touch: string | null
}

export function OrbitalSystem({
  technologies,
  copy,
  logoSrc,
}: {
  technologies: readonly Technology[]
  copy: TechnologyCoreCopy
  logoSrc: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const diagram = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const reasons = useRef<Inspection>({ hover: null, focus: null, touch: null })
  const manualPause = useRef(false)
  const pointerFocus = useRef(false)
  const pointerType = useRef('mouse')
  const syncMotion = useRef(() => {})
  const finishEntrance = useRef(() => {})
  const [selected, setSelected] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const [categoryHover, setCategoryHover] = useState<OrbitId | null>(null)
  const [categoryFocus, setCategoryFocus] = useState<OrbitId | null>(null)
  const [categorySelection, setCategorySelection] = useState<OrbitId | null>(
    null,
  )
  const active = technologies.find((technology) => technology.id === selected)
  const category = categoryFocus ?? categoryHover ?? categorySelection
  const note = useMemo(() => {
    if (active)
      return {
        title: active.name,
        category: copy.categories[active.orbit],
        description: active.description,
      }
    if (category)
      return {
        title: copy.categories[category],
        description: copy.categoryDescriptions[category],
      }
    return { title: 'Live Note', description: copy.inspect }
  }, [active, category, copy])

  function inspect(reason: keyof Inspection, id: string | null) {
    reasons.current[reason] = id
    setSelected(
      reasons.current.focus ?? reasons.current.touch ?? reasons.current.hover,
    )
    syncMotion.current()
  }

  useEffect(() => {
    const element = root.current
    const main = element?.closest('main')
    const section = element?.closest('section')
    const orbitDiagram = diagram.current
    const groundCanvas = canvas.current
    if (!element || !main || !section || !orbitDiagram || !groundCanvas) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia(compactOrbitMedia)
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const ground = createPixelGround(groundCanvas, orbitDiagram)
    let visible = false
    let entered = false
    let settled = false
    let disposed = false
    const timelines: { id: string; timeline: gsap.core.Timeline }[] = []
    let entrance: gsap.core.Timeline | undefined
    let pulse: gsap.core.Tween | undefined
    const context = gsap.context(() => {
      for (const orbit of orbitConfig) {
        const carrier = element.querySelector<HTMLElement>(
          `[data-orbit="${orbit.id}"]`,
        )!
        const upright = carrier.querySelectorAll('[data-upright]')
        const timeline = gsap
          .timeline({ paused: true, repeat: -1 })
          .to(
            carrier,
            {
              rotation: 360 * orbit.direction,
              duration: orbit.seconds,
              ease: 'none',
            },
            0,
          )
          .to(
            upright,
            {
              rotation: -360 * orbit.direction,
              duration: orbit.seconds,
              ease: 'none',
            },
            0,
          )
        timelines.push({ id: orbit.id, timeline })
      }
      pulse = gsap.to('[data-core-energy]', {
        scale: 1.12,
        opacity: 0.62,
        duration: 3.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        paused: true,
      })
    }, element)

    finishEntrance.current = () => {
      if (entrance && !settled) entrance.progress(1).pause()
    }

    const synchronize = () => {
      if (disposed) return
      const restored =
        main.dataset.projectsScene !== 'active' ||
        main.dataset.projectsRestored === 'true'
      const intro = document.documentElement.dataset.intro
      const introReady = !['boot', 'waiting', 'intro'].includes(intro ?? '')
      const eligible = visible && !document.hidden && restored && introReady
      const animated =
        eligible && !reduced.matches && !compact.matches && !manualPause.current
      for (const carrier of element.querySelectorAll<HTMLElement>(
        '[data-orbit]',
      )) {
        carrier.inert = compact.matches
        if (compact.matches) carrier.setAttribute('aria-hidden', 'true')
        else carrier.removeAttribute('aria-hidden')
      }
      if (animated && !entered) {
        entered = true
        context.add(() => {
          entrance = gsap
            .timeline({
              paused: true,
              defaults: { ease: 'power2.out' },
              onComplete: () => {
                settled = true
                synchronize()
              },
            })
            .fromTo(
              section.querySelectorAll('[data-toolkit-enter]'),
              { opacity: 0, y: 12, filter: 'blur(5px)' },
              {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 0.42,
                clearProps: 'transform,filter',
              },
              0,
            )
            .fromTo(
              groundCanvas,
              { opacity: 0 },
              { opacity: 1, duration: 0.45 },
              0.12,
            )
            .fromTo(
              '[data-core-logo]',
              { opacity: 0.12, scale: 0.91 },
              { opacity: 1, scale: 1, duration: 0.36 },
              0.26,
            )
            .fromTo(
              '[data-core-energy]',
              { opacity: 0 },
              { opacity: 1, duration: 0.42 },
              0.26,
            )
            .fromTo(
              element.querySelectorAll('[data-orbit-path]'),
              { opacity: 0 },
              { opacity: 1, duration: 0.32, stagger: 0.055 },
              0.4,
            )
            .fromTo(
              element.querySelectorAll('[data-node-visual]'),
              { opacity: 0, scale: 0.88 },
              {
                opacity: 1,
                scale: 1,
                duration: 0.32,
                stagger: 0.012,
                clearProps: 'transform',
              },
              0.52,
            )
        })
      }
      if (reduced.matches || compact.matches || manualPause.current) {
        finishEntrance.current()
      }
      const rotating = animated && settled
      element.dataset.motion = rotating ? 'running' : 'suspended'
      ground?.setMotion(animated, rotating && fine.matches)
      if (reduced.matches || compact.matches) {
        pulse?.pause(0)
      } else if (rotating) pulse?.resume()
      else pulse?.pause()
      if (entrance && !settled) entrance.paused(!animated)
      for (const { id, timeline } of timelines) {
        const inspected = Object.values(reasons.current).some(
          (technologyId) =>
            technologies.find((technology) => technology.id === technologyId)
              ?.orbit === id,
        )
        timeline.paused(!rotating || inspected)
      }
    }
    syncMotion.current = synchronize
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      synchronize()
    })
    observer.observe(orbitDiagram)
    const restoration = new MutationObserver(synchronize)
    restoration.observe(main, {
      attributes: true,
      attributeFilter: ['data-projects-scene', 'data-projects-restored'],
    })
    restoration.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-intro'],
    })
    const keyboard = () => {
      pointerFocus.current = false
    }
    document.addEventListener('keydown', keyboard, true)
    document.addEventListener('visibilitychange', synchronize)
    reduced.addEventListener('change', synchronize)
    compact.addEventListener('change', synchronize)
    fine.addEventListener('change', synchronize)
    synchronize()
    setReady(true)
    return () => {
      disposed = true
      syncMotion.current = () => {}
      finishEntrance.current = () => {}
      observer.disconnect()
      restoration.disconnect()
      document.removeEventListener('keydown', keyboard, true)
      document.removeEventListener('visibilitychange', synchronize)
      reduced.removeEventListener('change', synchronize)
      compact.removeEventListener('change', synchronize)
      fine.removeEventListener('change', synchronize)
      ground?.destroy()
      context.revert()
    }
  }, [technologies])

  function control(technology: Technology, compact = false) {
    return (
      <button
        type="button"
        className={compact ? styles.compactControl : styles.node}
        aria-label={technology.name}
        aria-describedby="technology-inspection"
        aria-pressed={selected === technology.id}
        data-technology={technology.id}
        data-node-hit={compact ? undefined : ''}
        disabled={!ready}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') inspect('hover', technology.id)
        }}
        onPointerLeave={() => {
          if (reasons.current.hover === technology.id) inspect('hover', null)
        }}
        onPointerDown={(event) => {
          pointerFocus.current = true
          pointerType.current = event.pointerType
        }}
        onFocus={() => {
          if (!pointerFocus.current) inspect('focus', technology.id)
        }}
        onBlur={() => {
          if (reasons.current.focus === technology.id) inspect('focus', null)
        }}
        onClick={(event) => {
          // Pointer focus is not a keyboard pause reason: a second tap can release.
          if (event.detail > 0 && (compact || pointerType.current !== 'mouse'))
            inspect(
              'touch',
              reasons.current.touch === technology.id ? null : technology.id,
            )
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') inspect('touch', null)
        }}
      >
        {compact ? (
          technology.name
        ) : (
          <span className={styles.nodeVisual} data-node-visual>
            {technology.iconSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={technology.iconSrc} alt="" width={32} height={32} />
            ) : (
              <span className={styles.textMark}>{technology.textMark}</span>
            )}
          </span>
        )}
      </button>
    )
  }

  return (
    <div
      ref={root}
      className={styles.composition}
      data-toolkit-ready={ready || undefined}
      onFocusCapture={() => finishEntrance.current()}
    >
      <div className={styles.editorial} data-toolkit-enter>
        <h3>{copy.headline}</h3>
        <LiveNote note={note} paused={paused} />
        <div
          className={styles.legend}
          role="group"
          aria-label="Technology categories"
        >
          {orbitConfig.map(({ id }) => (
            <button
              key={id}
              type="button"
              data-category={id}
              aria-pressed={categorySelection === id}
              disabled={!ready}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setCategoryHover(id)
              }}
              onPointerLeave={() => setCategoryHover(null)}
              onPointerDown={() => {
                pointerFocus.current = true
              }}
              onFocus={() => {
                if (!pointerFocus.current) setCategoryFocus(id)
              }}
              onBlur={() => setCategoryFocus(null)}
              onClick={() => {
                const next = categorySelection === id ? null : id
                setCategorySelection(next)
                if (active && active.orbit !== (next ?? 'design'))
                  inspect('touch', null)
              }}
            >
              {copy.categories[id]}
            </button>
          ))}
        </div>
        <div
          className={styles.compactControls}
          role="group"
          aria-label={copy.categories[categorySelection ?? 'design']}
        >
          {technologies
            .filter(({ orbit }) => orbit === (categorySelection ?? 'design'))
            .map((technology) => (
              <span key={technology.id}>{control(technology, true)}</span>
            ))}
        </div>
      </div>
      <div className={styles.system}>
        <div
          ref={diagram}
          className={styles.diagram}
          data-orbital-diagram
          role="group"
          aria-label={copy.diagram}
        >
          <canvas ref={canvas} className={styles.ground} aria-hidden="true" />
          <svg
            className={styles.paths}
            viewBox="0 0 560 560"
            aria-hidden="true"
          >
            {orbitConfig.map((orbit) => (
              <circle
                key={orbit.id}
                data-orbit-path
                cx="280"
                cy="280"
                r={orbit.radius}
              />
            ))}
          </svg>
          <div className={styles.core} aria-hidden="true">
            <div className={styles.energy} data-core-energy />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-core-logo src={logoSrc} alt="" width={64} height={64} />
          </div>
          {orbitConfig.map((orbit) => {
            const nodes = technologies.filter(
              (technology) => technology.orbit === orbit.id,
            )
            return (
              <div
                key={orbit.id}
                className={styles.carrier}
                data-orbit={orbit.id}
                style={{ width: `${(orbit.radius / 280) * 100}%` }}
              >
                {nodes.map((technology, index) => {
                  const angle =
                    ((orbit.offset + (index * 360) / nodes.length) * Math.PI) /
                    180
                  return (
                    <div
                      key={technology.id}
                      className={styles.nodeMount}
                      style={{
                        left: `${50 + Math.cos(angle) * 50}%`,
                        top: `${50 + Math.sin(angle) * 50}%`,
                      }}
                    >
                      <div data-upright className={styles.upright}>
                        {control(technology)}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            disabled={!ready}
            aria-pressed={paused}
            onClick={() => {
              manualPause.current = !manualPause.current
              setPaused(manualPause.current)
              syncMotion.current()
            }}
          >
            {paused ? copy.resume : copy.pause}
          </button>
          <button
            type="button"
            disabled={!ready || (!selected && !categorySelection)}
            onClick={() => {
              reasons.current = { hover: null, focus: null, touch: null }
              setSelected(null)
              if (!selected) setCategorySelection(null)
              syncMotion.current()
            }}
          >
            {copy.dismiss}
          </button>
        </div>
      </div>
    </div>
  )
}
