'use client'

import { useLocale } from '@/i18n/Locale'
import { technologyCopyFa } from '@/i18n/experience.fa'
import {
  technologies as sourceTechnologies,
  technologyCoreCopy,
} from '@/data/technologies'
import { OrbitalSystem } from './OrbitalSystem'
import { orbitConfig } from './technologyCoreConfig'
import styles from './TechnologyCore.module.css'

export function TechnologyCoreSection() {
  const { locale } = useLocale()
  const copy = locale === 'fa' ? technologyCopyFa : technologyCoreCopy
  const technologies =
    locale === 'fa'
      ? sourceTechnologies.map((item) => ({
          ...item,
          description:
            technologyCopyFa.technologies[
              item.id as keyof typeof technologyCopyFa.technologies
            ] ?? item.description,
        }))
      : sourceTechnologies
  return (
    <section
      id="technology-core"
      className={styles.section}
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
      aria-labelledby="technology-core-title"
    >
      <div className={styles.heading} data-toolkit-enter>
        <p className="section-label">{copy.eyebrow}</p>
        <h2 id="technology-core-title">{copy.title}</h2>
      </div>
      <OrbitalSystem
        technologies={technologies}
        copy={copy}
        logoSrc={
          process.env.NODE_ENV === 'production'
            ? '/portfolio/icon.svg'
            : '/icon.svg'
        }
      />
      <details className={styles.readable}>
        <summary>{copy.listTitle}</summary>
        <div className={styles.categories}>
          {orbitConfig.map((orbit) => (
            <div key={orbit.id}>
              <h4>{copy.categories[orbit.id]}</h4>
              <ul>
                {technologies
                  .filter((technology) => technology.orbit === orbit.id)
                  .map((technology) => (
                    <li key={technology.id}>
                      <strong>{technology.name}</strong>
                      <p>{technology.description}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
    </section>
  )
}
