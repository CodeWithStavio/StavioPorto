/** @type {import('next').NextConfig} */
const nextConfig = {
  // ════════════════════════════════════════════════════════════════════════════
  // IMAGE OPTIMIZATION
  // ════════════════════════════════════════════════════════════════════════════
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // ════════════════════════════════════════════════════════════════════════════
  // COMPRESSION & PERFORMANCE
  // ════════════════════════════════════════════════════════════════════════════
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,

  // Enable SWC minification (faster than Terser)
  swcMinify: true,

  // ════════════════════════════════════════════════════════════════════════════
  // EXPERIMENTAL FEATURES (Next.js 14+)
  // ════════════════════════════════════════════════════════════════════════════
  experimental: {
    // optimizeCss: true, // Requires 'critters' package - enable if needed
    optimizePackageImports: ['framer-motion'],
  },

  // ════════════════════════════════════════════════════════════════════════════
  // SECURITY HEADERS
  // ════════════════════════════════════════════════════════════════════════════
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Security Headers
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          // Content Security Policy (relaxed for development - tighten for production)
          // {
          //   key: 'Content-Security-Policy',
          //   value: [
          //     "default-src 'self'",
          //     "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
          //     "style-src 'self' 'unsafe-inline'",
          //     "img-src 'self' data: blob: https:",
          //     "font-src 'self' https://fonts.gstatic.com",
          //     "connect-src 'self'",
          //   ].join('; '),
          // },
        ],
      },
      {
        source: '/resume.pdf',
        headers: [
          { key: 'Content-Disposition', value: 'attachment; filename="MUSTAFA ALHASSNY.PDF"' },
        ],
      },
      // Cache static assets aggressively
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/:all*(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:all*(woff|woff2|ttf|otf|eot)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },

  // ════════════════════════════════════════════════════════════════════════════
  // REDIRECTS
  // ════════════════════════════════════════════════════════════════════════════
  async redirects() {
    return [
      // Note: www/non-www redirects should be handled at DNS/hosting level (Vercel)
      // to avoid redirect loops

      // Preserve destinations shared before the switch to interactive case studies.
      { source: '/films/rings-crm', destination: '/work/rings#gym-crm', permanent: true },
      { source: '/films/:slug', destination: '/work/:slug', permanent: true },

      // Common typos/old URLs
      {
        source: '/portfolio',
        destination: '/work',
        permanent: true,
      },
      {
        source: '/projects',
        destination: '/work',
        permanent: true,
      },
      {
        source: '/work/bima',
        destination: '/work',
        permanent: true,
      },
    ]
  },
}
module.exports = nextConfig
