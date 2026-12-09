'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import styles from './TechnologyCore.module.css'

export type Note = { title: string; category?: string; description: string }

export function LiveNote({ note, paused }: { note: Note; paused: boolean }) {
  const content = useRef<HTMLDivElement>(null)
  const initial = useRef(true)
  const [displayed, setDisplayed] = useState(note)
  const current = paused ? note : displayed

  useLayoutEffect(() => {
    if (displayed.title === note.title) return
    const node = content.current!
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
  }, [displayed.title, note, paused])

  useLayoutEffect(() => {
    if (initial.current) {
      initial.current = false
      return
    }
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
  }, [current.title, paused])

  return (
    <aside
      id="technology-inspection"
      className={styles.inspection}
      aria-label="Live Note"
    >
      <div className={styles.noteContent} ref={content} aria-hidden="true">
        <div className={styles.noteTitle}>
          <strong>{current.title}</strong>
          {current.category && <span>{current.category}</span>}
        </div>
        <p>{current.description}</p>
      </div>
      <div className={styles.assistiveNote} role="status" aria-atomic="true">
        {note.title}. {note.category && note.category + '. '}
        {note.description}
      </div>
    </aside>
  )
}
