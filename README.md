# Stavio

[Mustafa Alhassny’s portfolio](https://www.stavio.dev/) runs on Next.js App Router, React, Framer Motion and Three.js. I’m [Mustafa Ayman Alhassny](https://www.stavio.dev/about), known as Stavio online and CodeWithStavio on GitHub.

## Engineering notes

- [Testing Android Back and iOS gestures in Head2Toes](https://www.stavio.dev/expertise/cross-platform#engineering-note)
- [Deciding when to retry a NetSuite invoice sync in Two Connect](https://www.stavio.dev/expertise/full-stack#engineering-note)
- [Estimating the manual review workload from FUSE’s precision and recall](https://www.stavio.dev/expertise/ai-machine-learning#engineering-note)

## Development

Run `npm ci` and `npm run dev`. The default URL is http://localhost:3000.

## Verification

Run `npm run lint`, `npm run build` and `npm test`. The Playwright suite uses Google Chrome and starts a production server on port 3000 when the port is free. Run `npm start` to keep the built site running.

## Updating the portfolio

- Edit the profile, projects, media labels and experience in `src/constants.ts`. Work pages and sitemap entries follow that data.
- Keep original app screenshots in `public/assets/<folder>/screens/`. Run `node scripts/gallery-thumbnails.mjs` to frame the mobile captures for iPhone 17 Pro Max and rebuild thumbnails. Desktop captures share `MacBook.tsx`. Zoom always uses the original file.
- Run `node scripts/index-objects.mjs` and `node scripts/polish/render.mjs --index` to rebuild the project objects shown with reduced motion or without WebGL.
- The Rings CRM has a separate dark gallery in `rings-crm`. Link to it with `/work/rings#gym-crm`.
- The résumé is `public/resume.pdf`.
- Generate 1200×630 social previews in `public/social` with `node scripts/social-cards.mjs` after changing titles or artwork. Use Node 22.18+ and Google Chrome.
- Each featured project has a demo in `src/components/Walkthrough.tsx`. To link directly to one, use `/work/two-connect#interface`. Demo changes stay in local component state.
- The fluted hero and project lighting share one canvas. The renderer sleeps when idle. The social preview script also generates static glass backgrounds for reduced motion and browsers without WebGL 2.
- Rings uses a booking pass and a gym waitlist demo. EE uses a teaching calendar with conflict checking. Two Connect uses an order investigation with a retry workflow.
- AceLounge, Divvy, Wave, FUSE and GateCar run with local example data in `src/components/demos/`. The Wave example uses fictional transcripts and preset results. The FUSE wallet simulates payments. No models or payment services run in these demos.
- Run `node scripts/archive-thumbnails.mjs` to render their covers, index objects and small archive crops with Chrome and Three.js. The logos in `scripts/covers/` come from the original project repositories.
- The Head2Toes demo uses fitted outlines for the sample hand and runs LiteRT locally in a worker for personal photos. The dev and build scripts copy the browser runtime from npm. See `public/assets/head2toes/try-on/NOTICE.txt` for model credits. The live preview uses only the bottle thumbnails from the six shade studies.

## Contact form

The Next.js server sends mail through the existing cPanel mailbox. In cPanel, open Email Accounts and select Connect Devices to confirm the outgoing server. Set `SMTP_USER` to the full sending address and `SMTP_PASSWORD` to its mailbox password in the ignored `.env.local`. Use a dedicated mailbox where possible. The defaults are `mail.stavio.dev` and port 465 with TLS. Set `SMTP_HOST` or `SMTP_PORT` to override them. Port 587 requires STARTTLS. Restart the server after changes.

In Vercel, add the same credentials as sensitive server variables for Production and redeploy. Keep them out of Git, public variables and untrusted previews. Without credentials the form opens a draft in the visitor’s email app.

`POST /api/contact` sends plain text to `profile.email` with the visitor as Reply-To. The server validates the payload, checks the browser origin and a hidden spam field, and allows three attempts per IP per ten minutes on each Vercel instance. This limit resets on cold starts. The host’s mail quotas still apply.

## Google Analytics

The [Stavio Portfolio property](https://analytics.google.com/analytics/web/#/a422120506p571881320/reports/intelligenthome) is enabled on Vercel Production. Set `NEXT_PUBLIC_ENABLE_ANALYTICS=false` to disable it, or override `NEXT_PUBLIC_GA_MEASUREMENT_ID` for a separate test property. Rebuild after changing these settings. Keep enhanced measurement off for this stream to avoid duplicating page views and collecting automatic form interactions.

The Google tag loads only after visitors allow sharing. The site reports page views, web vitals, CV requests (`file_download`) and accepted contact submissions (`generate_lead`). URLs exclude query strings and fragments. The contact event has no form fields. Analytics cookies are set for 30 days. Stopping sharing disables the tag and removes its first-party cookies.

## Private alerts

1. Use `clients@stavio.dev` for `SMTP_USER`. The visit log goes from that mailbox to itself. Contact enquiries still go to `profile.email`.
2. Create a dedicated bot with [BotFather](https://t.me/BotFather) using `/newbot`. Open the new bot and press Start in a private chat. Set `TELEGRAM_BOT_TOKEN` to the bot token and `TELEGRAM_CHAT_ID` to your numeric private chat ID. Keep both in server settings. Never put them in a browser URL, repository or public variable.
3. Use `VISIT_ALERTS=true` before building to turn on visit sharing. The default is on for Vercel Production only. Set it to `false` to disable visit reports while keeping Telegram contact notifications. Configure credentials at build and runtime, then rebuild and restart. Keep real credentials out of previews.
4. Vercel requests use the platform's IP header. A directly hosted Node server uses the peer address. Set `VISIT_TRUST_CLOUDFLARE=true` only if all traffic to the origin must pass through Cloudflare and the origin rejects direct requests. Otherwise leave it off. A proxy or VPN can mask a visitor's address.

Visitors can allow or decline visit sharing and change their choice under **Visit privacy** in the footer. Closing the prompt leaves sharing off. Do Not Track and Global Privacy Control disable visit reports. The choice is stored locally. After consent, the server groups tabs and page reloads using a signed first-party `stavio_visit` cookie with a random reference. The cookie is HTTP-only, scoped to `/api/visits`, restricted to same-site requests, secure over HTTPS and expires after 30 minutes without a report. Stopping sharing requests deletion of the cookie.

The first page of a visit triggers one email. Each new page or reload sends a fresh Telegram notification with the visit reference. As sections stay visible or scrolling progresses, the site edits that page's message. A visible section does not imply it was read. The final update is best effort when a tab closes. These reports do not capture login credentials, URL parameters, form drafts or hardware addresses.

After visitors opt in to sharing approximate location, Telegram alerts for visits, CV requests and accepted enquiries include a tappable city and country when available. Vercel estimates these from the IP address. A trusted Cloudflare origin can report the country alone. The map link contains only the displayed place name. Missing location data leaves the alert unchanged. There is no GPS prompt or external IP lookup. The site does not add the place name to email, cookies or Analytics. Earlier permissions without location require a fresh opt-in.

With visit sharing enabled, each click on a CV download link sends a separate **CV download requested** Telegram alert. A click records a request. The browser does not report whether the visitor saved the file. Direct PDF links and downloads without consent remain private. CV alerts are limited to ten per address and one hundred total per ten minutes on each server instance.

Telegram also gets the name, reply address and message from accepted contact submissions, independently of visit sharing. A Telegram outage does not undo email delivery. Drafts opened in an email app bypass the server. Reports remain in your mailbox and private chat until you delete them. Set an appropriate retention period in both. The site has no separate visitor database. Visit starts are limited per instance to six per address and sixty total per ten-minute window. Use host-level rate limits for protection across instances.

## Search and sharing

See the [search launch checklist](docs/search-launch.md) for per-page search targets, verification, IndexNow and measurement. Run `npm run seo:check` locally and `npm run seo:live` after a public release.

The canonical origin defaults to `https://www.stavio.dev`. Page metadata, structured data, `/sitemap.xml` and the optional `/llms.txt` reading index share route data in `src/lib/seo.config.ts`.

For a temporary public preview, set `SOCIAL_PREVIEW_ORIGIN` to the tunnel’s HTTPS origin in `.env.production.local` and rebuild. This only changes social links and image URLs. Remove the override when the tunnel stops and rebuild before serving production. A new query string on a shared page, such as `?preview=studio`, can help refresh a cached card.

Keep the Google Search Console verification HTML file in `public/` when deploying. The URL-prefix property is `https://www.stavio.dev/` and the sitemap is [sitemap.xml](https://www.stavio.dev/sitemap.xml). Run `npm run seo:live` after release to check the public pages, ownership file and sitemap.

The build publishes a dedicated IndexNow proof file. To rotate the public key, set `INDEXNOW_KEY` to the same new value locally and in production and rebuild. Run `npm run seo:notify -- /about` to check a changed page, then add `--submit` after the double dash to notify participating search engines. Google indexing is handled separately through Search Console.
