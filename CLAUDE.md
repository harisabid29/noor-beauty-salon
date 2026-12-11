# Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules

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

## Pages
See AGENTS.md "Pages (added)": about, mehndi-designs, makeup-looks, hair-work (static, share subpages.css/subpage.js/reveal.js). Gallery images in assets/gallery/* are unlicensed demo; owner getting permission. Hours 8AM-10PM, 4.9★/123 Google reviews.
