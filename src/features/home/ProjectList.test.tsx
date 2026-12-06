import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProjectList } from './ProjectList'
import { projects } from '@/data/projects'

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: React.PropsWithChildren<{ href: string }>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

describe('selected projects', () => {
  it('links every existing project to its detail route', () => {
    render(<ProjectList />)
    for (const project of projects) {
      expect(
        screen
          .getByRole('link', { name: new RegExp(project.title) })
          .getAttribute('href'),
      ).toBe(`/projects/${project.slug}/`)
    }
  })
})
