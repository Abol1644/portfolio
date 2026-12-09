import type { ReactNode } from 'react'
import { Workspace } from '@/features/project-showcase/Workspace'

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return <Workspace>{children}</Workspace>
}
