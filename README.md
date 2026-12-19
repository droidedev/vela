# VELA

**navigate the internet freely.**

VELA is a Chrome extension that lets you hide Reels, Shorts, feeds, and recommendations on six social networks. Choose what to hide on each site and keep your messages, searches, and subscriptions within reach.

**Free forever. No ads. We don’t collect your data.** All filtering happens in your browser.

[Get VELA from the Chrome Web Store](https://chromewebstore.google.com/detail/vela/fjlebeoedcoeigbfgjfoepkmklofiebb)

![VELA in light and dark themes](docs/preview.png)

## Using VELA

Pin VELA from the Chrome **Extensions** menu. Refresh any supported sites you already had open, then click the landscape icon. On a supported site, VELA opens that site’s filters by default. Select **Apps** to see all six sites.

- Switch **Focus Mode** off to pause all filters without losing your settings.
- Use the switch next to a site to pause or resume the filters you selected for it.
- Select a site’s name to adjust individual filters. If the site is off, turning on one filter enables only that filter.

| App | What you can hide |
| --- | --- |
| Instagram | Reels, Explore, suggested accounts and posts, and the home feed. Stories and messages stay available. |
| YouTube | Shorts, the grid of recommended videos on Home, related videos, end screen thumbnails, and extra sections in search results. |
| TikTok | For You, Explore, and suggested accounts. |
| X | For You, Trends, Who to follow, and highlights in Explore. Use Following to see posts from accounts you follow. |
| Facebook | Reels, suggestions, and posts in the home feed. |
| Reddit | r/popular, r/all, suggested communities, and the home feed. |

VELA starts with three filters active on Instagram and five on YouTube. The other four sites are off by default. YouTube still controls autoplay.

Select the moon or sun icon to switch themes. In **Settings**, turn off **Show filters for this site** to open the full app list by default. You can also toggle **Animate landscape** or choose **Restore defaults**.

## Language

VELA follows Chrome’s interface language. In **Settings → Language**, choose Português (Brasil), English, Español, Italiano, Français or Deutsch. Select **Automatic** to follow Chrome again. VELA uses English when Chrome’s language is unsupported.

Your choice stays in this Chrome profile and applies to the panel and blocked pages, including tabs that are already open. You can use a different language on each social network. VELA recognizes page labels independently of your language choice.

## The Focus Mode landscape

The light on the lake changes with your device’s clock, even while the panel stays open. The landscape follows a fixed schedule regardless of which theme you use. VELA never asks for your location.

| Local time | Landscape |
| --- | --- |
| 05:00–08:00 | Dawn |
| 08:00–11:00 | Morning |
| 11:00–16:00 | Midday |
| 16:00–18:00 | Late afternoon |
| 18:00–20:00 | Sunset |
| 20:00–05:00 | Night |

Animation is on by default and respects your system’s reduced motion preference. To keep the scene still between lighting changes, turn off **Settings → Animate landscape**. Updates preserve your choice.

[See all six animated landscapes](docs/paisagens.webp)

## Privacy and limitations

VELA requests one Chrome API permission, `storage`. It saves your preferences in `chrome.storage.local`. On the HTTPS pages listed in the [manifest](extension/manifest.json), content scripts examine the page address and content to find and hide the sections you selected. The panel asks the content script in your active tab which site is open so it can show the right controls.

VELA has no server, telemetry, or advertising. It never logs your browsing history or sends page content, browsing data, or settings to us or third parties. Select **About VELA** for a summary of how VELA handles your data.

VELA changes what you see in Chrome. On blocked pages it covers the content and pauses playback, but the site may still load data in the background. In feeds and search results, VELA recognizes links, page elements, and some headings in all six languages. Changes in language, layout, or markup can cause filters to miss recommendations or hide an item by mistake. VELA leaves your account, the site’s recommendation algorithm, and native apps unchanged.

## Try a local copy

On this development machine, open the **Testar VELA** shortcut in the project folder. It starts Chrome for Testing with VELA loaded in a temporary profile. The first tab displays the control panel. In a second tab, try [a YouTube search](https://www.youtube.com/results?search_query=veleiros) or [Instagram Explore](https://www.instagram.com/explore/). Toggle **Focus Mode** in the first tab to compare the results. The site may ask you to sign in or give consent.

The test profile is separate from your Chrome account. Closing the session discards its preferences. The shortcut relies on this machine’s development environment. To run the same test elsewhere, follow the development instructions below.

## Install an unpacked copy

1. If you have a ZIP file, extract it to a folder you plan to keep.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`. In this project, that’s [extension](extension/).
4. Pin VELA from the **Extensions** menu and refresh any supported sites you already had open.

To update an unpacked copy, replace the files in the same folder and click **Reload** on VELA’s card at `chrome://extensions`. Refresh the open pages. See [Chrome’s guide to loading an unpacked extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).

## Development

Chrome runs the code in `extension/` directly, with no build step. The catalog defines the filters, defaults and language choices. The `content.js` script handles navigation, filters and translated blocking dialogs. The `sites/` folder contains one module per service. The panel lives in `popup/`. The panel and manifest share the message catalogs in [`_locales/`](extension/_locales/).

With Node.js 22 or later and npm installed, run these commands from the project root.

```sh
npm install
npx playwright install chromium --no-shell
npm test
npm start
```

The integration tests load the extension in a disposable profile and use simulated pages with network access disabled. To run a single suite, use a command such as `node tests/run.mjs instagram`. The optional `npm run test:public` check visits public YouTube and Instagram pages without signing in. Results can vary by region and consent prompts.

Run `npm run screenshots` to check the localized manifest and render the store screenshots in all six languages. The [store guide](docs/chrome-store/listing-en.md) links to each description and pair of screenshots.

## Artwork and license

The [Panorama icon](extension/assets/mark.svg) and [VELA wordmark](extension/assets/wordmark.svg) are available as SVGs. Run `node tools/icons.cjs` to generate the four Chrome icon sizes. Run `npm run landscapes` to generate the six scenes in `extension/assets/scenes/`. Each PNG contains four 182 × 58 pixel layers so the elements can move independently.

VELA uses the [MIT License](LICENSE). The [DM Sans](https://fontsource.org/fonts/dm-sans), [Pixelify Sans](https://fontsource.org/fonts/pixelify-sans), and [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono) fonts are bundled in `extension/assets/` with their SIL Open Font Licenses. VELA is an independent project. Third-party trademarks identify the supported sites.
