import {
  professionalExperience,
  professionalExperienceCopy as copy,
} from '@/data/professionalExperience'
import { ExperienceTimeline } from './ExperienceTimeline'
import styles from './ProfessionalExperience.module.css'

export function ProfessionalExperienceSection() {
  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <ExperienceTimeline chapters={professionalExperience}>
        <header className={styles.heading} data-experience-heading>
          <p className="section-label">{copy.eyebrow}</p>
          <h2 id="experience-title">{copy.title}</h2>
        </header>
      </ExperienceTimeline>
    </section>
  )
}
