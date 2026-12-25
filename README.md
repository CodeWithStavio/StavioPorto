# Stavio

Mustafa Alhassny’s portfolio runs on Next.js App Router, React, Framer Motion and Three.js.

## Development

Run `npm ci` and `npm run dev`. The default URL is http://localhost:3000.

## Verification

Run `npm run lint`, `npm run build` and `npm test`. The Playwright suite uses Google Chrome and starts a production server on port 3000 when the port is free. Run `npm start` to keep the built site running.

## Updating the portfolio

- Edit the profile, projects, media labels and experience in `src/constants.ts`. Work pages and sitemap entries follow that data.
- Keep the opening poster (`still.webp`) beside the films in `public/assets/<folder>`. Use independent app captures at their natural proportions in `screens/`. Set `portrait: true` for mobile galleries and put the matching transparent iPhone mockups in `iphone/`. Desktop galleries draw the MacBook in CSS. Zoom uses the original screenshot on both platforms. Run `node scripts/gallery-thumbnails.mjs` after changing screenshots to refresh the smaller WebP copies for the grid, archive and viewer controls.
- Supply silent 12-second H.264 loops at 48 fps as `film.mp4` (1920×1080) and `mobile.mp4` (1280×720). Each contains three four-second scenes. For screenshot galleries, the midpoint of each transition occurs at 3.2, 7.2 and 11.2 seconds. Set the edition’s `scenes` to the ordered screen filenames without extensions if the loop differs from the gallery order.
- Run `node scripts/index-objects.mjs` and `node scripts/polish/render.mjs --index` to rebuild the project objects shown with reduced motion or without WebGL.
- On phones, touch devices and with reduced motion, tap the preview or Play to start inline playback. View screens opens the gallery. Desktop previews play when visible unless paused. The Rings CRM uses its own folder and the `#gym-crm` link.
- The résumé is `public/resume.pdf`. The contact form opens a local email draft and does not send or store submissions.
- Generate 1200×630 social previews in `public/social` with `node scripts/social-cards.mjs` after changing titles or artwork. Use Node 22.18+ and Google Chrome.
- Each featured project has a demo in `src/components/Walkthrough.tsx`. To link directly to one, use `/work/two-connect#interface`. Demo changes stay in local component state.
- The site shares one background canvas between pages. Set the project colours in `src/lib/project-colors.ts` and edit the folded surface in `src/lib/spatial/backdrop.ts`. It renders on demand and stays off with reduced motion or without WebGL 2.
- Rings keeps its seven-layer 3D member demo at `#interface`. Its gym CRM at `#gym-crm-interface` uses sample daily entries in `GymReport.tsx` that reconcile with the weekly profit and loss screenshot. The CSV follows the selected date range. EE uses `TeachingSchedule.tsx` to check for conflicts before moving a class. Both CRM demos work without WebGL. Use `node scripts/register.mjs` to regenerate the EE home cover. Two Connect uses sample daily counts that add up to the weekly totals in the screenshots.
- AceLounge, Divvy, Wave, FUSE and GateCar run with local example data in `src/components/demos/`. The Wave example uses fictional transcripts and preset results. The FUSE wallet simulates payments. No models or payment services run in these demos.
- Rebuild an illustrated project film with `node scripts/films/render.mjs divvy` using Chrome and FFmpeg. Substitute `acelounge`, `gatecar`, `wave` or `fuse` as needed. Append `--proof` to review nine frames without overwriting the film. Chapters start at 0, 4 and 8 seconds. Refresh the matching share card with `node scripts/social-cards.mjs films-divvy`.
- Run `node scripts/archive-thumbnails.mjs` to render their covers, index objects and small archive crops with Chrome and Three.js. The logos in `scripts/covers/` come from the original project repositories.
- The Head2Toes demo uses fitted outlines for the sample hand and runs LiteRT locally in a worker for personal photos. The dev and build scripts copy the browser runtime from npm. See `public/assets/head2toes/try-on/NOTICE.txt` for model credits. The live preview uses only the bottle thumbnails from the six shade studies. Run `node scripts/polish/render.mjs` with Chrome and FFmpeg installed to regenerate the silent MP4 files and WebP posters. The `--sample` option renders a contact sheet at `/tmp/stavio-polish.jpg`.

## Search and sharing

The canonical origin defaults to `https://www.stavio.dev`. Page metadata, structured data, `/sitemap.xml` and the optional `/llms.txt` reading index share route data in `src/lib/seo.config.ts`. Check the first release date before setting `FILMS_PUBLISHED_AT` in the build environment. Set it only if the films share that actual publication timestamp. Until then, the film pages use generic media markup and remain in the video sitemap. Update the scene descriptions in `src/lib/films.ts` when an edit changes.

For a temporary public preview, set `SOCIAL_PREVIEW_ORIGIN` to the tunnel’s HTTPS origin in `.env.production.local` and rebuild. This only changes social links, images and film URLs. Remove the override when the tunnel stops and rebuild before serving production. A new query string on a shared page, such as `?preview=studio`, can help refresh a cached card.

After deployment, verify the canonical host in Google Search Console and Bing Webmaster Tools, submit `https://www.stavio.dev/sitemap.xml` and inspect representative pages. Verification tags can be configured through the variables in `.env.example`. Check that hosting rules allow search crawlers to fetch the HTML, scripts, images and films.
