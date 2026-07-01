# Commerce Configurator — Aura Acoustics

A frontend-only, portfolio-grade e-commerce demo: a premium headphone storefront
with a live product configurator, animated cart, and a mock three-step checkout.
Built to show commercial frontend engineering — state management, motion design,
responsive layouts, and dense, clickable product UX — with **no backend at all**.

> **Synthetic demo.** Every product, price, review count, stock badge, and order
> on this site is invented. Nothing is charged, nothing ships, and no data leaves
> the browser.

## Stack

- **Next.js 16** (App Router, static output) + **React 19** + **TypeScript**
- **Tailwind CSS 4** — custom design tokens with light/dark themes
- **Framer Motion** — page transitions, drawer/modal springs, layout animations,
  animated price counter, checkout stepper
- **Zustand** (with `persist`) — cart, saved builds, and order history survive reloads
- **next-themes** — persisted light/dark toggle
- Product visuals are parameterized **SVG compositions** recolored per finish/material
  (no image assets, no 3D dependency blocking ship)

## Features

**Home** — animated hero with auto-cycling finish previews, floating spec chips,
category chips, featured cards, configurator CTA panel.

**Shop (`/products`)** — text search, category chips with a sliding active pill,
color and material filters, max-price range slider, four sort orders, skeleton
loading state, animated grid enter/exit (`AnimatePresence` + `layout`), designed
empty state.

**Configurator (`/configure/aura-one`)** — 5 finishes × 3 ear-pad materials ×
3 driver packages plus 4 add-ons; live recolored product visual, animated price
and spec updates, variant comparison modal, save-build demo action (persisted),
recommendations, sticky mobile price bar.

**Cart drawer** — add/remove/update quantity with layout animations, subtotal /
tax / shipping breakdown, free-shipping progress bar, animated empty state.

**Checkout (`/checkout`)** — three steps (details → shipping & payment mock →
review) with directional slide transitions, per-field validation with animated
error messages, fake processing spinner, and an animated order-confirmed screen.

**Orders** — modal with a mock order timeline (confirmed → assembly → shipped →
delivered); orders placed through the demo checkout appear there too.

**Theming & responsive** — persisted light/dark theme, every component styled for
both; hamburger mobile nav; configurator, cart, and checkout verified at 360 px
and 390 px with no horizontal overflow.

## Screenshots

| | |
|---|---|
| ![Home light](docs/screenshots/home-light.png) | ![Home dark](docs/screenshots/home-dark.png) |
| ![Configurator light](docs/screenshots/configurator-light.png) | ![Configurator dark](docs/screenshots/configurator-dark.png) |
| ![Product listing](docs/screenshots/product-listing.png) | ![Cart drawer](docs/screenshots/cart-drawer.png) |
| ![Checkout](docs/screenshots/checkout-flow.png) | |

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="280" />
  <img src="docs/screenshots/mobile-configurator.png" alt="Mobile configurator" width="280" />
</p>

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

### Browser QA script

`scripts/qa.mjs` drives the whole app in headless Chromium: overflow checks at
360/390/768/1440, theme toggle + persistence, filters/search/sort, the full
configurator pricing math, cart quantity/removal, the checkout happy path and
validation failures — and regenerates all screenshots.

```bash
npm install --no-save playwright && npx playwright install chromium
npm run start -- -p 3100
node scripts/qa.mjs
```

## Deployment (commerce.k1ngp1n.com)

The app is fully static/SSG — any Node host or static-capable platform works.

- **Vercel**: import the repo, framework preset “Next.js”, no env vars needed.
  Add `commerce.k1ngp1n.com` under Project → Settings → Domains and create a
  CNAME record pointing to `cname.vercel-dns.com`.
- **Self-hosted**: `npm run build && npm run start -- -p 3000` behind a reverse
  proxy for `commerce.k1ngp1n.com`.
- No API keys, no database, no server-side secrets — state lives in
  `localStorage` (`cc-cart`, `cc-saved`, `theme`).

## Notes

- All catalog data lives in `src/lib/catalog.ts`; pricing rules in `src/lib/pricing.ts`.
- This is a portfolio piece: no real brand, client, or sales claims are made.
