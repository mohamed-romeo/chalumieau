# Chalumieau menu

The electronic menu for Chalumieau (Shalimo), a juice and dessert place: one page, Arabic and right to left, built for a phone.

## Live

https://chalumieau.pages.dev - no-cart version: https://chalumieau-readonly.pages.dev

## Screenshots

![The menu at desktop width](screenshots/menu-desktop.png)

![The menu at phone width](screenshots/menu-mobile.png)

Both are the live menu at https://chalumieau.pages.dev, captured on 1 January 2027, at desktop and phone width. The site is designed phone-first, so the desktop picture shows it in its two-column layout and the phone picture shows the single column it was built for.

## What it does

- **The whole menu on one page**, split into sections (juices, cocktails, milkshakes, ice cream and the rest), each item with its M and L sizes and prices.
- **Live search in Arabic.** Typing narrows the menu as you type; Arabic letter forms and diacritics do not have to match exactly for a hit to appear.
- **A cart.** Each item can be added with a quantity and a size, and the running total is shown before the order is sent.
- **An order you can paste into WhatsApp.** The cart turns into a plain-text order summary that is copied to the clipboard, so the customer pastes it into the shop's WhatsApp chat instead of describing the order by voice.
- **Installable and offline.** It is a PWA: a manifest, a service worker that caches the page and its assets, and it opens and works with no network once installed.
- **A no-cart version.** The read-only build is the same menu without the cart or the order step, for a screen in the shop or a customer who only wants to look.

## Stack

| File | What it is |
| --- | --- |
| `chalumieau-menu.html` | The full app: the menu, the search, the cart and the order text. The original file from his Drive, unchanged. |
| `chalumieau-menu-readonly.html` | The no-cart build. Also the original file from his Drive, unchanged. |
| `manifest.webmanifest` | The web app manifest (name, icons, `display: standalone`, RTL, Arabic). Recovered from the deployed site. |
| `sw.js` | The service worker that caches the app shell for offline use. Recovered from the deployed site. |

There is no build step and no framework. Each HTML file carries its own CSS, its own script and its images inline, so the deployed page is the file itself - open it in a browser and it works.

## What is original and what is reconstructed

The two HTML files are the real originals: they were in his Google Drive, saved on 7 December 2026, and they are published here unchanged. The manifest and the service worker are the copies the live site serves, recovered from the deployment because they were not in Drive.

Nothing in this repository was rewritten or reconstructed for publication. The only change is the file layout: the README is new, and the two HTML files keep their original names.

## Known limitations

- The app is one large HTML file per build, which is how it was written. Editing it means editing that file directly; there is no component structure to work in.
- The two builds are separate files rather than one file with a flag, so a change to the menu has to be made in both to stay in step.
- The manifest's icons are served by the deployment; they are not part of these files.
- The WhatsApp hand-off is a copied text, not an integration: it opens no API and sends nothing by itself.
