# VELA for Chrome · 0.1.3

[Developer dashboard](https://chrome.google.com/webstore/devconsole/26fd2062-43f2-49bc-aed8-38d5a48814e4/fjlebeoedcoeigbfgjfoepkmklofiebb/edit/listing) · [Package](../../VELA-0.1.3.zip) · [Privacy policy](https://vela-privacidade.balmy-hill-6634.chatgpt.site/en/)

| Field | Value |
| --- | --- |
| Item ID | `fjlebeoedcoeigbfgjfoepkmklofiebb` |
| Category | Social Networking |
| Listing language | English |
| Interface language | English |
| Distribution | Free, public, all regions |
| Graphics | [Store icon](icone-128.png), [Focus Mode](01-focus-mode.png), [Filters](02-filters.png) |

## Summary from manifest.json

Hide Reels, Shorts, and recommendations across six social networks. Free forever. No ads. We don’t collect your data.

## Store description

Check your Instagram messages and watch Stories with the home feed hidden. Browse your YouTube subscriptions without scrolling past Shorts. You choose what stays visible on each site.

What you can hide

• Instagram and Facebook — Reels, suggested posts, and the home feed
• YouTube — Shorts, related videos, and homepage recommendations
• TikTok and X — the For You feed and suggested accounts
• Reddit — r/popular, r/all, and community suggestions

Getting started

Filters for Instagram and YouTube are on by default. Click the VELA icon in Chrome to adjust individual filters or enable another site.

Switch off Focus Mode to pause all filters. Turn it back on to restore your choices.

Your privacy

All filtering happens in your browser. VELA checks the address and content of supported pages to find what you’ve chosen to hide. It saves only your settings in your local Chrome profile.

We don’t collect or sell your data. VELA never logs your browsing history or sends your data to us or third parties.

VELA is open source and free forever. No ads, no tracking, no subscriptions. You don’t need a VELA account.

## Single purpose

VELA lets people hide selected feeds, recommendations and short videos on supported social networks in Chrome. Each site has its own filters, and a single switch pauses or restores them all.

## Storage justification

VELA uses chrome.storage.local to save the selected filters for each site, the Focus Mode switch, the theme, animation preferences and whether to open the current site’s controls automatically. These settings stay in the local Chrome profile so they persist between sessions.

## Host permission justification

VELA runs content scripts on supported pages of Instagram, YouTube, TikTok, X (including Twitter), Facebook and Reddit. It checks the current URL, page structure, links and text to identify the sections the user chose to hide. It watches for new content as the page changes and pauses media in blocked areas. The popup asks the active tab which supported site is open so it can show the right controls. All processing happens locally. VELA does not save a browsing history or transmit page content.

## Test instructions

No VELA account or login is required. The interface is in English.

1. Open a new tab and select VELA from Chrome’s Extensions menu. Focus Mode starts with eight filters enabled across Instagram and YouTube.
2. Visit https://www.youtube.com/shorts/ and dismiss any consent prompt. VELA displays “Shorts hidden”.
3. Open VELA and turn off Shorts. The overlay disappears. Turn Shorts back on.
4. Select Apps. Switch Focus Mode off and on to verify that your filter choices are preserved.
