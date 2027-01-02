# Horizon on the Continuum demo branch

The homepage starts with the wide Continuum wordmark and the login horizon. The first scroll shows the brands and work before explaining the products. The closing horizon repeats the same wordmark. Both use the original black-hole image, Futura Maxi lettering and responsive AVIFs from the login at Continuum-Frontend revision `47e504c00`.

## Where to make changes

- `Hero.astro` and `Wordmark.astro` own the opening. Play demo launches the local Altotrails example in `BrandPreview.astro`. It runs from discovery through an Instagram draft to a paused Meta ad. The sample never submits data.
- `LogoCloud.astro` and `MasonryGrid.astro` put actual campaigns ahead of the first product. Posters load before playback. A visitor chooses which video to play.
- `Product.astro` renders three independently addressable sections. Their links work on initial load and with browser history. All three stay on the page. `Halftone.astro` draws the wave, ring and crossing ribbons when they approach the viewport. The pointer moves the color mask. Reduced motion keeps it still.
- `Proof.astro` links the results to the published pilot. `Pricing.tsx` keeps monthly and yearly totals alongside the same three product colors. The hero, plans and navigation lead to the booking link in `CTA.astro`.
- `SiteNav.astro`, `SecondaryIntro.astro` and `Footer.astro` carry the identity through About, Technology, Social+, Press, Podcasts, the blog and the error page. The footer retains direct links to each chapter and the legal pages.

## Interactions to check

| Destination | Visitor action | Expected result |
| --- | --- | --- |
| `#organic` | Choose Mon, Wed, then Fri | The photo and caption change together. [Calendar guide](https://docs.trycontinuum.ai/organic/calendar) |
| `#performance` | Switch between Current and Move $90 | Lookalike changes from $380 to $290, retargeting from $260 to $350. Broad stays at $420. The daily total remains $1,060. [Optimizer guide](https://docs.trycontinuum.ai/performance/optimizer) |
| `#automation` | Choose square, vertical, then landscape | The design adapts to the selected format. Creative+ remains labelled as a managed pilot. [Forge guide](https://docs.trycontinuum.ai/forge/overview) |

These controls only change local illustrations. There is no account connection or spend. The old React walkthrough sources remain available for reference during design review. The homepage no longer imports them or includes their app theme. The [earlier Hillclimb report](hillclimb/horizon.md) measured the previous cards and tabs.

## Design sources and checks

[Kitesurf](https://kitesurf.dev/) inspired the direct opening. [LightSprint](https://lightsprint.ai/) informed the short, controllable product examples. The dot treatment adapts the [Marked hover study](https://x.com/trymarked/status/2137988819974488558) to full sections. The campaign examples and the guide links give visitors a way to go deeper without launching a full application.

Run `bun scripts/landing.check.ts <output-directory>` on the rendered markup. In Chrome, inspect the dark opening, narrow navigation, gallery, all product controls, annual pricing, booking and closing wordmark. Check the shared pages at phone and desktop widths. Keep guide links on `docs.trycontinuum.ai`.
