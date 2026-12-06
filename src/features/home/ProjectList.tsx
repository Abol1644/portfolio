import Link from 'next/link'
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward'
import { projects } from '@/data/projects'
import styles from './ProjectList.module.css'

export function ProjectList() {
  return (
    <section
      className={styles.section}
      id="projects"
      aria-labelledby="projects-title"
    >
      <div className={styles.heading}>
        <p className="section-label">Selected work</p>
        <h2 id="projects-title">Projects</h2>
      </div>
      <ul className={styles.list}>
        {projects.map((project, index) => (
          <li key={project.slug}>
            <Link href={`/projects/${project.slug}/`} className={styles.link}>
              <span className={styles.number}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={styles.title}>{project.title}</span>
              <ArrowOutwardIcon aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
