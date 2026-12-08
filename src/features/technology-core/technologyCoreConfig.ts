import type { OrbitId } from '@/data/technologies'

// At 560px, 80px between rings clears the 48px targets and their focus outlines.
// The 12-node ring has at least 78px between neighboring centers.
export const orbitConfig: readonly {
  id: OrbitId
  radius: number
  seconds: number
  direction: number
  offset: number
}[] = [
  { id: 'design', radius: 72, seconds: 25, direction: 1, offset: -90 },
  { id: 'engineering', radius: 152, seconds: 40, direction: -1, offset: -30 },
  { id: 'workflow', radius: 232, seconds: 58, direction: 1, offset: 30 },
]

export const compactOrbitMedia = '(max-width: 600px)'
