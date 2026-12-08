'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import type { Technology, TechnologyCoreCopy } from '@/data/technologies'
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
}: {
  technologies: readonly Technology[]
  copy: TechnologyCoreCopy
}) {
  const root = useRef<HTMLDivElement>(null)
  const reasons = useRef<Inspection>({ hover: null, focus: null, touch: null })
  const manualPause = useRef(false)
  const pointerFocus = useRef(false)
  const pointerType = useRef('mouse')
  const syncMotion = useRef(() => {})
  const [selected, setSelected] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const active = technologies.find((technology) => technology.id === selected)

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
    if (!element || !main) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia(compactOrbitMedia)
    let visible = false
    let entered = false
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
        scale: 1.07,
        opacity: 0.78,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        paused: true,
      })
    }, element)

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
      element.dataset.motion = animated ? 'running' : 'suspended'
      for (const carrier of element.querySelectorAll<HTMLElement>(
        '[data-orbit]',
      ))
        carrier.inert = compact.matches
      if (
        eligible &&
        !entered &&
        !reduced.matches &&
        !compact.matches &&
        !manualPause.current
      ) {
        entered = true
        // All content is visible before enhancement. Only decorative parts have
        // a restrained entrance; interruption never leaves reading content hidden.
        context.add(() => {
          entrance = gsap
            .timeline()
            .fromTo(
              element.querySelectorAll('[data-orbit-path]'),
              { opacity: 0.45 },
              { opacity: 1, duration: 0.65, stagger: 0.1, ease: 'power2.out' },
            )
        })
      }
      if (reduced.matches || compact.matches) {
        entrance?.progress(1).pause()
        pulse?.pause(0)
      } else if (animated) pulse?.resume()
      else pulse?.pause()
      if (entrance && !reduced.matches && !compact.matches)
        entrance.paused(!animated)
      for (const { id, timeline } of timelines) {
        const inspected = Object.values(reasons.current).some(
          (technologyId) =>
            technologies.find((technology) => technology.id === technologyId)
              ?.orbit === id,
        )
        timeline.paused(!animated || inspected)
      }
    }
    syncMotion.current = synchronize
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      synchronize()
    })
    observer.observe(element.querySelector('[data-orbital-diagram]')!)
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
    synchronize()
    setReady(true)
    return () => {
      disposed = true
      syncMotion.current = () => {}
      observer.disconnect()
      restoration.disconnect()
      document.removeEventListener('keydown', keyboard, true)
      document.removeEventListener('visibilitychange', synchronize)
      reduced.removeEventListener('change', synchronize)
      compact.removeEventListener('change', synchronize)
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
        ) : technology.iconSrc ? (
          // Local, licensed marks; the button supplies the accessible name.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={technology.iconSrc} alt="" width={32} height={32} />
        ) : (
          <span className={styles.textMark}>{technology.textMark}</span>
        )}
      </button>
    )
  }

  return (
    <div ref={root} className={styles.system}>
      <div
        className={styles.diagram}
        data-orbital-diagram
        role="group"
        aria-label={copy.diagram}
      >
        <svg className={styles.paths} viewBox="0 0 560 560" aria-hidden="true">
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
          <svg viewBox="0 0 60 60">
            <path d="M30 12 45 30 30 48 15 30Z M30 21 37 30 30 39 23 30Z" />
          </svg>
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
      <div className={styles.compactControls}>
        {technologies.map((technology) => (
          <span key={technology.id}>{control(technology, true)}</span>
        ))}
      </div>
      <div
        id="technology-inspection"
        className={styles.inspection}
        aria-live="polite"
        aria-atomic="true"
      >
        <strong>
          {active?.name ??
            copy.categories.design +
              ' · ' +
              copy.categories.engineering +
              ' · ' +
              copy.categories.workflow}
        </strong>
        <p>{active?.description ?? copy.inspect}</p>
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
          disabled={!ready || !selected}
          onClick={() => {
            reasons.current = { hover: null, focus: null, touch: null }
            setSelected(null)
            syncMotion.current()
          }}
        >
          {copy.dismiss}
        </button>
      </div>
    </div>
  )
}
