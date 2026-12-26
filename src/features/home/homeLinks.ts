const basePath = process.env.NODE_ENV === 'production' ? '/portfolio' : ''

export const homeLinks = {
  resumes: {
    en: `${basePath}/downloads/Resume.pdf`,
    fa: `${basePath}/downloads/Resume-FA.pdf`,
  },
} as const
