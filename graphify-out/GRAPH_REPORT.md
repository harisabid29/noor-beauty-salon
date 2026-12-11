# Graph Report - noor-beauty-salon  (2026-12-12)

## Corpus Check
- 16 files · ~592,436 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 112 nodes · 120 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `24b80948`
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
4. `Noor Beauty Salon (Chishtian) — see AGENTS.md for shared rules` - 5 edges
5. `Noor Beauty Salon (Chishtian)` - 4 edges
6. `getSelectedItems()` - 4 edges
7. `buildWhatsAppMessage()` - 4 edges
8. `launch()` - 4 edges
9. `renderServices()` - 3 edges
10. `renderPackages()` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (18 total, 2 thin omitted)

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

### Community 16 - "scrolltop.js"
Cohesion: 0.52
Nodes (5): hop(), launch(), show(), sim(), sparks()

## Knowledge Gaps
- **56 isolated node(s):** `Files`, `Rules`, `Workflow`, `REVIEWS`, `state` (+51 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `formatRange()` connect `formatRange` to `app.js`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `Files`, `Rules`, `Workflow` to the rest of the system?**
  _56 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._