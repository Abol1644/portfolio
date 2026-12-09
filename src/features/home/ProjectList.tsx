'use client'

import Link from 'next/link'
import { useLocale } from '@/i18n/Locale'
import { projectsFa } from '@/i18n/projects.fa'
import { homeFa } from '@/i18n/home.fa'
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { gsap } from 'gsap'
import { projects } from '@/data/projects'
import {
  getActiveProject,
  publishActiveProject,
  selectProject,
  subscribeToActiveProject,
} from '@/features/experience/projectsScene'
import { ProjectCarousel } from '@/features/projects/ProjectCarousel'
import styles from './ProjectList.module.css'

const serverSnapshot = () => null

export function ProjectList() {
  const { locale } = useLocale()
  const fa = locale === 'fa'
  const projectNumber = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
  })
  const active = useSyncExternalStore(
    subscribeToActiveProject,
    getActiveProject,
    serverSnapshot,
  )
  const root = useRef<HTMLElement>(null)

  useEffect(() => () => publishActiveProject(null), [])
  useLayoutEffect(() => {
    const section = root.current
    if (!section) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const context = gsap.context(() => {
      section
        .querySelectorAll<HTMLElement>('[data-project-panel]')
        .forEach((panel) => {
          const open = panel.dataset.projectPanel === active
          const content = panel.firstElementChild!
          gsap.to(panel, {
            height: open ? content.getBoundingClientRect().height : 0,
            duration: media.matches ? 0 : 0.48,
            ease: 'power2.inOut',
            overwrite: true,
          })
          gsap.to(content, {
            clipPath: open ? 'inset(-12% -12% -20%)' : 'inset(0 0 100%)',
            duration: media.matches ? 0 : open ? 0.42 : 0.24,
            ease: open ? 'power2.out' : 'power2.in',
            overwrite: true,
          })
          gsap.to(content.children, {
            opacity: open ? 1 : 0,
            y: open ? 0 : 12,
            duration: media.matches ? 0 : open ? 0.32 : 0.18,
            ease: 'power2.out',
            stagger: open && !media.matches ? 0.05 : 0,
            delay: open && !media.matches ? 0.04 : 0,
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
    const sizes = new WeakMap<Element, number>()
    const resize = new ResizeObserver((entries) => {
      if (
        !entries
          .map(({ target }) => {
            const height = target.getBoundingClientRect().height
            const changed = sizes.get(target) !== height
            sizes.set(target, height)
            return changed
          })
          .some(Boolean)
      )
        return
      // Only panel dimensions change. Never refresh the scroll controller for an accordion.
      section
        .querySelectorAll<HTMLElement>('[data-project-panel]')
        .forEach((panel) => {
          if (panel.dataset.projectPanel === active) {
            gsap.killTweensOf(panel, 'height')
            gsap.set(panel, {
              height: panel.firstElementChild!.getBoundingClientRect().height,
            })
          }
        })
    })
    section.querySelectorAll('[data-project-content]').forEach((content) => {
      sizes.set(content, content.getBoundingClientRect().height)
      resize.observe(content)
    })
    media.addEventListener('change', finish)
    return () => {
      resize.disconnect()
      media.removeEventListener('change', finish)
      context.kill(false)
    }
  }, [active])

  return (
    <div data-projects-track>
      <section
        ref={root}
        className={styles.section}
        id="projects"
        dir={fa ? 'rtl' : 'ltr'}
        aria-labelledby="projects-title"
      >
        <div className={styles.content}>
          <div className={styles.heading} data-projects-reveal>
            <p className="section-label">
              {fa ? homeFa.projects.eyebrow : 'Selected work'}
            </p>
            <h2 id="projects-title">
              {fa ? homeFa.projects.title : 'Projects'}
            </h2>
          </div>
          <ul className={styles.list}>
            {projects.map((project, index) => {
              const copy = fa ? projectsFa[project.slug] : project
              const open = active === project.slug
              return (
                <li
                  key={project.slug}
                  className={styles.row}
                  data-projects-reveal
                >
                  <h3 className={styles.rowHeading}>
                    <button
                      type="button"
                      id={`project-toggle-${project.slug}`}
                      className={styles.link}
                      aria-expanded={open}
                      aria-controls={`project-panel-${project.slug}`}
                      onClick={() => selectProject(project.slug)}
                    >
                      <span className={styles.number}>
                        {projectNumber.format(index + 1)}
                      </span>
                      <span className={styles.title}>{project.title}</span>
                      <ArrowOutwardIcon
                        aria-hidden="true"
                        className={styles.rowArrow}
                      />
                    </button>
                  </h3>
                  <div
                    className={styles.panel}
                    id={`project-panel-${project.slug}`}
                    role="region"
                    aria-labelledby={`project-toggle-${project.slug}`}
                    aria-hidden={!open}
                    inert={!open}
                    data-project-panel={project.slug}
                  >
                    <div className={styles.panelContent} data-project-content>
                      <div className={styles.details}>
                        <p className={styles.category}>{copy.category}</p>
                        <p className={styles.description}>{copy.description}</p>
                        <Link
                          href={`/projects/${project.slug}/`}
                          prefetch={false}
                          className={styles.cta}
                          aria-label={
                            fa
                              ? homeFa.projects.viewProjectLabel(project.title)
                              : `View Project — ${project.title}`
                          }
                        >
                          {fa ? homeFa.projects.viewProject : 'View Project'}{' '}
                          <ArrowOutwardIcon aria-hidden="true" />
                        </Link>
                      </div>
                      <ProjectCarousel
                        images={project.images}
                        label={project.title}
                        enabled={open}
                        copy={
                          fa
                            ? {
                                gallery: 'تصاویر پروژه',
                                empty: 'تصاویر پروژه هنوز آماده نیستند.',
                                previous: 'تصویر قبلی',
                                next: 'تصویر بعدی',
                                image: 'تصویر',
                                of: 'از',
                              }
                            : undefined
                        }
                      />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <noscript>
            <ul>
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link href={`/projects/${project.slug}/`}>
                    {project.title} — View Project
                  </Link>
                  <p>{project.description}</p>
                </li>
              ))}
            </ul>
          </noscript>
        </div>
      </section>
    </div>
  )
}
