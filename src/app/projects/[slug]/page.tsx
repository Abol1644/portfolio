import Link from 'next/link'
import { notFound } from 'next/navigation'
import { projects } from '@/data/projects'
import { ProjectShowcase } from '@/features/project-showcase/ProjectShowcase'
import { orbitStore } from '@/features/project-showcase/orbitStore'

type ProjectPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params
  if (slug === 'orbit-store') {
    return {
      title: 'Orbit Store | Abolfazl Bagheri',
      description: orbitStore.summary,
    }
  }
  return {}
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)

  if (!project) notFound()

  if (project.slug === 'orbit-store') {
    return (
      <ProjectShowcase
        title={project.title}
        presentation={orbitStore}
        navigation={{
          backHref: '/#projects',
          previousProject: projects.at(-1),
          nextProject: projects[projects.indexOf(project) + 1],
        }}
      />
    )
  }

  return (
    <main className="project-card">
      <Link className="back" href="/">
        ← Back to portfolio
      </Link>
      <p className="eyebrow">Project</p>
      <h1>{project.title}</h1>
      <p className="description">{project.description}</p>
      <p className="footer">Selected project · 2026</p>
    </main>
  )
}
