export type OrbitId = 'design' | 'engineering' | 'workflow'

export type Technology = {
  id: string
  name: string
  orbit: OrbitId
  iconSrc?: string
  textMark?: string
  description: string
}

const asset = (filename: string) =>
  `${process.env.NODE_ENV === 'production' ? '/portfolio' : ''}/images/technologies/${filename}`

export const technologies: readonly Technology[] = [
  {
    id: 'figma',
    name: 'Figma',
    orbit: 'design',
    iconSrc: asset('figma.svg'),
    description:
      'Prototype interfaces and document reusable components before development.',
  },
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    orbit: 'design',
    iconSrc: asset('photoshop.svg'),
    description:
      'Retouch images, build composites, and prepare raster assets for screens.',
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    orbit: 'design',
    iconSrc: asset('illustrator.svg'),
    description:
      'Create scalable illustrations, icons, and brand assets for web and print.',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    orbit: 'design',
    iconSrc: asset('aftereffects.svg'),
    description:
      'Animate typography and graphics, and composite layered visual effects.',
  },
  {
    id: 'premiere-pro',
    name: 'Adobe Premiere Pro',
    orbit: 'design',
    iconSrc: asset('premierepro.svg'),
    description:
      'Edit footage, sync audio, and deliver finished video in the formats each channel needs.',
  },
  {
    id: 'html5',
    name: 'HTML5',
    orbit: 'engineering',
    iconSrc: asset('html5.svg'),
    description:
      'Structure pages with semantic elements, accessible forms, and native media.',
  },
  {
    id: 'css3',
    name: 'CSS3',
    orbit: 'engineering',
    iconSrc: asset('css3.svg'),
    description:
      'Build responsive layouts and define typography, visual states, and transitions.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    orbit: 'engineering',
    iconSrc: asset('javascript.svg'),
    description:
      'Handle browser events, update interfaces, and coordinate asynchronous work.',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    orbit: 'engineering',
    iconSrc: asset('typescript.svg'),
    description:
      'Catch mismatches in component props and data contracts before runtime.',
  },
  {
    id: 'react',
    name: 'React',
    orbit: 'engineering',
    iconSrc: asset('react.svg'),
    description:
      'Build reusable components that keep the interface in sync with application state.',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    orbit: 'engineering',
    iconSrc: asset('nextjs.svg'),
    description:
      'Organize React applications around routes and render pages on the server or at build time.',
  },
  {
    id: 'vite',
    name: 'Vite',
    orbit: 'engineering',
    iconSrc: asset('vite.svg'),
    description:
      'Run a fast development server with hot updates and bundle the app for production.',
  },
  {
    id: 'material-ui',
    name: 'Material UI',
    orbit: 'engineering',
    iconSrc: asset('materialui.svg'),
    description:
      'Assemble React interfaces with themed Material Design components and controls.',
  },
  {
    id: 'heroui',
    name: 'HeroUI',
    orbit: 'engineering',
    iconSrc: asset('heroui.svg'),
    description:
      'Build React interfaces with accessible, themeable controls for common interactions.',
  },
  {
    id: 'zustand',
    name: 'Zustand',
    orbit: 'engineering',
    iconSrc: asset('zustand.png'),
    description:
      'Share client state across components and subscribe to the values each view needs.',
  },
  {
    id: 'tanstack-query',
    name: 'TanStack Query',
    orbit: 'engineering',
    iconSrc: asset('tanstack-query.png'),
    description:
      'Cache server data and coordinate loading, background refetches, and mutations.',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    orbit: 'engineering',
    iconSrc: asset('supabase.svg'),
    description:
      'Build data-backed applications with hosted Postgres, authentication, and file storage.',
  },
  {
    id: 'gsap',
    name: 'GSAP + ScrollTrigger',
    orbit: 'workflow',
    iconSrc: asset('gsap.svg'),
    description:
      'Sequence web animation on timelines and coordinate playback with scroll position.',
  },
  {
    id: 'svg',
    name: 'SVG',
    orbit: 'workflow',
    iconSrc: asset('svg.svg'),
    description:
      'Draw crisp icons, diagrams, and illustrations that scale and can be animated on the web.',
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    orbit: 'workflow',
    iconSrc: asset('opencode.svg'),
    description:
      'Work through a codebase from the terminal to investigate issues and make changes with an AI agent.',
  },
  {
    id: 'webgl-glsl',
    name: 'WebGL / GLSL',
    orbit: 'workflow',
    iconSrc: asset('webgl.svg'),
    description:
      'Render GPU-powered browser graphics and use shaders to shape geometry, color, and effects.',
  },
  {
    id: 'git',
    name: 'Git',
    orbit: 'workflow',
    iconSrc: asset('git.svg'),
    description:
      'Track changes, isolate work on branches, and recover earlier versions.',
  },
  {
    id: 'github',
    name: 'GitHub',
    orbit: 'workflow',
    iconSrc: asset('github.svg'),
    description:
      'Review changes through pull requests and automate checks and releases with Actions.',
  },
  {
    id: 'codex',
    name: 'Codex',
    orbit: 'workflow',
    textMark: 'Codex',
    description:
      'Explore a codebase, draft changes, and run checks with an AI coding agent.',
  },
  {
    id: 'claude',
    name: 'Claude',
    orbit: 'workflow',
    iconSrc: asset('claude.svg'),
    description:
      'Explore design directions, synthesize research, and refine technical drafts through conversation.',
  },
  {
    id: 'vitest',
    name: 'Vitest',
    orbit: 'workflow',
    iconSrc: asset('vitest.svg'),
    description:
      'Run fast unit and component tests to catch regressions during development.',
  },
  {
    id: 'playwright',
    name: 'Playwright',
    orbit: 'workflow',
    iconSrc: asset('playwright.svg'),
    description:
      'Exercise complete user flows in browsers and verify that production pages behave as intended.',
  },
]

export const technologyCoreCopy = {
  eyebrow: '03 / Expertise',
  title: 'My Toolkit.',
  headline: 'Ideas into experiences.',
  diagram: 'Three technology orbits around the Abolfazl Bagheri monogram',
  inspect:
    'Explore a tool or category to see where it fits, from concept to production.',
  pause: 'Pause motion',
  resume: 'Resume motion',
  dismiss: 'Dismiss inspection',
  listTitle: 'Browse all technologies',
  categoryDescriptions: {
    design:
      'Develop ideas through interface design, prototypes, imagery, and motion studies.',
    engineering:
      'Turn interface concepts into responsive applications with reusable components and reliable data.',
    workflow:
      'Bring interfaces to life, review changes, and verify how the work behaves before release.',
  },
  categories: {
    design: 'Design',
    engineering: 'Engineering',
    workflow: 'Motion & Workflow',
  },
} as const

export type TechnologyCoreCopy = {
  [Key in keyof typeof technologyCoreCopy]: Key extends
    'categories' | 'categoryDescriptions'
    ? Record<OrbitId, string>
    : string
}
