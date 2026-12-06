export const introConfig = {
  readinessTimeoutMs: 4000,
  failOpenTimeoutMs: 9000,
  ring: { duration: 0.22, scale: 0.8, ease: 'power2.in' },
  overlay: { start: 0.1, duration: 0.55, ease: 'power3.inOut' },
  portrait: {
    duration: 1.4,
    x: -100,
    scale: 0.8,
    blur: 14,
    ease: 'power3.out',
  },
  light: {
    duration: 2.05,
    fromOpacity: 0.2,
    ease: 'power2.inOut',
  },
  name: {
    yPercent: -45,
    blur: 10,
    duration: 0.95,
    stagger: 0.065,
    lineOffset: 0.2,
    ease: 'power4.out',
  },
  copy: {
    yPercent: -40,
    blur: 7,
    duration: 0.65,
    stagger: 0.045,
    descriptionOffset: 0.12,
    ease: 'power3.out',
  },
  mobile: { portraitX: -30, portraitDuration: 0.7, lightDuration: 1 },
  labels: {
    ready: 0,
    portrait: 0.35,
    light: 0.6,
    name: 1.65,
    roles: 2.25,
  },
} as const

export type IntroState = 'boot' | 'waiting' | 'intro' | 'complete' | 'failed'
