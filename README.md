# Nomadian Touch

In-home massage therapy · Islamabad & Rawalpindi.

A single-page site with a scroll-driven Three.js "interstellar calm" experience:
a breathing particle orb wrapped in a luminous ring, drifting through a
winter-quiet starfield. Mobile-first, no build step, no external requests —
everything (Three.js, Lenis, fonts) is vendored.

## Structure

```
index.html        — all content & sections
css/style.css     — mobile-first styles, loader, reveals, HUD
js/main.js        — loader, smooth scroll, reveals, booking widget
js/scene.js       — the WebGL cosmos (orb, ring, stars, scroll journey)
vendor/           — three.module.min.js, lenis.mjs
fonts/            — Cormorant Garamond + Manrope (woff2, self-hosted)
```

## Before going live

1. **WhatsApp number** — in `js/main.js`, set:
   ```js
   const OWNER_WHATSAPP = '923001234567'; // your number, digits only
   ```
   Until set, the booking button opens WhatsApp's share picker with the
   message pre-written instead of a direct chat.
2. **Testimonials** — the three quotes in `index.html` are placeholders.
   Replace them with real client words (initials only keeps it discreet).
3. **Pricing** — adjust the three session cards in the booking section.

## Run locally

Any static server works:

```
python3 -m http.server 8080
```

## Deploy

Push to GitHub → Settings → Pages → serve from branch root. All paths are
relative, so it works under a subpath too.
