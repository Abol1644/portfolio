import Link from 'next/link'
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward'
import { projects } from '@/data/projects'
import styles from './ProjectList.module.css'

export function ProjectList() {
  return (
    <div data-projects-track>
      <section
        className={styles.section}
        id="projects"
        aria-labelledby="projects-title"
      >
        <div className={styles.content}>
          <div className={styles.heading} data-projects-reveal>
            <p className="section-label">Selected work</p>
            <h2 id="projects-title">Projects</h2>
          </div>
          <ul className={styles.list}>
            {projects.map((project, index) => (
              <li
                key={project.slug}
                className={styles.row}
                data-projects-reveal
              >
                <Link
                  href={`/projects/${project.slug}/`}
                  className={styles.link}
                >
                  <span className={styles.number}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.title}>{project.title}</span>
                  <ArrowOutwardIcon aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
