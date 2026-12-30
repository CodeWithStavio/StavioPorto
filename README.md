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

## PostHog and visit privacy

The [Stavio project](https://us.posthog.com/project/858446/activity/events) uses the public US ingestion token on Vercel Production. Local builds and previews leave PostHog off unless you set `NEXT_PUBLIC_POSTHOG_KEY` to a separate public project token and `NEXT_PUBLIC_POSTHOG_REGION` to `us` or `eu`. Keep personal API keys out of the site. Rebuild after changing settings. `NEXT_PUBLIC_ENABLE_ANALYTICS=false` disables both PostHog and Google Analytics.

Visitors decide whether to share activity. **Visit privacy** in the footer lets them change that choice. Dismissing the prompt leaves sharing off. Do Not Track and Global Privacy Control take priority. Previously saved opt-ins require a fresh choice. Session replay has a separate, unchecked box. Keep **Discard client IP data** on in PostHog, and leave console, network and canvas recording off. Forms, personal photo previews and the consent panel are blocked in replays.

In [Activity](https://us.posthog.com/project/858446/activity/events), look for `case_study_viewed`, `demo_used`, `cv_requested`, `whatsapp_clicked`, `email_clicked` and `contact_sent`. Only a successful email submission counts as a sent message. A CV request or link click cannot prove the user saved a file or sent a WhatsApp message. Section visibility, scroll depth, repeated clicks and sanitized browser errors help locate friction. For application attribution, use a link such as `https://www.stavio.dev/?utm_source=application&utm_campaign=job-35`. Keep the job number separate from applicant or employer details.

## Private alerts

1. Configure the contact mailbox above. Only contact enquiries use SMTP.
2. Create a dedicated bot with [BotFather](https://t.me/BotFather) using `/newbot`. Open a private chat with the bot and press Start. Set `TELEGRAM_BOT_TOKEN` and the numeric private `TELEGRAM_CHAT_ID` in server settings only.
3. Set `VISIT_ALERTS=true` before building to enable visit summaries. The default is on only in Vercel Production. Set it to `false` to disable summaries while keeping contact notifications. Keep real credentials out of previews.
4. Vercel supplies the approximate location if the visitor agrees. A trusted Cloudflare proxy can supply a country. Enable `VISIT_TRUST_CLOUDFLARE` only when the origin rejects direct traffic. The map link contains just the place name.

One Telegram message is updated across tabs and refreshes. It shows the last eight pages, visible sections, scroll depth, approximate active time, source, actions and available PostHog links. Time stops while hidden or after 30 seconds without input. The final update is best effort. A new message starts after 30 minutes idle or 12 hours total. The server groups updates using a signed HTTP-only cookie and keeps a separate 30-day browser visit count. Stopping sharing requests removal of both. The count describes a browser, not a verified identity. The server uses a keyed IP digest for rate limiting and omits the raw address from the report.

An accepted contact form sends the name, reply address and message to the private chat independently of analytics. A Telegram outage does not undo email delivery. Drafts opened in an email app bypass the server. Review retention in your mailbox, private chat and PostHog. Visit starts are limited per instance to six per address and sixty total per ten minutes. Use host-level rate limits for protection across instances.

## Search and sharing

See the [search launch checklist](docs/search-launch.md) for per-page search targets, verification, IndexNow and measurement. Run `npm run seo:check` locally and `npm run seo:live` after a public release.

The canonical origin defaults to `https://www.stavio.dev`. Page metadata, structured data, `/sitemap.xml` and the optional `/llms.txt` reading index share route data in `src/lib/seo.config.ts`.

For a temporary public preview, set `SOCIAL_PREVIEW_ORIGIN` to the tunnel’s HTTPS origin in `.env.production.local` and rebuild. This only changes social links and image URLs. Remove the override when the tunnel stops and rebuild before serving production. A new query string on a shared page, such as `?preview=studio`, can help refresh a cached card.

Keep the Google Search Console verification HTML file in `public/` when deploying. The URL-prefix property is `https://www.stavio.dev/` and the sitemap is [sitemap.xml](https://www.stavio.dev/sitemap.xml). Run `npm run seo:live` after release to check the public pages, ownership file and sitemap.

The build publishes a dedicated IndexNow proof file. To rotate the public key, set `INDEXNOW_KEY` to the same new value locally and in production and rebuild. Run `npm run seo:notify -- /about` to check a changed page, then add `--submit` after the double dash to notify participating search engines. Google indexing is handled separately through Search Console.
