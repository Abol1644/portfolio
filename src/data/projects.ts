import { cosDiagrams } from './cosDiagrams'
import { tishehImages } from './tishehImages'

export type ProjectImage = {
  /** Public asset URL, including the configured base path. */
  src: string
  alt: string
  width: number
  height: number
  diagram?: 'animated' | 'static'
  altFa?: string
}

// Approved previews from the Orbit Store detail page, copied to stable public URLs.
const orbitImages: readonly ProjectImage[] = [
  {
    src: '/portfolio/images/projects/orbit-store/01-overview.webp',
    alt: 'Orbit Store desktop catalog with search and category shortcuts.',
    altFa: 'نمای دسکتاپ فروشگاه Orbit Store با جست‌وجو و میان‌برهای دسته‌بندی.',
    width: 1536,
    height: 864,
  },
  {
    src: '/portfolio/images/projects/orbit-store/02-mobile.webp',
    alt: 'Orbit Store mobile storefront with compact navigation and search.',
    altFa: 'نمای موبایل Orbit Store با ناوبری فشرده و جست‌وجوی محصولات.',
    width: 540,
    height: 1200,
  },
  {
    src: '/portfolio/images/projects/orbit-store/03-sign-in.webp',
    alt: 'Persian right-to-left sign-in screen for Orbit Store.',
    altFa: 'صفحه ورود راست‌به‌چپ و فارسی در Orbit Store.',
    width: 1536,
    height: 864,
  },
]

export const projects = [
  {
    slug: 'orbit-store',
    category: 'Digital commerce · Next.js / React / Supabase',
    images: orbitImages,
    title: 'Orbit Store',
    description:
      'An in-development AI API and CS2 commerce platform. I designed the bilingual storefront and built its responsive React interface, authentication, and catalog foundations.',
  },
  {
    slug: 'tisheh-manager',
    endDate: '2026-12-26',
    category: 'Enterprise CRM · React / TypeScript / MUI',
    images: Object.values(tishehImages),
    title: 'Tisheh Manager',
    description:
      'An RTL construction materials CRM with multi-shipment sales, warehouse transfers, fleet operations, geofencing and role-based access. I worked on its React frontend and API integration.',
  },
  {
    slug: 'codex-cos-team',
    category: 'Developer tooling · Python / MCP / SQLite',
    images: Object.values(cosDiagrams),
    title: 'Codex CoS Team',
    description:
      'A Python MCP bridge for Codex and Chat On Steroids, with owner-bound task approval, durable SQLite state, session monitoring and evidence-based review.',
  },
  {
    slug: 'pishro-cafe',
    title: 'Pishro Cafe',
    category: 'Cafe ERP / POS · React / TypeScript / SQLite',
    images: [
      {
        src: '/portfolio/images/projects/pishro-cafe/overview.svg',
        width: 1200,
        height: 720,
        alt: 'Staff devices connect to the local order server and kitchen.',
        altFa: 'اتصال دستگاه‌های پرسنل به سرور سفارش و آشپزخانه.',
      },
      {
        src: '/portfolio/images/projects/pishro-cafe/pos.webp',
        width: 1440,
        height: 900,
        alt: 'Persian POS menu and order cart with demo data.',
        altFa: 'صندوق فارسی و سبد سفارش با داده نمونه.',
      },
      {
        src: '/portfolio/images/projects/pishro-cafe/orders.webp',
        width: 1440,
        height: 900,
        alt: 'Order management with statuses and filters in the demo.',
        altFa: 'مدیریت سفارش‌ها با وضعیت و فیلتر در نسخه دمو.',
      },
    ],
    description:
      'A local cafe POS and ERP connecting staff devices, orders, kitchen and bar. Recipe costing recalculates from ingredient purchase costs.',
  },
] as const
