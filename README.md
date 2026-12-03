# Tolliver & Sons

A sample plumbing, heating and air website by Ricky Li, built with Astro and hosted on
Cloudflare. Tolliver & Sons is an invented business in Kansas City, Missouri: its name,
address, phone number and prices are made up, the booking form sends nothing, and the
pages ask search engines not to index them.

Live at https://tolliver-and-sons-plumbing-hvac.rickyli0321.workers.dev/

## Setup

Needs Node 24, the version in `.nvmrc` (22.23.4 or later also works).

```bash
git clone https://github.com/rickyli1010/tolliver-and-sons-plumbing-hvac.git
cd tolliver-and-sons-plumbing-hvac
nvm use
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Live preview at http://localhost:4321/ |
| `npm test` | Tests for the service list, opening hours and arrival windows |
| `npm run build` | Builds into `dist/` |
| `npm run preview` | Serves the built site at http://localhost:4321/ |
| `npm run deploy` | Tests, builds, and publishes to Cloudflare from this computer |

## Where things are

| To change | Edit |
| --- | --- |
| The services, one page each, with signs, work, prices and questions | `src/data/services.json` |
| The “What’s going on at home?” tiles | `src/data/problems.json` |
| Name, phone, address, fees, the tune-up plan and the service area | `src/data/business.json` |
| Office hours and the length of an arrival window | `src/data/hours.json` |
| The home page | `src/pages/index.astro` |
| The service page template | `src/pages/services/[slug].astro` |
| Header, footer, logo, icons, photos and booking form | `src/components/` |
| Colors, fonts and spacing | `src/styles/tokens.css` |
| Page styles | `src/styles/style.css` |
| Photos | `src/assets/photos/` (each as `<name>-<width>.webp`) |
| Hosting | `wrangler.jsonc` |

Each service in `services.json` becomes a page at `/services/<slug>/`. A bad or repeated
slug, a missing field, or a problem that points at an unknown service stops the build with
a message naming it.

The next opening, the form’s arrival windows and the open or closed tag are worked out
in the browser on Kansas City time (`src/lib/hours.js`), so they stay right whatever the
visitor’s time zone. Without JavaScript the page still works: the badge says to call,
and the form stays disabled.

## Hosting

Cloudflare Workers serves the built site as static files, from a Worker named
`tolliver-and-sons-plumbing-hvac` (set in `wrangler.jsonc`). Use these settings when
connecting the repository in Cloudflare:

| Setting | Value |
| --- | --- |
| Build command | `npm test && npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler versions upload` |
| Root directory | empty |

A failing test stops the build, and the live site stays as it was. `npm run deploy` does
the same from this computer, and needs `npx wrangler login` once.

## Photographs

From Wikimedia Commons, cropped and resized. Their authors and licenses are credited in
`src/components/Footer.astro`, and those credits must stay with the photos.
