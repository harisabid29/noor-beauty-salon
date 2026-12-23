# Graph Report - noor-beauty-salon  (2026-12-23)

## Corpus Check
- 17 files · ~621,241 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 90 nodes · 91 edges · 19 communities (16 shown, 3 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2acf0831`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.js
- Noor Beauty Salon (Chishtian)
- formatRange
- Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules
- vercel.json
- Noor Beauty Salon Chishtian
- toggleThemeWithBrushSweep
- home.js
- data.js
- gallery-data.js
- scrolltop.js
- order-ui.js

## God Nodes (most connected - your core abstractions)
1. `launch()` - 4 edges
2. `formatRange()` - 4 edges
3. `renderPackages()` - 4 edges
4. `renderServices()` - 4 edges
5. `syncFromStorage()` - 4 edges
6. `Noor Beauty Salon (Chishtian)` - 4 edges
7. `hop()` - 3 edges
8. `show()` - 3 edges
9. `sim()` - 3 edges
10. `toggleSelection()` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (19 total, 3 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.08
Nodes (20): brushOverlay, categoryTabsEl, filterBtnEl, filterDotEl, headerEl, mobileMenuBtn, mobileNavDrawer, packagesGridEl (+12 more)

### Community 1 - "Noor Beauty Salon (Chishtian)"
Cohesion: 0.40
Nodes (4): Files, Noor Beauty Salon (Chishtian), Rules, Workflow

### Community 2 - "formatRange"
Cohesion: 0.38
Nodes (7): formatPKR(), formatRange(), loadSelectedIds(), renderPackages(), renderServices(), syncFromStorage(), toggleSelection()

### Community 3 - "Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules"
Cohesion: 0.50
Nodes (3): Files, Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules, Rules & Workflow

### Community 5 - "Noor Beauty Salon Chishtian"
Cohesion: 0.50
Nodes (3): Easy Customization, Features, Noor Beauty Salon Chishtian

### Community 6 - "toggleThemeWithBrushSweep"
Cohesion: 0.67
Nodes (3): spawnGlitterParticles(), syncThemeUI(), toggleThemeWithBrushSweep()

### Community 9 - "home.js"
Cohesion: 0.38
Nodes (3): activeTab(), measure(), place()

### Community 10 - "data.js"
Cohesion: 0.25
Nodes (7): CATEGORIES, CATEGORY_IMAGES, PACKAGES, NOTE: All prices are estimated PKR ranges only (no fixed prices),, SALON_CONFIG, SERVICE_INCLUDES, SERVICES

### Community 16 - "scrolltop.js"
Cohesion: 0.52
Nodes (5): hop(), launch(), show(), sim(), sparks()

## Knowledge Gaps
- **37 isolated node(s):** `brushOverlay`, `categoryTabsEl`, `filterBtnEl`, `filterDotEl`, `headerEl` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `brushOverlay`, `categoryTabsEl`, `filterBtnEl` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._