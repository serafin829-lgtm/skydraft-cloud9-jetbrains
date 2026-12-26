# SkyDraft — Demo Video Script (2:30 max, YouTube Public, English)

> **Rules Check:** Cloud9 × JetBrains requires a public YouTube demo video under 3 minutes in English showing the project working end-to-end. **Human voice is NOT mandatory** — clear on-screen captions or clean English narration both comply.

---

### [0:00 – 0:20] Hook & Problem
- **Screen:** Open SkyDraft at Draft Room (clean Game 1 view).
- **Caption / Voiceover:** "Fearless Draft broke traditional League of Legends coaching spreadsheets. By Game 3 of a Bo5, 20 champions are locked out and coaches have 30 seconds to calculate win-rate shifts. Meet **SkyDraft** — a Fearless-ready draft and macro scouting desk built for Cloud9."

### [0:20 – 1:05] Live Game 3 Fearless Crunch & Counterfactual Engine
- **Action:** Click **"G3 Fearless Demo"** in the top bar.
- **Screen:** Immediately jumps to Game 3 with **20 Fearless-locked champions** highlighted in amber, Phase 1 bans + BP1/RP1 filled, and live Blue vs. Red Win Probability bar updating with factor chips.
- **Action:** Click **"Pick"** on the #1 Counterfactual Recommendation card (showing +Δ% win-rate impact and synergy/counter rationale). Watch the Blue win-probability bar and Composition Metrics (Engage, Peel, Early, Scaling) update live.
- **Caption / Voiceover:** "Every turn, SkyDraft's counterfactual engine simulates every legal, non-Fearless-locked champion and ranks the exact win-rate delta so coaches see *why* a pick or ban wins the draft."

### [1:05 – 1:40] Opponent Scout & Macro Context
- **Action:** Switch to **02 Opponent Scout** tab. Show Team Liquid's repeating pick/ban tendencies, Fearless Game 1 (71.4%) vs. Game 3+ (52.8%) drop, and the auto-generated **"How to Win"** counter-strategies.
- **Action:** Switch to **03 Macro Context** tab. Show 64% Top jungle pathing bias and 74% First Voidgrubs priority linked directly to draft recommendations.

### [1:40 – 2:15] GRID JSON Import, Export & JetBrains Tooling
- **Action:** Switch to **04 GRID & Export** tab. Click **"Load Sample GRID Series"** → **"Validate & Ingest GRID Payload"**. Show instant hydration of completed Games 1–2 and automatic Fearless lockouts.
- **Action:** Click **"Copy Markdown Brief"** / **"Download .md"** showing the match-day coaching brief preview.
- **Screen (5s):** Flash WebStorm/IDE workspace showing `.idea/runConfigurations/`, `.junie/guidelines.md`, `grid-api/grid-queries.http`, and `npm test` passing 7/7 unit tests.

### [2:15 – 2:30] Closing
- **Screen:** Back to SkyDraft Draft Room.
- **Caption / Voiceover:** "SkyDraft — built with JetBrains tooling, 100% open-source MIT, ready for Cloud9's next Fearless Bo5."
