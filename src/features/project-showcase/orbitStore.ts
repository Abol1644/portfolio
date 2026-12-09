import desktop from '@/assets/images/home-desktop.png'
import mobile from '@/assets/images/home-mobile.png'
import logo from '@/assets/images/logo.png'
import signIn from '@/assets/images/sign-in.png'
import type { ProjectPresentation } from './presentation'

export const orbitStore = {
  category: 'Digital commerce',
  scope: 'Brand identity & interface',
  summary:
    'A storefront for AI API services and Counter-Strike 2 items, built around a Saturn-inspired identity.',
  artboard: {
    workspace: true,
    media: [
      {
        placement: 'lead',
        image: desktop,
        label: 'Storefront · Desktop',
        alt: 'Orbit Store desktop home with a site navigation bar, catalog search and a teal orbital graphic.',
        note: {
          title: 'Catalog discovery',
          text: 'Search and category shortcuts sit at the center of the storefront, framed by ASCII orbital artwork.',
        },
      },
      {
        placement: 'companion',
        image: mobile,
        label: 'Storefront · Mobile',
        alt: 'Orbit Store mobile home with compact navigation, stacked headings, search and category links.',
        note: {
          title: 'Responsive layout',
          text: 'Compact navigation leaves room for search and categories on a narrow screen.',
        },
      },
      {
        placement: 'detail',
        image: signIn,
        label: 'Sign-in · Desktop',
        alt: 'Persian Orbit Store sign-in screen with a right-to-left form beside orbital artwork.',
        note: {
          title: 'Right-to-left sign-in',
          text: 'The Persian authentication screen places the sign-in form on the right and carries the orbital motif into the layout.',
        },
      },
    ],
    identity: {
      image: logo,
      alt: 'Orbit Store brand mark, a teal planet encircled by a Saturn-like ring.',
      colors: [
        { name: 'Accent', hex: '#4ADBB0' },
        { name: 'Surface', hex: '#161D1B' },
        { name: 'Background', hex: '#0C1110' },
      ],
      note: {
        title: 'From mark to interface',
        text: 'Saturn’s rings inform the brand mark and the orbital artwork. Teal accents and dark surfaces carry that identity across the screens.',
      },
    },
  },
  highlights: [
    {
      title: 'Responsive storefront',
      text: 'Desktop and mobile layouts share search and category navigation, with a compact header on mobile.',
    },
    {
      title: 'Shared design system',
      text: 'The storefront and sign-in screens use a shared palette, rounded controls and orbital artwork.',
    },
  ],
  stack: ['Next.js', 'React', 'TypeScript'],
} satisfies ProjectPresentation
