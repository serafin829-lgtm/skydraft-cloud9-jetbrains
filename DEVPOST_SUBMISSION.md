# Devpost Submission — SkyDraft (Cloud9 × JetBrains Hackathon 2026)

## Project Name
**SkyDraft**

## Tagline (max 60–100 chars)
Fearless Draft Simulator, Live Win-Prob Engine & GRID Macro Scouting for Pro LoL Coaches

## Category
**Category 2 (LoL): Macro Scouting & Draft Management System**

## Live Demo
https://skydraft-cloud9.pages.dev/

---

## Inspiration
In 2025–2026 competitive League of Legends, **Fearless Draft** changed series preparation forever. Static spreadsheets break down by Game 3 when 20+ champions are locked out and an opponent's comfort pool collapses. Cloud9 coaches need a fast, zero-clutter tactical desk that connects repeating opponent tendencies, early-game macro habits, and live pick/ban win-rate impact in one screen.

## What It Does
**SkyDraft** is a modular, Fearless-ready League of Legends coaching platform organized into four focused views:
1. **Draft Room:** Runs the exact 20-step competitive draft across Games 1–5, enforces Fearless cross-game lockouts automatically, evaluates live Blue vs. Red win probability with factor breakdowns, and ranks counterfactual Next Ban / Next Pick recommendations by exact win-rate delta (`+Δ%`).
2. **Opponent Scout:** Surfaces repeating pick/ban tendencies, Fearless Game 1 vs. Game 3–5 win-rate dropoffs, exploitable role cliffs, and data-backed **"How to Win"** counter-strategies.
3. **Macro Context:** Translates early-game jungle pathing bias, Voidgrubs vs. First Drake priority, Gold@15, and vision tempo directly into actionable draft calls.
4. **GRID & Export:** Validates and ingests GRID Series State JSON exports (auto-hydrating Games 1–2 Fearless lockouts), provides ready-to-run JetBrains HTTP Client queries for GRID GraphQL endpoints, and exports a clean Markdown Match-Day Coaching Brief.

## Methodology Write-up
SkyDraft models draft advantage as an explainable, deterministic composition evaluator rather than an opaque black box:
- **Feature Layers:** Each draft step evaluates (1) base pro-meta champion strength, (2) pairwise team synergies, (3) direct lane/teamfight counters, (4) AP/AD damage diversity & engage threshold, (5) opponent comfort denial from scouting history, and (6) **Fearless Game 3–5 pool-depletion pressure** scaled by how many of the opponent's top comfort picks are locked out.
- **Counterfactual Search:** On every turn, the engine simulates every legal, non-Fearless-locked champion and computes `ΔWinProb = WinProb(state + candidate) - WinProb(state)`, returning ranked recommendations with human-readable coaching rationales so coaches immediately understand *why* a ban or pick moves the odds.

## JetBrains Tools Used
- **WebStorm / IntelliJ IDEA:** Used to structure the ES module architecture, run native Node unit tests via committed `.idea/runConfigurations/`, and inspect code quality.
- **JetBrains HTTP Client:** Used to author and test executable GRID Central Data & Series State GraphQL queries in `grid-api/grid-queries.http`.
- **JetBrains Junie:** Guided by `.junie/guidelines.md` to enforce pure engine invariants, Fearless lockout rules, and automated regression checks across all 7 unit tests.

## Challenges We Ran Into
- Keeping counterfactual simulation instantaneous (<5ms per turn) across 48 champions and 5 games without a heavy backend, solved with a pure deterministic engine and zero-build ES modules.
- Designing a high-density esports coaching interface that stays legible and overflow-free from 1440px war-room monitors down to 320px mobile screens.

## What's Next
- Direct OAuth/API-key live sync with GRID Series State WebSockets for real-time scrim draft tracking.
- Multi-patch meta calibration and player-level champion pool heatmaps for Cloud9 Academy & LCS/LTA rosters.
