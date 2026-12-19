# VELA for Chrome · 0.1.4

[Developer dashboard](https://chrome.google.com/webstore/devconsole/26fd2062-43f2-49bc-aed8-38d5a48814e4/fjlebeoedcoeigbfgjfoepkmklofiebb/edit/listing) · [Privacy policy](https://vela-privacidade.balmy-hill-6634.chatgpt.site/en/) · [All six descriptions and screenshot sets](ficha.md)

| Field | Value |
| --- | --- |
| Item ID | `fjlebeoedcoeigbfgjfoepkmklofiebb` |
| Package | `VELA-0.1.4.zip` |
| Category | Social Networking |
| Languages | English (default), Brazilian Portuguese, Spanish, Italian, French, German |
| Distribution | Free, public, all regions |

## Store listing

The [manifest](../../extension/manifest.json) uses the `extensionDescription` message for the localized summary. The [English messages](../../extension/_locales/en/messages.json) provide the default summary.

Select English in the store listing, paste the [English description](description-en.txt) and add the [Focus Mode](en/01-focus-mode.png) and [Filters](en/02-filters.png) screenshots in that order. Repeat for the other five languages with the [matching assets](ficha.md). Use the same [store icon](icone-128.png) for all languages. See Google’s [listing guide](https://developer.chrome.com/docs/webstore/cws-dashboard-listing).

## Single purpose

VELA lets people hide selected feeds, recommendations and short videos on supported social networks in Chrome. Each site has its own filters, and a single switch pauses or restores them all.

## Storage justification

VELA uses chrome.storage.local to save the selected filters for each site, the Focus Mode switch, the language, theme, animation preferences and whether to open the current site’s controls automatically. These settings stay in the local Chrome profile between sessions.

## Host permission justification

VELA runs content scripts on supported pages of Instagram, YouTube, TikTok, X (including Twitter), Facebook and Reddit. It checks the current URL, page structure, links and text to identify the sections the user chose to hide. It watches for new content as the page changes and pauses media in blocked areas. The popup asks the content script in the active tab which supported site is open so it can show the right controls.

All processing happens locally. VELA never logs browsing history or sends page content, browsing data or preferences to the developer or third parties. The package includes all executable code and translations.

The [six privacy pages](../../vela-privacidade/dist/) require a separate deployment. Before submitting the update, check that the public policy shows version 0.1.4 and that all six language links work.

## Test instructions

No VELA account or subscription is required. Individual sites may have their own sign-in or consent prompts.

1. Open a new tab and select VELA from Chrome’s Extensions menu. On a fresh install, Focus Mode starts with eight filters enabled across Instagram and YouTube.
2. Select the settings icon. Switch to a different language and reopen VELA to verify the preference persists. Select Automatic to follow Chrome’s display language. If that language is unsupported, the interface defaults to English.
3. Visit [YouTube Shorts](https://www.youtube.com/shorts/) and check that VELA displays a message in the selected language. Open VELA and turn off Shorts. The overlay disappears. Turn Shorts back on.
4. Return to the app list. Switch Focus Mode off and on to verify that the individual filter choices are preserved.
