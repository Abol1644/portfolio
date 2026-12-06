export const homeLinks = {
  // Replace with the published GitHub URL when the résumé moves there.
  resume: `${process.env.NODE_ENV === 'production' ? '/portfolio' : ''}/downloads/Resume.pdf`,
} as const
