# Noor Beauty Salon (Chishtian)

Static, no-build site. Live: https://noor-beauty-salon-chishtian.vercel.app/ (Vercel, `cleanUrls`, immutable cache on `/assets`). Deployed automatically via GitHub pushes to `harisabid29/noor-beauty-salon`.

## Files
- `index.html`: homepage. Sections: hero, how-it-works, services, packages, gallery, ideas (4 cards), sanctuary (studio tour), reviews, visit.
- `about.html`, `mehndi-designs.html`, `makeup-looks.html`, `hair-work.html`, `brow-shapes.html`: static sub-pages. Edit the HTML directly (the generator that made them is not in the repo).
- `styles.css` (theme tokens, `data-theme`, Manrope + Inter), `subpages.css` (sub-page layout, gallery, lightbox).
- `data.js`: `SALON_CONFIG`, `CATEGORIES`, `CATEGORY_IMAGES`, `SERVICES`, `PACKAGES` (edit services/prices/refs here). Each item has a short stable `code` (B1, H2, P1...) used in order links: never renumber or reuse. Visual reference rules live per-service in `refs` (`['k','h','m','b']` or `null`), `refCat`, and `noteHint`.
- `gallery-data.js`: gallery catalog + stable photo ids (`mbr3` = Mehndi, Bridal, #3; `bsh1`–`bsh5` = Brow shapes #1–5). Update counts when adding gallery images; never renumber published ones.
- `order.html`, `order.js`, `order.css`: 5-step order wizard (categories → services → reference photos [auto-skipped cleanly when no chosen service uses visual references] → details [date/time, name, notes; in-studio only, phone comes from WhatsApp] → review) that builds a formatted WhatsApp message plus an order link `/order?o=<base64url JSON>`. Gallery photo picker shows only compatible categories per service (`refs`). No backend: the link is the record. Opening a link shows a strictly read-only order view (no Edit button). Page is `noindex`.
- `order-ui.js`: loaded on all 7 pages; owns synchronized draft/selection storage (`noor_order_draft_v1`, `noor_salon_selected_ids_v1`), dynamic header `#header-order-btn` (`Order now` → `My Order [N]`), shared Order Modal (`#booking-drawer`) with sticky reference-photo CTA and reference thumbnails, and unified bottom `.order-dock` on public pages.
- `order-tray.js` (sub-pages): "Add to order" button on every gallery card and in the lightbox + bottom sheet to attach a photo strictly to compatible services (`fits`), syncing via `noor:order-change` with `order-ui.js` and `tabbar.js`.
- `tabbar.js` + `tabbar.css` (all public pages, not `/order`): mobile-only (<900px) bottom tab bar (Home, Looks, Order/My Order [opens shared modal when count > 0], WhatsApp, Call) with a collapsible edge handle (`noor_tabbar_v1`). Floating UI (`.order-dock`, `.to-top`, `.scrolltop`) coordinates cleanly with open/collapsed tabbar states.
- `/order` UI state (current step + chosen categories) persists in `noor_order_ui_v1`; wide screens (>=1240px) show a running summary aside (hidden in read-only `?o=` view).
- `app.js`: homepage `REVIEWS`, category/service/package rendering delegating selection state to `window.NoorOrder`, theme toggle brush sweep, studio angles, mobile nav.
- `subpage.js` (theme, menu, lightbox, WhatsApp share per design), `reveal.js` (scroll reveals, explore-more cards, all pages).
- `fx/home.css`, `fx/home.js` (homepage hover/scroll effects, one block per section), `fx/subpages.css`, `fx/subpages.js` (sub-page effects). Hover effects are mouse-only; touch gets tap/scroll equivalents; all respect reduced motion.
- Analytics: Microsoft Clarity (`zrm4antkik`) in `<head>` across all HTML pages with `data-clarity-mask="true"` on customer PII forms/previews and `?o=` query-PII skip guard on `/order`.
- `favicon.svg`, `robots.txt`, `sitemap.xml`, `vercel.json`.
- `assets/images/*.webp`: `studio-angle-*` and `salon-*` are real studio photos; `svc-*.webp` and editorial lookbook images are custom studio-style AI imagery matched per service/category.
- `assets/gallery/{mehndi,makeup,hair}/<category>/N.webp` and `assets/gallery/brows/shapes/{1..5}.webp`: demo imagery and eyebrow-shape guides.

## Rules
- No framework, no build step, no new dependencies.
- Prices are estimated PKR ranges only. Never show fixed prices. Owner confirms numbers on WhatsApp.
- Never invent reviews, ratings or claims. Facts verified from Google listing: 4.9 stars, 123 reviews, hours every day 8 AM to 10 PM (checked Dec 2026).
- Imagery must be polished and professional. Owner rejected raw Google Maps and phone photos: do not add them. Gallery photos are demo imagery, never described as "our clients" or "real results". Each service card/category must show relevant service imagery (never mismatch makeup brushes on threading or henna on nails).
- Gallery images are unlicensed web demos. Owner will obtain permission separately. Skip watermarked images.
- Nav menu lists pages only (Home, Mehndi, Makeup, Hair, About). Never add homepage section anchors (`#services`, `#visit`) to the nav. Section links belong in buttons and footer.
- Every gallery image: `width`/`height`, `loading="lazy"`, descriptive alt, caption. Each sub-page keeps its own title, description, canonical, OG, JSON-LD; add new pages to `sitemap.xml`.
- Respect `prefers-reduced-motion`.
- Change visual design only in small, previewed steps. Owner prefers the current look over full redesigns.
- Update buttons in place on toggle (keeps keyboard focus).
- Edit services/prices/refs only in `data.js`.
- Do not publish the owner's name. Salon is ladies-only.
- Internal links are root-relative clean URLs (`/hair-work`, `/brow-shapes`). Preview locally with `npx serve .` (honours `cleanUrls`). Live Server 404s on them.

## Workflow
- Skills active: `ponytail` (minimalist, complete, safe diffs), `caveman` (terse high-signal replies), `graphify-project-ref` (read `graphify-out/GRAPH_REPORT.md` / run `graphify query` before cross-file hunts; keep `graphify-out/` updated via `graphify update .`), and `github-vercel-git-workflow` (commit and push after every change; deploy via GitHub-connected Vercel auto-deploy).
