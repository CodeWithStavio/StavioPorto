import { profile, socials } from '@/constants'
import { absolute, pages, type PageInfo } from '@/lib/seo.config'

export const dynamic = 'force-static'

function entry(page: PageInfo) {
  return '- [' + page.name + '](' + absolute(page.path) + ') — ' + page.description
}

// Optional reading index. The linked HTML pages contain the primary content.
export function GET() {
  const lines = [
    '# ' + profile.name + ' (Stavio)',
    '',
    '> ' + profile.title + ' at Brand in Mark Agency. ' + profile.bio,
    '',
    '## Portfolio',
    ...pages.filter((p) => !p.parent).map(entry),
    '',
    '## Project case studies',
    ...pages
      .filter((p) => p.project)
      .map(
        (p) =>
          entry(p) +
          ' Role — ' +
          p.project!.role +
          '. Tools — ' +
          p.project!.tools.join(', ') +
          '.',
      ),
    '',
    '## Expertise',
    ...pages.filter((p) => p.path.startsWith('/expertise/')).map(entry),
    '',
    '## Product films',
    ...pages.filter((p) => p.film).map(entry),
    '',
    '## Profiles and résumé',
    '- [Résumé (PDF)](' + absolute('/resume.pdf') + ')',
    ...socials.map(([name, href]) => '- [' + name + '](' + href + ')'),
    '',
  ]
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
