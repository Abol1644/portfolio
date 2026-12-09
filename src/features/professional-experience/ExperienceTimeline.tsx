'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import type {
  ExperienceChapter,
  ExperienceLocale,
} from '@/data/professionalExperience'
import { experienceChapterEvent } from './experienceScene'
import styles from './ProfessionalExperience.module.css'

export function ExperienceTimeline({
  chapters,
  locale,
  copy,
  children,
}: {
  chapters: readonly ExperienceChapter[]
  locale: ExperienceLocale
  copy: { timeline: string; chapter: string }
  children: ReactNode
}) {
  const track = useRef<HTMLDivElement>(null)
  const [{ active, animateChapter }, setSelection] = useState<{
    active: number | null
    animateChapter: boolean
  }>({ active: null, animateChapter: false })

  useEffect(() => {
    const element = track.current
    const update = (event: Event) => {
      const index = (event as CustomEvent<number | null>).detail
      setSelection(({ active }) => ({
        active: index,
        animateChapter: index !== null && active !== null && index !== active,
      }))
    }
    element?.addEventListener(experienceChapterEvent, update)
    return () => element?.removeEventListener(experienceChapterEvent, update)
  }, [])

  const current = active ?? 0
  const chapterNumber = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
  }).format

  return (
    <div
      ref={track}
      className={styles.track}
      data-experience-track
      data-experience-motion={animateChapter || undefined}
      style={
        {
          '--chapter-index': current,
          '--chapter-count': chapters.length,
        } as CSSProperties
      }
    >
      {children}
      <div className={styles.composition} data-experience-composition>
        <nav className={styles.timeline} aria-label={copy.timeline}>
          <ol className={styles.entries}>
            {chapters.map(({ id, company, period }, index) => (
              <li key={id}>
                <a
                  href={`#experience-${id}`}
                  data-experience-index={index}
                  aria-current={index === active ? 'step' : undefined}
                >
                  <span className={styles.number} aria-hidden="true">
                    {chapterNumber(index + 1)}
                  </span>
                  <span className={styles.company}>
                    {company}
                    <span className={styles.timelinePeriod}>{period}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={styles.panels} data-experience-panels>
          {chapters.map((chapter, index) => (
            <ExperienceChapterPanel
              key={chapter.id}
              chapter={chapter}
              current={index === current}
              inactive={active !== null && index !== active}
            />
          ))}
        </div>
      </div>
      <div className={styles.progress} data-experience-progress>
        <span>
          <span className={styles.progressLabel}>{copy.chapter}</span>{' '}
          <bdi dir="ltr" data-experience-counter>
            {chapterNumber(current + 1)} / {chapterNumber(chapters.length)}
          </bdi>
        </span>
        <span className={styles.progressRule} aria-hidden="true" />
      </div>
    </div>
  )
}

function ExperienceChapterPanel({
  chapter,
  current,
  inactive,
}: {
  chapter: ExperienceChapter
  current: boolean
  inactive: boolean
}) {
  return (
    <article
      id={`experience-${chapter.id}`}
      className={styles.panel}
      data-experience-chapter
      data-current={current || undefined}
      inert={inactive || undefined}
    >
      <h3>{chapter.company}</h3>
      <p className={styles.role}>{chapter.role}</p>
      <p className={styles.period}>{chapter.period}</p>
      <p className={styles.summary}>{chapter.summary}</p>
      <ul className={styles.highlights}>
        {chapter.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
    </article>
  )
}
