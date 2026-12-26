import test from "node:test";
import assert from "node:assert/strict";
import {
  DRAFT_SEQUENCE,
  createSeriesState,
  getFearlessLockedChampions,
  applyDraftAction,
  undoLastAction,
  evaluateDraftState,
  recommendNextActions,
  generateHowToWinBrief,
  parseGridSeriesPayload,
  loadGame3FearlessPreset,
  exportCoachingBriefMarkdown,
} from "../src/engine/fearlessEngine.js";
import { SAMPLE_GRID_SERIES } from "../src/data/scouting.js";

test("1. Competitive tournament draft has exact 20-step pick/ban sequence", () => {
  assert.equal(DRAFT_SEQUENCE.length, 20);
  const bans = DRAFT_SEQUENCE.filter((s) => s.type === "BAN");
  const picks = DRAFT_SEQUENCE.filter((s) => s.type === "PICK");
  assert.equal(bans.length, 10);
  assert.equal(picks.length, 10);
  assert.equal(DRAFT_SEQUENCE[0].label, "BB1");
  assert.equal(DRAFT_SEQUENCE[6].label, "BP1");
  assert.equal(DRAFT_SEQUENCE[19].label, "RP5");
});

test("2. Fearless Draft locks prior-game picks across games while keeping prior bans legal", () => {
  let series = createSeriesState("team_liquid", "BLUE");
  // Complete 6 bans + 2 picks in Game 1
  const g1Moves = ["rumble", "skarn", "aurora", "vi", "kalista", "yone", "sejuani", "maokai"];
  for (const id of g1Moves) {
    series = applyDraftAction(series, id, 0);
  }
  const lockedG2 = getFearlessLockedChampions(series, 1);
  assert.equal(lockedG2.has("sejuani"), true, "Game 1 Blue pick Sejuani must be Fearless-locked in Game 2");
  assert.equal(lockedG2.has("maokai"), true, "Game 1 Red pick Maokai must be Fearless-locked in Game 2");
  assert.equal(lockedG2.has("rumble"), false, "Game 1 Ban Rumble must remain available in Game 2");

  // Attempting to pick/ban Sejuani in Game 2 must throw
  assert.throws(() => applyDraftAction(series, "sejuani", 1), /Fearless-locked/);

  // Rumble (banned in G1, never picked) is legal in Game 2
  const g2AfterRumble = applyDraftAction(series, "rumble", 1);
  assert.deepEqual(g2AfterRumble.games[1].blueBans, ["rumble"]);
});

test("3. Undo restores exact previous draft state", () => {
  let series = createSeriesState("flyquest", "BLUE");
  series = applyDraftAction(series, "aurora", 0);
  assert.equal(series.games[0].blueBans.length, 1);
  series = undoLastAction(series, 0);
  assert.equal(series.games[0].blueBans.length, 0);
  assert.equal(series.games[0].history.length, 0);
});

test("4. Counterfactual recommendation engine returns ranked legal candidates with win-rate delta", () => {
  const series = loadGame3FearlessPreset("team_liquid");
  const locked = getFearlessLockedChampions(series, 2);
  assert.equal(locked.size, 20, "Game 3 preset should have 20 champions Fearless-locked from Games 1 & 2");

  const recs = recommendNextActions(series, 2, 5);
  assert.equal(recs.length, 5);
  for (const r of recs) {
    assert.equal(locked.has(r.championId), false, "Recommendations must never suggest Fearless-locked champions");
    assert.equal(typeof r.winRateDelta, "number");
    assert.ok(r.rationale.length > 5);
  }
  // Sorted descending by winRateDelta
  for (let i = 1; i < recs.length; i++) {
    assert.ok(recs[i - 1].winRateDelta >= recs[i].winRateDelta);
  }
});

test("5. Live win-rate evaluation & 'How to Win' brief reflect Fearless Game 3 pressure", () => {
  const g3 = loadGame3FearlessPreset("team_liquid");
  const evalG3 = evaluateDraftState(g3, 2);
  assert.ok(evalG3.blueWinProb >= 18 && evalG3.blueWinProb <= 82);
  assert.equal(Math.round((evalG3.blueWinProb + evalG3.redWinProb) * 10) / 10, 100);
  assert.ok(evalG3.factors.some((f) => f.label.includes("Fearless G3")));

  const brief = generateHowToWinBrief(g3, 2);
  assert.ok(brief.length >= 3);
  assert.ok(brief.some((b) => b.badge.includes("FEARLESS GAME 3")));
});

test("6. GRID Series State JSON importer hydrates opponent profile & Fearless lockouts, and rejects invalid JSON", () => {
  const parsed = parseGridSeriesPayload(JSON.stringify(SAMPLE_GRID_SERIES));
  assert.equal(parsed.importedGamesCount, 2);
  assert.equal(parsed.series.activeGameIndex, 2, "Should auto-advance to Game 3 after 2 completed GRID games");
  const locked = getFearlessLockedChampions(parsed.series, 2);
  assert.equal(locked.size, 20);

  assert.throws(() => parseGridSeriesPayload("{bad json"), /Invalid JSON/);
  assert.throws(() => parseGridSeriesPayload({}), /Missing required GRID fields/);
});

test("7. Markdown coaching brief export contains all key tactical sections", () => {
  const g3 = loadGame3FearlessPreset("t1");
  const md = exportCoachingBriefMarkdown(g3, 2);
  assert.ok(md.includes("# SkyDraft Match-Day Coaching Brief"));
  assert.ok(md.includes("Data-Backed 'How to Win' Counter-Strategies"));
  assert.ok(md.includes("Fearless Locked Pool (20 champions)"));
  assert.ok(md.includes("Supporting Macro Context"));
});
