# Graph Report - noor-beauty-salon  (2026-12-12)

## Corpus Check
- 14 files · ~589,634 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 101 nodes · 107 edges · 16 communities (14 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f12882fc`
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

## God Nodes (most connected - your core abstractions)
1. `formatRange()` - 6 edges
2. `updateSelectionUI()` - 6 edges
3. `toggleSelection()` - 6 edges
4. `Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules` - 5 edges
5. `getSelectedItems()` - 4 edges
6. `buildWhatsAppMessage()` - 4 edges
7. `Noor Beauty Salon (Chishtian)` - 4 edges
8. `renderServices()` - 3 edges
9. `renderPackages()` - 3 edges
10. `updateWhatsAppLink()` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (16 total, 2 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.05
Nodes (38): bookingDrawer, brushOverlay, categoryTabsEl, clearAllBtn, clientDateInput, clientNameInput, clientNotesInput, clientTimeSelect (+30 more)

### Community 1 - "Noor Beauty Salon (Chishtian)"
Cohesion: 0.40
Nodes (4): Files, Noor Beauty Salon (Chishtian), Rules, Workflow

### Community 2 - "formatRange"
Cohesion: 0.21
Nodes (13): buildWhatsAppMessage(), formatPKR(), formatRange(), getAllSelectableItems(), getSelectedItems(), openDrawer(), renderPackages(), renderServices() (+5 more)

### Community 3 - "Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules"
Cohesion: 0.33
Nodes (5): Files, Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules, Pages, Rules, Workflow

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
Cohesion: 0.33
Nodes (5): CATEGORIES, PACKAGES, NOTE: All prices are estimated PKR ranges only (no fixed prices),, SALON_CONFIG, SERVICES

## Knowledge Gaps
- **54 isolated node(s):** `REVIEWS`, `state`, `headerEl`, `categoryTabsEl`, `searchInputEl` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `toggleSelection()` connect `formatRange` to `app.js`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `REVIEWS`, `state`, `headerEl` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._