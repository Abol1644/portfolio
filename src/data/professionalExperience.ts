export type ExperienceChapter = {
  id: string
  company: string
  role: string
  period: string
  summary: string
  highlights: readonly string[]
}

export const professionalExperienceCopy = {
  eyebrow: '04 / Professional Journey',
  title: 'Experience.',
  timeline: 'Career timeline',
  chapter: 'Chapter',
} as const

// Source: docs/Resume.pdf, Professional Experience and Selected Project.
export const professionalExperience: readonly ExperienceChapter[] = [
  {
    id: 'eskan-tisheh',
    company: 'Eskan Tisheh',
    role: 'Senior Front-End Designer & Developer',
    period: 'Jul 2024 – Present',
    summary:
      'I design and build enterprise CRM and ERP applications, from interface design through front-end implementation.',
    highlights: [
      'Designed and developed Tisheh Manager, a business platform for sales, orders, warehouses, and distribution.',
      'Migrated the front end from Blazor to React.',
      'Built responsive interfaces and reusable components, and integrated REST APIs.',
      'Built AI-assisted workflows for design, development, and content automation.',
    ],
  },
]
