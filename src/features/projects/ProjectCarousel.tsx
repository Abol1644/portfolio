'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useLocale } from '@/i18n/Locale'
import { DiagramToggle } from './DiagramToggle'
import { diagramUrl } from '@/data/cosDiagrams'
import type { ProjectImage } from '@/data/projects'
import styles from './ProjectCarousel.module.css'

export type CarouselCopy = {
  gallery: string
  empty: string
  previous: string
  next: string
  image: string
  of: string
}
const defaultCopy: CarouselCopy = {
  gallery: 'Project images',
  empty: 'Project screenshots are not available yet.',
  previous: 'Previous image',
  next: 'Next image',
  image: 'Image',
  of: 'of',
}

/** No cloned slides: each supplied asset is rendered exactly once. */
export function ProjectCarousel({
  images,
  label,
  enabled = true,
  copy = defaultCopy,
}: {
  images: readonly ProjectImage[]
  label: string
  enabled?: boolean
  copy?: CarouselCopy
}) {
  const { locale } = useLocale()
  const numberFormat = new Intl.NumberFormat(locale)
  // The accordion keeps each instance mounted, preserving its selection this visit.
  const [selected, setSelected] = useState(0)
  const [still, setStill] = useState(false)
  const active = Math.min(selected, Math.max(0, images.length - 1))
  const root = useRef<HTMLDivElement>(null)
  const gesture = useRef<{
    id: number
    x: number
    y: number
    horizontal: boolean
  } | null>(null)
  const go = (index: number) => {
    if (images.length > 1) setSelected((index + images.length) % images.length)
  }

  useLayoutEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const context = gsap.context(() => {
      root.current
        ?.querySelectorAll<HTMLElement>('[data-carousel-slide]')
        .forEach((slide, index) => {
          let offset = (index - active + images.length) % images.length
          if (offset > images.length / 2) offset -= images.length
          const depth = Math.abs(offset)
          gsap.to(slide, {
            xPercent:
              offset === 0 ? 0 : Math.sign(offset) * Math.min(depth, 2) * 7,
            yPercent: depth * 5,
            z: -depth * 95,
            rotation: offset * 2.5,
            scale: 1 - Math.min(depth, 3) * 0.035,
            autoAlpha: depth <= 2 ? 1 : 0,
            zIndex: images.length - depth,
            duration: media.matches || !enabled ? 0 : 0.55,
            ease: 'power3.out',
            overwrite: true,
          })
        })
    }, root)
    const finish = () => {
      if (media.matches)
        context
          .getTweens()
          .forEach((tween: gsap.core.Tween) => tween.progress(1))
    }
    media.addEventListener('change', finish)
    return () => {
      media.removeEventListener('change', finish)
      context.kill(false) // Keep current transforms if another selection interrupts this one.
      gesture.current = null
    }
  }, [active, images.length, enabled])

  return (
    <div
      className={styles.carousel}
      ref={root}
      role="region"
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
      aria-roledescription={locale === 'fa' ? 'چرخ‌وفلک تصاویر' : 'carousel'}
      aria-label={`${label} — ${copy.gallery}`}
      data-project-carousel
      data-selected-slide={active}
      onKeyDown={(event) => {
        if (!enabled || images.length < 2) return
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          go(active + ((event.key === 'ArrowRight') !== rtl ? 1 : -1))
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault()
          go(event.key === 'Home' ? 0 : images.length - 1)
        }
      }}
    >
      <div
        className={styles.stage}
        tabIndex={images.length > 1 ? 0 : undefined}
        aria-label={images.length > 1 ? copy.gallery : undefined}
        onPointerDown={(event) => {
          if (
            !enabled ||
            images.length < 2 ||
            !event.isPrimary ||
            event.button !== 0
          )
            return
          gesture.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            horizontal: false,
          }
        }}
        onPointerMove={(event) => {
          const start = gesture.current
          if (!start || start.id !== event.pointerId) return
          const dx = Math.abs(event.clientX - start.x)
          const dy = Math.abs(event.clientY - start.y)
          if (!start.horizontal && dy > 10 && dy > dx) {
            gesture.current = null
            return
          }
          if (!start.horizontal && dx > 10 && dx > dy * 1.3) {
            start.horizontal = true
            event.currentTarget.setPointerCapture(event.pointerId)
          }
        }}
        onPointerUp={(event) => {
          const start = gesture.current
          gesture.current = null
          if (!start || start.id !== event.pointerId || !start.horizontal)
            return
          const dx = event.clientX - start.x
          if (Math.abs(dx) < 40) return
          const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
          go(active + (dx < 0 !== rtl ? 1 : -1))
        }}
        onPointerCancel={() => {
          gesture.current = null
        }}
        onLostPointerCapture={() => {
          gesture.current = null
        }}
      >
        {images.length === 0 ? (
          <p className={styles.empty}>{copy.empty}</p>
        ) : (
          images.map((image, index) => (
            <figure
              className={styles.slide}
              key={image.src}
              data-carousel-slide
              role="group"
              aria-roledescription={locale === 'fa' ? 'اسلاید' : 'slide'}
              aria-label={`${copy.image} ${numberFormat.format(index + 1)} ${copy.of} ${numberFormat.format(images.length)}`}
              aria-hidden={index !== active}
              style={{ zIndex: images.length - index }}
            >
              {/* Native lazy images preserve static export and supplied screenshot dimensions. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={diagramUrl(
                  image,
                  locale,
                  still || !enabled || index !== active,
                )}
                alt={locale === 'fa' ? (image.altFa ?? image.alt) : image.alt}
                width={image.width}
                height={image.height}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </figure>
          ))
        )}
      </div>
      {images.length > 1 && (
        <div className={styles.controls}>
          {images[active]?.diagram === 'animated' && (
            <DiagramToggle still={still} toggle={() => setStill(!still)} />
          )}
          <button
            type="button"
            aria-label={copy.previous}
            onClick={() => go(active - 1)}
          >
            <span className={styles.arrow} aria-hidden="true">
              {locale === 'fa' ? '→' : '←'}
            </span>
          </button>
          <div className={styles.indicators}>
            {images.map((image, index) => (
              <button
                type="button"
                key={image.src}
                aria-label={`${copy.image} ${numberFormat.format(index + 1)} ${copy.of} ${numberFormat.format(images.length)}`}
                aria-pressed={index === active}
                onClick={() => go(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={copy.next}
            onClick={() => go(active + 1)}
          >
            <span className={styles.arrow} aria-hidden="true">
              {locale === 'fa' ? '←' : '→'}
            </span>
          </button>
        </div>
      )}
      {images.length > 0 && (
        <span className={styles.status} aria-live="polite" aria-atomic="true">
          {copy.image} {numberFormat.format(active + 1)} {copy.of}{' '}
          {numberFormat.format(images.length)}
        </span>
      )}
    </div>
  )
}
