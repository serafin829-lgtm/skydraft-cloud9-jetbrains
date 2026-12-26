# Best AI-Powered Workflow Story — Building SkyDraft with JetBrains & AI Agents

**Bonus Prize Submission for Cloud9 × JetBrains: Sky's The Limit Hackathon 2026**

## The Challenge
Competitive LoL coaching tools often fail in hackathons because teams spend 80% of their time wrestling with build pipelines and UI boilerplate, leaving only 20% for the actual esports logic (Fearless Draft rules, counterfactual win-rate modeling, and GRID data schemas).

## How JetBrains Tooling + AI Workflow Accelerated Delivery
1. **Invariant-First Specification (`.junie/guidelines.md`):** Before generating UI code, we codified strict domain invariants for JetBrains Junie — including the exact 20-step competitive draft order, Fearless cross-game lockout semantics (picks lock, bans stay legal), and zero-DOM purity for `src/engine/fearlessEngine.js`.
2. **Test-Driven Engine Verification (`.idea/runConfigurations/SkyDraft_Tests.xml`):** Using WebStorm's native Node test runner integration, we verified all 7 deterministic unit tests (draft order, Fearless lockouts, undo, counterfactual ranking, Fearless G3 pressure, GRID JSON ingestion, and Markdown brief export) in 67ms before touching a single CSS rule.
3. **Executable GRID API Prototyping (`grid-api/grid-queries.http`):** Instead of switching to external REST clients, JetBrains HTTP Client let us draft and iterate on GRID Central Data & Series State GraphQL queries directly inside the IDE alongside our JSON parser.
4. **Automated Visual & Responsive QA:** After wiring the tactical dark UI, we verified the live app across 1280px desktop, 390px iPhone, and 320px compact mobile viewports with zero console errors and zero horizontal overflow.

## Impact
This structured JetBrains + AI workflow turned a multi-week coaching platform spec into a clean, tested, zero-dependency, judge-ready product with 100% reproducible results.
