# SkyDraft — Competitive LoL Macro Scouting & Fearless Draft System

> **Category 2 (LoL): Macro Scouting & Draft Management System** — Cloud9 × JetBrains: *Sky's The Limit Hackathon 2026*

SkyDraft replaces fragmented pre-match coaching spreadsheets with a single, zero-latency tactical platform built specifically for **Fearless Draft Bo3/Bo5** preparation.

**Live demo (HTTPS):** https://skydraft-cloud9.pages.dev/

---

## Core Capabilities

1. **Interactive Bo5 Fearless Draft Organizer (20-Step Tournament Order)**
   - Enforces official competitive draft order (`BB1–RB3 → BP1–RP3 → RB4–BB5 → RP4–RP5`) across Games 1–5.
   - Automatically locks out every champion picked by either team in prior games while keeping prior-game bans legal.
   - Includes a **1-click "G3 Fearless Demo"** button that loads a realistic Game 3 crunch with 20 Fearless-locked champions.

2. **Live Counterfactual Win-Probability & Recommendation Engine**
   - Computes real-time Blue vs. Red win probability on every single pick and ban using base meta strength, internal composition synergies, head-to-head lane counters, AP/AD & engage balance, opponent comfort denial, and **Fearless Game 3–5 pool-depletion pressure**.
   - Simulates every legal candidate for the active turn and ranks the top recommendations by **exact win-rate delta (`+Δ%`)** with concrete coaching rationale.

3. **Data-Backed "How to Win" Opponent Scouting & Macro Context**
   - Answers the two hardest coaching questions before match day:
     - *What pick/ban tendencies repeat most often for this opponent?*
     - *How does their draft strategy shift in a Fearless Draft Game 3, 4, or 5 scenario?*
   - Connects early-game macro telemetry (jungle first-clear pathing bias, Voidgrubs vs. First Drake priority, Gold@15, vision tempo) directly to draft calls.

4. **GRID Esports Data JSON Importer & Match-Day Brief Exporter**
   - Validates and ingests GRID Series State JSON exports (`grid.series-state.v1`) to hydrate opponent profiles and prior-game Fearless lockouts in one click.
   - Includes ready-to-run **JetBrains HTTP Client** GraphQL queries (`grid-api/grid-queries.http`) for GRID Central Data & Series State APIs.
   - Exports a clean, ready-to-print **Match-Day Coaching Brief (.md)**.

---

## JetBrains Tooling Integration

- **WebStorm / IntelliJ IDEA:** Pre-configured run configurations in `.idea/runConfigurations/` for one-click unit test execution (`SkyDraft Unit Tests`) and local preview server (`SkyDraft Local Server`).
- **JetBrains Junie:** Architectural invariants and verification workflow codified in `.junie/guidelines.md`.
- **JetBrains HTTP Client:** Executable GRID GraphQL scouting queries in `grid-api/grid-queries.http`.

---

## Quick Start (Zero Build Dependencies)

```bash
# Run all deterministic unit tests (Node 20+)
npm test

# Launch local coaching workspace
npm start
# Open http://127.0.0.1:4173
```

## Architecture

```text
cloud9-jetbrains/
├── index.html                           # 4-view tactical coaching shell (Draft, Scout, Macro, GRID)
├── src/
│   ├── data/champions.js                # 48 pro-meta LoL champions (synergies, counters, attributes)
│   ├── data/scouting.js                 # Pro opponent profiles (TL, FLY, GEN, T1) + Sample GRID payload
│   ├── engine/fearlessEngine.js         # Pure Fearless Draft, Counterfactual Win-Prob & GRID engine
│   ├── app.js                           # Interactive UI controller & keyboard shortcuts (1-4, /)
│   └── styles.css                       # Linear/Vercel-inspired dark tactical UI (320px–1440px)
├── tests/fearlessEngine.test.js         # 7 automated Node unit tests (100% pass)
├── grid-api/grid-queries.http           # JetBrains HTTP Client GRID GraphQL queries
├── .idea/runConfigurations/             # WebStorm / IntelliJ run configurations
└── .junie/guidelines.md                 # JetBrains Junie project guidelines
```

## Riot Games Developer Policy Compliance
SkyDraft uses 100% original UI, typography, geometric SVG emblems, and structured tactical data — no Riot Games copyrighted splash artwork, icons, or audio assets are redistributed.

## License
Released under the [MIT License](./LICENSE).
