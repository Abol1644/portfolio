import Link from 'next/link'
import { projects } from '@/data/projects'

export default function HomePage() {
  return (
    <main className="home">
      <p className="section-label">Portfolio · 2026</p>
      <h1>Welcome to my portfolio.</h1>
      <p className="intro">A selection of projects I have built and worked on.</p>
      <p className="section-label">Selected projects</p>
      <ul className="project-list">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link className="project-link" href={`/projects/${project.slug}/`}>
              <span>{project.title}</span><span aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
