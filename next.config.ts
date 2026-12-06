import type { NextConfig } from 'next'

const isProduction = process.env.NODE_ENV === 'production'

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  ...(isProduction
    ? { output: 'export' as const, basePath: '/portfolio' }
    : {
        async rewrites() {
          return [
            { source: '/portfolio', destination: '/' },
            { source: '/portfolio/:path*', destination: '/:path*' },
          ]
        },
      }),
}

export default nextConfig
