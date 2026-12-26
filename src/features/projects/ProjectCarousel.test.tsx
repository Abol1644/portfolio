import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectCarousel } from './ProjectCarousel'

vi.mock('gsap', () => ({
  gsap: {
    context: (callback: () => void) => {
      callback()
      return { kill: vi.fn(), getTweens: () => [] }
    },
    to: vi.fn(),
  },
}))
beforeEach(() =>
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })),
)
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
const images = Array.from({ length: 4 }, (_, index) => ({
  src: `/fixture-${index}.svg`,
  alt: `Fixture ${index}`,
  width: 800,
  height: 500,
}))

describe('project carousel', () => {
  for (const count of [0, 1, 2, 4]) {
    it(`handles ${count} images without cloning assets`, () => {
      const { container } = render(
        <ProjectCarousel images={images.slice(0, count)} label="Fixture" />,
      )
      expect(container.querySelectorAll('img')).toHaveLength(count)
      expect(
        screen.queryAllByRole('button', { name: 'Next image' }),
      ).toHaveLength(count > 1 ? 1 : 0)
      if (!count)
        expect(
          screen.getByText('Project screenshots are not available yet.'),
        ).toBeDefined()
    })
  }
  it('wraps and uses the latest selection for rapid controls, indicators and keyboard', () => {
    render(<ProjectCarousel images={images} label="Fixture" />)
    const region = screen.getByRole('region')
    fireEvent.click(screen.getByRole('button', { name: 'Previous image' }))
    expect(region.getAttribute('data-selected-slide')).toBe('3')
    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(region.getAttribute('data-selected-slide')).toBe('0')
    fireEvent.click(screen.getByRole('button', { name: 'Image 3 of 4' }))
    fireEvent.keyDown(region, { key: 'ArrowRight' })
    expect(region.getAttribute('data-selected-slide')).toBe('3')
    fireEvent.keyDown(region, { key: 'Home' })
    expect(region.getAttribute('data-selected-slide')).toBe('0')
    fireEvent.keyDown(region, { key: 'End' })
    expect(region.getAttribute('data-selected-slide')).toBe('3')
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })
})
