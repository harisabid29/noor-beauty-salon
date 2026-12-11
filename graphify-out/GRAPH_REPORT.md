# Graph Report - noor-beauty-salon  (2026-12-11)

## Corpus Check
- 22 files · ~47,914 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .xml 1)

## Summary
- 113 nodes · 127 edges · 18 communities (9 shown, 9 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9667219`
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

## God Nodes (most connected - your core abstractions)
1. `updateSelectionUI()` - 7 edges
2. `formatRange()` - 6 edges
3. `toggleSelection()` - 5 edges
4. `syncFromStorage()` - 5 edges
5. `getAllSelectableItems()` - 4 edges
6. `getSelectedItems()` - 4 edges
7. `renderServices()` - 4 edges
8. `renderPackages()` - 4 edges
9. `buildWhatsAppMessage()` - 4 edges
10. `Noor Beauty Salon (Chishtian)` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (18 total, 9 thin omitted)

### Community 0 - "app.js"
Cohesion: 0.04
Nodes (40): bookingDrawer, brushOverlay, categoryTabsEl, clearAllBtn, clientDateInput, clientNameInput, clientNotesInput, clientTimeSelect (+32 more)

### Community 1 - "Noor Beauty Salon (Chishtian)"
Cohesion: 0.40
Nodes (4): Files, Noor Beauty Salon (Chishtian), Rules, Workflow

### Community 2 - "formatRange"
Cohesion: 0.23
Nodes (14): buildWhatsAppMessage(), formatPKR(), formatRange(), getAllSelectableItems(), getSelectedItems(), loadSelectedIds(), openDrawer(), renderPackages() (+6 more)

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
Cohesion: 0.29
Nodes (5): CATEGORIES, CATEGORY_IMAGES, PACKAGES, SALON_CONFIG, SERVICES

### Community 16 - "scrolltop.js"
Cohesion: 0.52
Nodes (5): hop(), launch(), show(), sim(), sparks()

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `updateSelectionUI()` connect `formatRange` to `app.js`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `formatRange()` connect `formatRange` to `app.js`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._