# Noor Beauty Salon (Chishtian)

Static, no-build site. Live: https://noor-beauty-salon-chishtian.vercel.app/ (Vercel, `cleanUrls`, immutable cache on `/assets`).

## Files
- `index.html`: homepage. Sections: hero, how-it-works, services, packages, gallery, ideas, sanctuary (studio tour), reviews, visit.
- `about.html`, `mehndi-designs.html`, `makeup-looks.html`, `hair-work.html`: static sub-pages. Edit the HTML directly (the generator that made them is not in the repo).
- `styles.css` (theme tokens, `data-theme`, Manrope + Inter), `subpages.css` (sub-page layout, gallery, lightbox).
- `app.js`: homepage data (`SALON_CONFIG`, `CATEGORIES`, `SERVICES`, `PACKAGES`, `REVIEWS`) on top, then render, WhatsApp booking drawer, theme toggle, studio angles, mobile nav. Selection in localStorage `noor_salon_selected_ids_v1`.
- `subpage.js` (theme, menu, lightbox, WhatsApp share per design), `reveal.js` (scroll reveals, all pages).
- `favicon.svg`, `robots.txt`, `sitemap.xml`, `vercel.json`.
- `assets/images/*.webp`: studio-angle-* and salon-* are real studio photos; the rest are AI imagery.
- `assets/gallery/{mehndi,makeup,hair}/<category>/N.webp`: polished demo imagery for the idea galleries.

## Rules
- No framework, no build step, no new dependencies.
- Prices are estimated PKR ranges only. Never show fixed prices. Owner confirms numbers on WhatsApp.
- Never invent reviews, ratings or claims. Facts verified from Google listing: 4.9 stars, 123 reviews, hours every day 8 AM to 10 PM (checked Dec 2026).
- Imagery must be polished and professional. Owner rejected raw Google Maps and phone photos: do not add them. Gallery photos are demo imagery, never described as "our clients" or "real results".
- Gallery images are unlicensed web demos. Owner will obtain permission separately. Skip watermarked images.
- Nav menu lists pages only (Home, Mehndi, Makeup, Hair, About). Never add homepage section anchors (`#services`, `#visit`) to the nav. Section links belong in buttons and footer.
- Every gallery image: `width`/`height`, `loading="lazy"`, descriptive alt, caption. Each sub-page keeps its own title, description, canonical, OG, JSON-LD; add new pages to `sitemap.xml`.
- Respect `prefers-reduced-motion`.
- Change visual design only in small, previewed steps. Owner prefers the current look over full redesigns.
- Update buttons in place on toggle (keeps keyboard focus).
- Edit services/prices only in `app.js` data blocks.
- Do not publish the owner's name. Salon is ladies-only.
- Internal links are root-relative clean URLs (`/hair-work`). Preview locally with `npx serve .` (honours `cleanUrls`). Live Server 404s on them.

## Workflow
Caveman terse replies, ponytail laziest working change, graphify (`graphify-out/`) before cross-file questions. Git hooks auto-rebuild the code graph on commit. Run `/graphify --update` after doc/image changes.
