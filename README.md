# Who writes the proof? — Slidev deck

Karate Labs 2nd User Conference · FOST Paris · 3 Dec 2026 · 20 min.

```bash
npm install
npm run dev      # http://localhost:3030 — presenter view: /presenter
npm run export   # who-writes-the-proof.pdf (backup)
```

- `slides.md` — content and timed speaker notes
- `components/` — 3D (three.js): CoverField, GrowthBars, AgentSphere, CostSurface, SeatsPipeline; 2D figures: ScaleBalance, GapChart, Slope, ProofLanes, Shrink, QueueSim, Inversion, CountUp
- `composables/useStage.ts` — shared three.js stage (pauses off-slide, renders a still frame in overview/export)
- `styles/` — "lab notebook" design system; fonts are bundled locally (works offline)
- `slide-bottom.vue` — running head, folio, crop marks (`bare: true` in a slide's frontmatter hides the head)
