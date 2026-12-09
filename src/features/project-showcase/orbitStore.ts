import desktop from '@/assets/images/home-desktop.png'
import mobile from '@/assets/images/home-mobile.png'
import signIn from '@/assets/images/sign-in.png'
import desktopPreview from '@/assets/images/home-desktop-preview.webp'
import mobilePreview from '@/assets/images/home-mobile-preview.webp'
import signInPreview from '@/assets/images/sign-in-preview.webp'
import logo from '@/assets/images/logo-preview.webp'
import type { Presentation } from './presentation'

export const orbitStore: Presentation = {
  category: 'Digital commerce',
  scope: 'Brand identity & interface',
  media: [
    {
      image: desktop,
      preview: desktopPreview,
      label: 'Storefront · Desktop',
      alt: 'Desktop catalog search and category shortcuts framed by ASCII orbital artwork.',
    },
    {
      image: mobile,
      preview: mobilePreview,
      label: 'Storefront · Mobile',
      alt: 'Compact navigation and storefront search on a narrow phone screen.',
    },
    {
      image: signIn,
      preview: signInPreview,
      label: 'Sign-in · Desktop',
      alt: 'Persian sign-in form on the right beside the orbital illustration.',
    },
  ],
  topics: [
    {
      title: 'Overview',
      caption: 'Storefront',
      note: 'Orbit Store brings AI API services and Counter-Strike 2 items into one searchable storefront. Category shortcuts sit just below the search field.',
      visual: { kind: 'screens', indices: [0] },
    },
    {
      title: 'Visual Identity',
      caption: 'Brand study',
      note: 'Saturn’s rings shape the mark and the orbital artwork. The same teal draws attention to search filters and sign-in actions.',
      visual: {
        kind: 'identity',
        logo,
        alt: 'Teal planet with a tilted Saturn-like ring',
        palette: [
          { name: 'Accent', hex: '#4ADBB0' },
          { name: 'Surface', hex: '#161D1B' },
          { name: 'Background', hex: '#0C1110' },
        ],
      },
    },
    {
      title: 'Responsive Design',
      caption: 'Desktop and mobile',
      note: 'On mobile, a compact menu replaces the navigation links. Search and categories stay together beneath the headline.',
      visual: { kind: 'screens', indices: [0, 1] },
    },
    {
      title: 'Authentication',
      caption: 'Persian sign-in',
      note: 'The right-to-left sign-in form sits on the right. Orbital artwork fills the opposite side, leaving the fields and primary action easy to scan.',
      visual: { kind: 'screens', indices: [2] },
    },
    {
      title: 'Engineering',
      caption: 'Frontend implementation',
      note: 'The storefront uses Next.js, React and TypeScript. Shared visual rules connect the catalog and authentication screens.',
      visual: {
        kind: 'engineering',
        stack: ['Next.js', 'React', 'TypeScript'],
        highlights: [
          {
            title: 'Responsive interface',
            text: 'Navigation condenses on mobile while catalog search stays visible.',
          },
          {
            title: 'Design system',
            text: 'Rounded inputs, dark surfaces and teal actions recur across both interfaces.',
          },
        ],
      },
    },
  ],
}
