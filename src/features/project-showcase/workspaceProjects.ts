import { projects } from '@/data/projects'

export const workspaceProjects = [
  ...projects,
  {
    slug: 'motion-agency',
    title: 'Motion Agency',
    category: 'Creative workflow · AI / Python / motion',
    description:
      'A documented three-session creative workflow for turning approved storyboards and music timing reports into code-authored motion graphics and local video captures.',
  },
] as const
