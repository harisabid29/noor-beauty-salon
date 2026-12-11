# Noor Beauty Salon (Chishtian)

Static, no-build site. Live: https://noor-beauty-salon-chishtian.vercel.app/ (Vercel, `cleanUrls`, immutable cache on `/assets`).

## Files
- `index.html`: homepage. Sections: hero, how-it-works, services, packages, gallery, ideas, sanctuary (studio tour), reviews, visit.
- `about.html`, `mehndi-designs.html`, `makeup-looks.html`, `hair-work.html`: static sub-pages. Edit the HTML directly (the generator that made them is not in the repo).
- `styles.css` (theme tokens, `data-theme`, Manrope + Inter), `subpages.css` (sub-page layout, gallery, lightbox).
- `data.js`: `SALON_CONFIG`, `CATEGORIES`, `SERVICES`, `PACKAGES` (edit services/prices here). Each item has a short stable `code` (B1, H2, P1...) used in order links: never renumber or reuse.
- `gallery-data.js`: gallery catalog + stable photo ids (`mbr3` = Mehndi, Bridal, #3). Update counts when adding gallery images; never renumber published ones.
- `order.html`, `order.js`, `order.css`: 4-step order wizard (services, reference photos from the gallery, details, review) that builds a formatted WhatsApp message plus an order link `/order?o=<base64url JSON>`. No backend: the link is the record. Opening a link shows a read-only order view. Page is `noindex`.
- `order-tray.js` (sub-pages): "Add to order" button on every gallery card and in the lightbox, bottom sheet to attach a photo to a service (or start one), floating order tray. Shares the `noor_order_draft_v1` draft with `order.js`.
- `tabbar.js` + `tabbar.css` (all 5 pages, not `/order`): mobile-only (<900px) bottom tab bar (Home, Looks, Order, WhatsApp, Call) with an edge handle to hide it; open/closed state in `noor_tabbar_v1`. Floating UI (selection dock, to-top, order tray) offsets itself via `--tb`.
- `/order` UI state (current step + chosen categories) persists in `noor_order_ui_v1`; wide screens (>=1240px) show a running summary aside.
- `app.js`: homepage `REVIEWS`, render, WhatsApp booking drawer, theme toggle, studio angles, mobile nav. Selection in localStorage `noor_salon_selected_ids_v1`.
- `subpage.js` (theme, menu, lightbox, WhatsApp share per design), `reveal.js` (scroll reveals, all pages).
- `fx/home.css`, `fx/home.js` (homepage hover/scroll effects, one block per section), `fx/subpages.css`, `fx/subpages.js` (sub-page effects). Hover effects are mouse-only; touch gets tap/scroll equivalents; all respect reduced motion.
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
- Edit services/prices only in `data.js`.
- Do not publish the owner's name. Salon is ladies-only.
- Internal links are root-relative clean URLs (`/hair-work`). Preview locally with `npx serve .` (honours `cleanUrls`). Live Server 404s on them.

## Workflow
Caveman terse replies, ponytail laziest working change, graphify (`graphify-out/`) before cross-file questions. Git hooks auto-rebuild the code graph on commit. Run `/graphify --update` after doc/image changes.
