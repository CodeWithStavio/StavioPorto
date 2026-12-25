import type { MetadataRoute } from 'next'
import { absolute } from '@/lib/seo.config'

export default function robots(): MetadataRoute.Robots {
  // Search and user retrieval share access to the public HTML, scripts and media.
  const publicOnly = { allow: '/', disallow: ['/api/', '/private/'] }
  return {
    rules: [
      { userAgent: '*', ...publicOnly },
      {
        userAgent: [
          'OAI-SearchBot',
          'ChatGPT-User',
          'Claude-SearchBot',
          'Claude-User',
          'PerplexityBot',
          'Perplexity-User',
        ],
        ...publicOnly,
      },
      {
        userAgent: [
          'GPTBot',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Claude-Web',
          'AhrefsBot',
          'SemrushBot',
          'MJ12bot',
          'DotBot',
        ],
        disallow: '/',
      },
    ],
    sitemap: absolute('/sitemap.xml'),
  }
}
