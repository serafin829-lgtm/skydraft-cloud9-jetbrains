# SkyDraft — JetBrains Junie Project Guidelines

## Architecture & Module Boundaries
- `src/data/champions.js`: 48 competitive LoL champions with role, flex, damage type, engage, peel, early tempo, scaling, synergies, and counters.
- `src/data/scouting.js`: Pro opponent scouting profiles and `SAMPLE_GRID_SERIES` payload matching `grid.series-state.v1`.
- `src/engine/fearlessEngine.js`: Pure, deterministic ES module engine (zero DOM dependencies). Must stay 100% browser + Node compatible.
- `src/app.js` + `src/styles.css`: Zero-build interactive UI following strict dark-surface hairline design and 320px responsive layout.

## Non-Negotiable Invariants
1. **Fearless Draft Rule:** Any champion picked in Game N (by either Blue or Red) is locked out for both teams in Games N+1..5. Prior-game bans remain legal.
2. **20-Step Tournament Order:** `DRAFT_SEQUENCE` must strictly follow competitive Bo5 order (BB1..RB3 -> BP1..RP3 -> RB4..BB5 -> RP4..RP5).
3. **Counterfactual Engine Purity:** `recommendNextActions()` must never recommend a Fearless-locked or already-used champion.
4. **Riot Developer Policy Compliance:** Do not commit Riot Games copyrighted splash art, icons, or audio assets.

## Verification Command
Always run the native Node test suite after any engine or data edit:
```bash
npm test
```
