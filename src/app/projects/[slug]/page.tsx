import Link from 'next/link'
import { notFound } from 'next/navigation'
import { projects } from '@/data/projects'

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)

  if (!project) notFound()

  return (
    <main className="project-card">
      <Link className="back" href="/">← Back to portfolio</Link>
      <p className="eyebrow">Project</p>
      <h1>{project.title}</h1>
      <p className="description">{project.description}</p>
      <p className="footer">Selected project · 2026</p>
    </main>
  )
}
