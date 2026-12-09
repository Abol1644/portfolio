import { notFound } from 'next/navigation'
import { ProjectShowcase } from '@/features/project-showcase/ProjectShowcase'
import { orbitStore } from '@/features/project-showcase/orbitStore'
import { projectPresentations } from '@/features/project-showcase/projectPresentations'
import { workspaceProjects } from '@/features/project-showcase/workspaceProjects'

type ProjectPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return workspaceProjects.map(({ slug }) => ({ slug }))
}

async function currentProject({ params }: ProjectPageProps) {
  const { slug } = await params
  return (
    workspaceProjects.find((project) => project.slug === slug) ?? notFound()
  )
}

export async function generateMetadata(props: ProjectPageProps) {
  const project = await currentProject(props)
  return {
    title: project.title + ' | Abolfazl Bagheri',
    description: project.description,
  }
}

export default async function ProjectPage(props: ProjectPageProps) {
  const project = await currentProject(props)
  return (
    <ProjectShowcase
      key={project.slug}
      project={project}
      presentation={
        project.slug === 'orbit-store'
          ? orbitStore
          : projectPresentations[project.slug]
      }
    />
  )
}
