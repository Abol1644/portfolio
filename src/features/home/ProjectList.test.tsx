import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectList } from './ProjectList'
import { projects } from '@/data/projects'
import { publishActiveProject } from '@/features/experience/projectsScene'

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
vi.mock('gsap', () => ({
  gsap: {
    context: (callback: () => void) => {
      callback()
      return { kill: vi.fn(), getTweens: () => [] }
    },
    to: vi.fn(),
    set: vi.fn(),
  },
}))

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  cleanup()
  publishActiveProject(null)
  vi.unstubAllGlobals()
})

describe('selected projects', () => {
  it('starts collapsed, allows one open project, and retains every existing destination', () => {
    render(<ProjectList />)
    for (const project of projects) {
      const button = screen.getByRole('button', {
        name: new RegExp(project.title),
      })
      expect(button.getAttribute('aria-expanded')).toBe('false')
      fireEvent.click(button)
      expect(button.getAttribute('aria-expanded')).toBe('true')
      expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1)
      expect(
        screen
          .getByRole('link', { name: `View Project — ${project.title}` })
          .getAttribute('href'),
      ).toBe(`/projects/${project.slug}/`)
      expect(
        document.querySelectorAll('[data-project-panel]:not([inert])'),
      ).toHaveLength(1)
    }
    fireEvent.click(screen.getByRole('button', { name: /Codex CoS Team/ }))
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0)
  })
})
