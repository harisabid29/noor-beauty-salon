# Noor Beauty Salon (Chishtian)

Static, no-build landing site. Live: https://noor-beauty-salon-chishtian.vercel.app/ (Vercel, `cleanUrls`, immutable cache on `/assets`).

## Files
- `index.html`: markup, meta. Sections: hero, how-it-works, services, packages, gallery, sanctuary (studio tour), reviews, visit.
- `styles.css`: light/dark theme tokens (`data-theme`), Manrope + Inter.
- `app.js`: data (`SALON_CONFIG`, `CATEGORIES`, `SERVICES`, `PACKAGES`, `REVIEWS`) on top, then render, WhatsApp booking drawer, theme brush-sweep toggle, studio angle switcher, mobile nav. Selection in localStorage `noor_salon_selected_ids_v1`.
- `robots.txt`, `sitemap.xml`, `assets/images/*.webp` (studio-angle-*, salon-* are real photos; rest AI imagery).

## Rules
- No framework, no build step, no new dependencies.
- Prices are estimated PKR ranges only. Never show fixed prices. Owner must confirm numbers.
- Never invent reviews, ratings or claims. No client faces. Lookbook images are illustrative AI imagery; studio photos are real.
- Respect `prefers-reduced-motion`. Change visual design only in small, previewed steps: owner prefers current look over full redesigns.
- Update buttons in place on toggle (keeps keyboard focus).
- Edit services/prices only in `app.js` data blocks.

## Workflow
Caveman terse replies, ponytail laziest working change, graphify (`graphify-out/`) before cross-file questions.

## Pages (added)
- `about.html`, `mehndi-designs.html`, `makeup-looks.html`, `hair-work.html`: generated static pages (clean URLs via vercel.json). Shared: `subpages.css`, `subpage.js` (theme, menu, lightbox, WhatsApp share of a design), `reveal.js` (scroll reveals, also on the homepage).
- `assets/gallery/**`: DEMO inspiration images collected from web search (mehndi, makeup). Owner will obtain licences separately. Replace or clear before relying on them commercially. `assets/images/real-*.webp` are edited photos from the salon's own Google Maps listing (hair from behind, no faces).
- Salon hours (Google listing): every day 8 AM to 10 PM. Google rating 4.9 from 123 reviews (checked Dec 2026).
