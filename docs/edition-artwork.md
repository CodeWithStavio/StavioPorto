# Project gallery

Home shows five featured projects. Each showcase links to the case study and an interactive demo. Rings shows the member app and gym CRM together, with a direct link to the CRM report. Work lists all ten projects in a filterable directory.

## Visual references

Pierre Delcour’s [fluted glass](https://www.instagram.com/reel/DhfcFVUzgn2/) and [color](https://www.instagram.com/reel/DfXTi-Yoveg/) studies informed the hero. The flutes widen near the pointer and return to their original spacing when it leaves. The last project fades its background independently so the phone stays sharp.

Interior pages use a faint crop of the hero’s glass behind the heading. Work takes its colour from the first project in the current filter until a visitor hovers over or focuses a project. Each case study carries its own colour down to the softer glass at the bottom of the page. On Contact the glass fades behind the form.

[Averlo](https://www.averlo.co/) pairs project names with concise descriptions. Each selected project here leads with the product type and describes Mustafa’s contribution. The primary action stays monochrome, with a quieter text link to the demo. The hero follows [W3C guidance on interaction animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) by respecting reduced motion and keeping the text steady.

The [Wall of Portfolios Apple directory](https://www.wallofportfolios.in/companies/apple/) listed six profiles at the time of review. The references below describe the sites I saw through that directory. The portfolio owners’ current employers can differ from their directory listings.

- [Ricardo Portocarrero](https://www.arpeg.work/) introduces himself and places specific companies inside conversational copy. The Stavio introduction names the team size, products and current work.
- [Hanna Xu](https://hannaxu.com/) pairs a short introduction with a broad image column. Each showcase gives the product its own full-width scene.
- [William Le](https://williamle.design/) makes work easy to scan with succinct labels and a prominent image per project. On Stavio, each entry has one line describing what the product does.
- [Joshua Rajan](https://www.joshuarajan.com/) uses large type, strong contrast and clearly named filters. Work groups projects by category and keeps the filters above the directory.
- [Tanvi Pisal](https://tanvipisal.com/) uses personal imagery and a direct introduction. Stavio uses Mustafa’s existing portrait and a short About link.
- [Johny Vino](https://johnyvino.com/) makes a single animated typographic idea dominate the opening. The gallery moves the product and background at different speeds as you scroll. Reduced motion keeps both still.

## Image sources

[ProductArt](../src/components/ProductArt.tsx) pairs the generated backgrounds in [public/scenes](../public/scenes) with phone and dashboard captures for the five featured projects. The Work directory uses small scene thumbnails. [Phone frames](../scripts/phone-frame.mjs) use iPhone 17 Pro Max display proportions. Desktop galleries share the [Two Connect MacBook](../src/components/MacBook.tsx). Full-resolution zoom shows the original screen.

The [showcase styles](../src/app/showcase.css) put text beside the artwork on wide screens and below it on phones. The [product styles](../src/app/products.css) keep the interface uncropped. Desktop dashboard previews have a pointer magnifier. Full-resolution screens are available in the case galleries.
