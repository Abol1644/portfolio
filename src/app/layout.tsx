import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import './globals.css'
import { LocaleProvider } from '@/i18n/Locale'

const bodoniModa = localFont({
  src: [
    {
      path: '../fonts/bodoni-moda-normal.woff2',
      weight: '400 900',
      style: 'normal',
    },
    {
      path: '../fonts/bodoni-moda-italic.woff2',
      weight: '400 900',
      style: 'italic',
    },
  ],
  variable: '--font-bodoni-moda',
  display: 'swap',
})

const geist = localFont({
  src: [
    { path: '../fonts/geist-normal.woff2', weight: '100 900', style: 'normal' },
    { path: '../fonts/geist-italic.woff2', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-geist',
  display: 'swap',
})

const doran = localFont({
  src: [
    { path: '../assets/fonts/DoranFaNum-Regular.ttf', weight: '400' },
    { path: '../assets/fonts/DoranFaNum-Medium.ttf', weight: '500' },
    { path: '../assets/fonts/DoranFaNum-Bold.ttf', weight: '700' },
    { path: '../assets/fonts/DoranFaNum-ExtraBold.ttf', weight: '800' },
  ],
  variable: '--font-doran',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

const iranSans = localFont({
  src: '../assets/fonts/IRANSansXV.ttf',
  weight: '100 900',
  variable: '--font-iran-sans',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  title: 'Abolfazl Bagheri | Portfolio',
  description: 'Design and development by Abolfazl Bagheri.',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${bodoniModa.variable} ${geist.variable} ${doran.variable} ${iranSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var root=document.documentElement;try{if(localStorage.getItem('portfolio-locale')==='fa'){root.lang='fa';root.dir='rtl'}}catch{}var path=location.pathname;if(path!=='/'&&path!=='/portfolio/'&&path!=='/portfolio')return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){root.dataset.intro='complete';return}root.dataset.intro='boot';window.setTimeout(function(){if(root.dataset.intro==='boot'){root.dataset.intro='failed'}},10000)})()`,
          }}
        />
      </head>
      <body>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <LocaleProvider>{children}</LocaleProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
