# Graph Report - noor-beauty-salon  (2026-12-12)

## Corpus Check
- Corpus is ~16,246 words - fits in a single context window. You may not need a graph.

## Summary
- 33 nodes · 47 edges · 6 communities (4 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5

## God Nodes (most connected - your core abstractions)
1. `syncSelection()` - 6 edges
2. `toggle()` - 6 edges
3. `syncButtons()` - 4 edges
4. `message()` - 4 edges
5. `picked()` - 3 edges
6. `totals()` - 3 edges
7. `renderServices()` - 3 edges
8. `syncMessage()` - 3 edges
9. `save()` - 2 edges
10. `pkr()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `toggle()` --calls--> `syncButtons()`  [EXTRACTED]
  app.js → app.js  _Bridges community 2 → community 3_
- `toggle()` --calls--> `syncSelection()`  [EXTRACTED]
  app.js → app.js  _Bridges community 1 → community 3_

## Import Cycles
- None detected.

## Communities (6 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.14
Nodes (11): ALL, CATEGORIES, dlg, header, menu, menuBtn, PACKAGES, NOTE: All prices are estimated PKR ranges only (no fixed prices), (+3 more)

### Community 1 - "Community 1"
Cohesion: 0.47
Nodes (6): message(), openDrawer(), picked(), syncMessage(), syncSelection(), totals()

### Community 2 - "Community 2"
Cohesion: 0.50
Nodes (4): observe(), renderPackages(), renderServices(), syncButtons()

### Community 3 - "Community 3"
Cohesion: 0.50
Nodes (4): save(), setMenu(), toast(), toggle()

## Knowledge Gaps
- **12 isolated node(s):** `SALON_CONFIG`, `CATEGORIES`, `SERVICES`, `PACKAGES`, `ALL` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `toggle()` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `syncSelection()` connect `Community 1` to `Community 0`, `Community 3`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Why does `syncButtons()` connect `Community 2` to `Community 0`, `Community 3`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `SALON_CONFIG`, `CATEGORIES`, `SERVICES` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._