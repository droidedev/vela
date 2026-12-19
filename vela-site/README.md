# VELA website

The site is plain English HTML, CSS and JavaScript. Serve the contents of `dist/` as a static site. Opening `dist/index.html` directly also works.

- `index.html` introduces the project and has six scrollable sample feeds. Switches, reactions and the original/filtered comparison affect the demo only.
- `manifesto.html` explains how VELA keeps filtering free and protects browsing privacy.
- `donate.html` explains voluntary support. Payments are intentionally unavailable. There is no checkout or financial data collection.

## Updating the site

The homepage shares the mountain, water and forest palette of the Modo Foco popup. Run `node focus-art.cjs` with sharp installed to draw the day and night assets on integer grids. To also export all five framed concepts, pass an output directory as the first argument. The site displays the VELA wordmark. Browser tabs use the extension’s 16- and 32-pixel Panorama icons. Each filename includes a hash of the artwork so that the browser requests a new file when it changes. A multi-size `favicon.ico` is available at the site root.

Edit `pages.cjs` for the shared HTML and run `node pages.cjs`. Edit the styles and interaction scripts under `dist/` directly. The generated graphics are checked in. To regenerate them with Node.js and the sharp package, run `node draw-boat.cjs`, `node draw-lighthouse.cjs` and then `node panorama.cjs`.

To refresh the bundled extension, replace the previous archive in `dist/` with the matching `VELA-<version>.zip` from the project root. If the extension icons changed, run `node favicons.cjs` to generate the icons and `favicons.json`. Run `node pages.cjs` to apply the current icons and version from `../extension/manifest.json`. The website has no runtime dependency on the parent directory.

The only visitor preference saved on the website is the day or night theme. Demo switches reset when the page reloads. All fonts, illustrations and scripts are included. Font licenses are under `dist/assets/`. The extension license is in `dist/LICENSE.txt`.

## Feed demos

The six previews render static examples, with no embeds or calls to social networks. Posts, handles and activity are fictional. Media opens as a still image. The TikTok demo animates photos and honors reduced motion. All photos are served locally. See [photo sources](PHOTO-CREDITS.md). The small line icons are from [Lucide](https://lucide.dev/) and their license is included in `dist/assets/lucide-license.txt`.

The platform scripts register markup factories in `window.velaFeeds`. Filter indexes in `data-hide` correspond to the switch order in `dist/demo.js`. A `data-off` element explains a change, and `data-frame` keeps a parent visible while switching its overlay. The shared controller also handles local navigation, reactions, and image previews. Run `node tests/landing.cjs` from the enclosing VELA project with Playwright and Chromium available to check the three pages and the extension download.
