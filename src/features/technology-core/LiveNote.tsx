'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { useLocale } from '@/i18n/Locale'
import { gsap } from 'gsap'
import styles from './TechnologyCore.module.css'

export type Note = { title: string; category?: string; description: string }

export function LiveNote({ note }: { note: Note }) {
  const { locale } = useLocale()
  const content = useRef<HTMLDivElement>(null)
  const initial = useRef(true)
  const [displayed, setDisplayed] = useState(note)

  useLayoutEffect(() => {
    if (
      displayed.title === note.title &&
      displayed.description === note.description &&
      displayed.category === note.category
    )
      return
    const node = content.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = requestAnimationFrame(() => setDisplayed(note))
      return () => cancelAnimationFrame(frame)
    }

    const animation = gsap.to(node, {
      opacity: 0,
      y: -4,
      filter: 'blur(3px)',
      duration: 0.075,
      ease: 'power1.in',
      onComplete: () => setDisplayed(note),
    })
    return () => {
      animation.kill()
      gsap.set(node, { clearProps: 'opacity,transform,filter' })
    }
  }, [displayed, note])

  useLayoutEffect(() => {
    if (initial.current) {
      initial.current = false
      return
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const node = content.current!
    const animation = gsap.fromTo(
      node,
      { opacity: 0.15, y: 7, filter: 'blur(4px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.22,
        ease: 'power2.out',
      },
    )
    return () => {
      animation.kill()
      gsap.set(node, { clearProps: 'opacity,transform,filter' })
    }
  }, [displayed.title])

  return (
    <aside
      id="technology-inspection"
      className={styles.inspection}
      aria-label={locale === 'fa' ? 'یادداشت زنده' : 'Live Note'}
    >
      <div className={styles.noteContent} ref={content} aria-hidden="true">
        <div className={styles.noteTitle}>
          <strong>{displayed.title}</strong>
          {displayed.category && <span>{displayed.category}</span>}
        </div>
        <p>{displayed.description}</p>
      </div>
      <div className={styles.assistiveNote} role="status" aria-atomic="true">
        {note.title}. {note.category && note.category + '. '}
        {note.description}
      </div>
    </aside>
  )
}
