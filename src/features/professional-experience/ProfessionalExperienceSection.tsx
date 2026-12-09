import {
  professionalExperience,
  professionalExperienceCopy,
  type ExperienceLocale,
} from '@/data/professionalExperience'
import { ExperienceTimeline } from './ExperienceTimeline'
import styles from './ProfessionalExperience.module.css'

export function ProfessionalExperienceSection({
  locale = 'en',
}: {
  locale?: ExperienceLocale
}) {
  const copy = professionalExperienceCopy[locale]
  const chapters = professionalExperience.map(({ id, [locale]: details }) => ({
    id,
    ...details,
  }))

  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
      lang={locale}
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
    >
      <ExperienceTimeline chapters={chapters} locale={locale} copy={copy}>
        <header className={styles.heading} data-experience-heading>
          <p className="section-label">{copy.eyebrow}</p>
          <h2 id="experience-title">{copy.title}</h2>
        </header>
      </ExperienceTimeline>
    </section>
  )
}
