# Graph Report - noor-beauty-salon  (2026-12-11)

## Corpus Check
- 22 files · ~47,465 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .xml 1)

## Summary
- 112 nodes · 120 edges · 18 communities (9 shown, 9 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.67)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `22f3cafb`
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
1. `formatRange()` - 6 edges
2. `updateSelectionUI()` - 6 edges
3. `toggleSelection()` - 5 edges
4. `Noor Beauty Salon (Chishtian)` - 4 edges
5. `launch()` - 4 edges
6. `buildWhatsAppMessage()` - 4 edges
7. `getSelectedItems()` - 4 edges
8. `Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules` - 3 edges
9. `place()` - 3 edges
10. `hop()` - 3 edges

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
Nodes (12): buildWhatsAppMessage(), formatPKR(), formatRange(), getAllSelectableItems(), getSelectedItems(), openDrawer(), renderPackages(), renderServices() (+4 more)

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
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Why does `formatRange()` connect `formatRange` to `app.js`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._