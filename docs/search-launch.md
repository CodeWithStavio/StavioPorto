# Stavio search launch

The primary search goal is for **Mustafa Alhassny** and **Stavio** to lead people to the same engineer. The next goal is for recruiters and clients to land directly on work relevant to their problem. The query examples below are hypotheses to test in Search Console. They are not measured search volumes or rankings.

## Release check

On 29 December 2026 the public homepage, About, Work, several case studies, robots.txt and the sitemap returned HTTP 503. The deployed maintenance middleware in commit `3ae223f` covered every production route. Its deletion needs to ship with the portfolio. A long outage can lead to pages dropping out of Google's index. [Google's HTTP status guidance](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)

1. Before release, run `npm run seo:check` with the local site running or after a production build. To test a separate local production server, use `SEO_CHECK_ORIGIN=http://127.0.0.1:3118 npm run seo:check`.
2. After an approved deployment, run `npm run seo:live`. It checks the public host with JavaScript disabled and stops at the first failed test. Resolve any maintenance response, login redirect, missing image, broken canonical or indexing restriction before requesting a crawl.
3. Use the existing [Google Search Console](https://search.google.com/search-console) property or verify ownership. For HTML verification of the URL prefix `https://www.stavio.dev/`, copy just the verification code into `NEXT_PUBLIC_GOOGLE_VERIFICATION` in Vercel Production and redeploy. A domain property uses DNS verification. [Google setup](https://developers.google.com/search/docs/monitor-debug/search-console-start)
4. Submit [the sitemap](https://www.stavio.dev/sitemap.xml) under Sitemaps in Search Console and [Bing Webmaster Tools](https://www.bing.com/webmasters/). The site also supports Bing's HTML verification code through `NEXT_PUBLIC_BING_VERIFICATION`. [Bing's sitemap recommendations](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/)
5. In Search Console, inspect the live homepage, About, mobile expertise and Rings. Check that the selected canonical is on `www.stavio.dev` and that the rendered content is visible. Request indexing once per priority URL. Crawl requests can take days or weeks and do not guarantee inclusion. [Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Queries and useful destinations

| What someone searches for | Landing page | Evidence to keep current |
| --- | --- | --- |
| Mustafa Alhassny, Stavio developer | [Home](https://www.stavio.dev/), [About](https://www.stavio.dev/about) | Role, project ownership, team size, social profiles and résumé |
| React Native Expo developer, iOS Android portfolio | [Mobile development](https://www.stavio.dev/expertise/cross-platform) | Releases, sign-in, NFC and payments |
| React NestJS full-stack developer | [Full-stack engineering](https://www.stavio.dev/expertise/full-stack) | Which APIs, dashboards and deployments Mustafa delivered |
| Applied machine learning portfolio | [Applied AI](https://www.stavio.dev/expertise/ai-machine-learning), [Research](https://www.stavio.dev/lab) | Model choices, evaluation results and limitations |
| Rings Riyadh gym booking app, gym CRM | [Rings](https://www.stavio.dev/work/rings) | Class credits, check-in, attendance, App Store listing |
| Zid Omniful NetSuite order integration | [Two Connect](https://www.stavio.dev/work/two-connect) | A failed order, the missing item and the retry decision |
| Head2Toes H2T React Native Telr | [Head2Toes](https://www.stavio.dev/work/head2toes) | Mobile navigation, checkout and release work |
| EE-Institution student CRM NestJS | [EE-Institution](https://www.stavio.dev/work/ee-institution) | Attendance, prepaid lesson hours and roles |
| Offerly bank card discount map | [Offerly](https://www.stavio.dev/work/offerly) | A comparison using the same purchase and two cards |
| ERPNext car rental reservations | [GateCar](https://www.stavio.dev/work/gatecar) | A booking conflict and vehicle availability |
| React Native WebSocket restaurant ordering | [AceLounge](https://www.stavio.dev/work/acelounge) | Table orders, kitchen queue and code |
| Firebase expense splitting app | [Divvy](https://www.stavio.dev/work/divvy) | Multiple payers and a worked trip example |
| Wave deepfake news detector Wav2Vec2 | [Wave](https://www.stavio.dev/work/wave) | Separate voice and claim checks, code and mobile delivery |
| FUSE XGBoost payment fraud detection | [FUSE](https://www.stavio.dev/work/fuse) | Dataset size, precision, recall and wallet integration |
| Hire Mustafa Alhassny for freelance work | [Contact](https://www.stavio.dev/contact) | Current availability, WhatsApp and email |

## Build credibility outside the site

- The [GitHub profile](https://github.com/CodeWithStavio) already lists Stavio.dev. Use the full HTTPS homepage URL and include Mustafa Alhassny alongside the handle when updating the profile. Link each public repository README to its own case study where appropriate.
- The [existing LinkedIn post about H2T navigation](https://www.linkedin.com/posts/mustafaalhassny_big-thanks-to-beto-for-the-intuitive-design-activity-7448880608467968000-k0GO) is a natural place to point readers to the finished [Head2Toes case study](https://www.stavio.dev/work/head2toes). For a new post, show one problem, the trade-off and the result.
- When a client or university already mentions the work publicly, a credited link to the matching project helps readers verify the contribution. Use only material cleared for publication. Avoid paid links and copied landing pages for different cities. [Google's SEO guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

## Maintenance and measurement

Use the [Search Console Performance report](https://support.google.com/webmasters/answer/7576553?hl=en) to compare a full 28 days after indexing with the previous period. Separate name searches from skill and project searches. Check clicks, impressions, click-through rate and average position by page, device and country. If an impression-heavy page earns few clicks, compare the actual search wording with the title and opening paragraph. For a page with no impressions, check indexing and the canonical first.

Update the relevant `revised` field in `src/constants.ts` or `src/lib/seo.config.ts` when the published content changes substantially. Leave unknown dates out. Never reset every date during a build. [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

The site permits OAI-SearchBot and keeps the separate GPTBot training preference. The optional reading index at `/llms.txt` links to the same public HTML. Keep the actual pages crawlable and useful. [OpenAI crawler controls](https://developers.openai.com/api/docs/bots) and [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## Optional IndexNow notification

Generate a dedicated random key with `openssl rand -hex 16` and set `INDEXNOW_KEY` to that value in the build environment and the ignored local `.env.local`. **This key is served publicly as proof of ownership. Never reuse a password or another service's token.** The build prepares the proof file and sends nothing.

After publication, check only the changed paths with `npm run seo:notify -- / /work/rings`. To notify participating engines, explicitly run `npm run seo:notify -- --submit / /work/rings`. The command checks the live sitemap, canonical URLs, indexing directives and key before sending. A successful response confirms receipt only. [IndexNow protocol](https://www.indexnow.org/documentation)
