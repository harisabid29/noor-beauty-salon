# Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules

Static, no-build site. Live: https://noor-beauty-salon-chishtian.vercel.app/ (Vercel, `cleanUrls`, immutable cache on `/assets`, auto-deployed via GitHub pushes).

## Files
- `index.html`: markup, meta, Clarity (`zrm4antkik`) + PII mask. Sections: hero, how-it-works, services, packages, gallery, ideas (Mehndi, Makeup, Hair, Brow shapes), sanctuary, reviews, visit.
- `about.html`, `mehndi-designs.html`, `makeup-looks.html`, `hair-work.html`, `brow-shapes.html`, `order.html`: static sub-pages + 4/5-step order wizard.
- `styles.css`, `subpages.css`, `order.css`, `tabbar.css`: light/dark theme tokens (`data-theme`), Manrope + Inter, mobile tab bar.
- `data.js`: `SALON_CONFIG`, `CATEGORIES`, `CATEGORY_IMAGES`, `SERVICES`, `PACKAGES` (`code`, `refs`, `refCat`, `noteHint`).
- `gallery-data.js`: gallery catalog (`m*`, `k*`, `h*`, `bsh1`–`bsh5`).
- `app.js`, `order.js`, `order-tray.js`, `subpage.js`, `reveal.js`, `scrolltop.js`, `tabbar.js`.
- `assets/images/*.webp` (`studio-angle-*` and `salon-*` real; `svc-*.webp` & lookbook AI) + `assets/gallery/{mehndi,makeup,hair,brows}`.

## Rules & Workflow
- No framework, no build step, estimated PKR ranges only, no fixed prices, no owner name, no client faces.
- Edit services/prices/refs only in `data.js`. Never renumber stable `code` or gallery IDs.
- Respect `prefers-reduced-motion` and keep nav to the 5 top-level pages only.
- Follow `ponytail` + `caveman` + `graphify-project-ref` (`graphify update .` after edits) + `github-vercel-git-workflow`.
