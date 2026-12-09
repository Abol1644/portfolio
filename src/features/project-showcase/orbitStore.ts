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
      note: 'Orbit Store is being built around two product lines: pay-as-you-go AI APIs and Counter-Strike 2 items. This screen shows the implemented search-first storefront design; live paid fulfillment remains part of the rollout roadmap.',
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
      note: 'I worked across UI design and frontend engineering. The Next.js and TypeScript app combines bilingual presentation with Supabase-backed authentication, role-aware access and a catalog foundation; the payment and API gateway rollout is still in progress.',
      visual: {
        kind: 'engineering',
        stack: ['Next.js', 'React', 'TypeScript', 'Supabase'],
        highlights: [
          {
            title: 'Bilingual product experience',
            text: 'Responsive English and Persian interfaces share search, catalog and sign-in patterns.',
          },
          {
            title: 'Authentication and catalog foundation',
            text: 'Supabase Auth, roles and database access policies support the expanding commerce interface.',
          },
        ],
      },
    },
  ],
}
