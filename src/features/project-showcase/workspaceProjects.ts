import { projects } from '@/data/projects'

export const workspaceProjects = [
  ...projects,
  {
    slug: 'motion-agency',
    title: 'Motion Agency',
    category: 'Creative tooling · Motion graphics',
    description:
      'An AI-assisted motion graphics framework that connects multi-agent creative workflows to a shared animation runtime, rendering, and automated QA.',
  },
] as const
