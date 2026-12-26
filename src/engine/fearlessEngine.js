import { CHAMPIONS, CHAMPION_BY_ID, ROLES } from "../data/champions.js";
import { OPPONENT_PROFILES } from "../data/scouting.js";

/**
 * Standard 20-step Professional League of Legends Tournament Draft Order
 * Phase 1 Bans (6) -> Phase 1 Picks (6) -> Phase 2 Bans (4) -> Phase 2 Picks (4)
 */
export const DRAFT_SEQUENCE = [
  { step: 0, side: "BLUE", type: "BAN", label: "BB1", phase: "Ban Phase 1" },
  { step: 1, side: "RED", type: "BAN", label: "RB1", phase: "Ban Phase 1" },
  { step: 2, side: "BLUE", type: "BAN", label: "BB2", phase: "Ban Phase 1" },
  { step: 3, side: "RED", type: "BAN", label: "RB2", phase: "Ban Phase 1" },
  { step: 4, side: "BLUE", type: "BAN", label: "BB3", phase: "Ban Phase 1" },
  { step: 5, side: "RED", type: "BAN", label: "RB3", phase: "Ban Phase 1" },

  { step: 6, side: "BLUE", type: "PICK", label: "BP1", phase: "Pick Phase 1" },
  { step: 7, side: "RED", type: "PICK", label: "RP1", phase: "Pick Phase 1" },
  { step: 8, side: "RED", type: "PICK", label: "RP2", phase: "Pick Phase 1" },
  { step: 9, side: "BLUE", type: "PICK", label: "BP2", phase: "Pick Phase 1" },
  { step: 10, side: "BLUE", type: "PICK", label: "BP3", phase: "Pick Phase 1" },
  { step: 11, side: "RED", type: "PICK", label: "RP3", phase: "Pick Phase 1" },

  { step: 12, side: "RED", type: "BAN", label: "RB4", phase: "Ban Phase 2" },
  { step: 13, side: "BLUE", type: "BAN", label: "BB4", phase: "Ban Phase 2" },
  { step: 14, side: "RED", type: "BAN", label: "RB5", phase: "Ban Phase 2" },
  { step: 15, side: "BLUE", type: "BAN", label: "BB5", phase: "Ban Phase 2" },

  { step: 16, side: "RED", type: "PICK", label: "RP4", phase: "Pick Phase 2" },
  { step: 17, side: "BLUE", type: "PICK", label: "BP4", phase: "Pick Phase 2" },
  { step: 18, side: "BLUE", type: "PICK", label: "BP5", phase: "Pick Phase 2" },
  { step: 19, side: "RED", type: "PICK", label: "RP5", phase: "Pick Phase 2" },
];

export function createEmptyGame(gameNumber) {
  return {
    gameNumber,
    blueBans: [],
    redBans: [],
    bluePicks: [],
    redPicks: [],
    history: [], // { step, side, type, championId, blueWrAfter }
  };
}

export function createSeriesState(opponentId = "team_liquid", c9Side = "BLUE", customProfile = null) {
  return {
    opponentId,
    customProfile,
    c9Side, // "BLUE" or "RED"
    fearlessMode: true,
    activeGameIndex: 0, // 0..4 (Games 1..5)
    games: [1, 2, 3, 4, 5].map(createEmptyGame),
  };
}

export function getOpponentProfile(series) {
  if (series.customProfile) return series.customProfile;
  return OPPONENT_PROFILES[series.opponentId] || OPPONENT_PROFILES.team_liquid;
}

/**
 * Fearless Draft Rule:
 * Any champion PICKED by either team in a previous game (index < currentGameIndex)
 * is permanently locked out for BOTH teams in subsequent games of the series.
 * Note: Champions only BANNED in previous games remain available.
 */
export function getFearlessLockedChampions(series, gameIndex = series.activeGameIndex) {
  const locked = new Set();
  if (!series.fearlessMode) return locked;
  for (let i = 0; i < gameIndex; i++) {
    const g = series.games[i];
    if (!g) continue;
    for (const id of g.bluePicks) locked.add(id);
    for (const id of g.redPicks) locked.add(id);
  }
  return locked;
}

export function getCurrentGameStep(game) {
  return game.history.length;
}

export function getUnavailableInGame(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  const fearlessLocked = getFearlessLockedChampions(series, gameIndex);
  const usedThisGame = new Set([
    ...game.blueBans,
    ...game.redBans,
    ...game.bluePicks,
    ...game.redPicks,
  ]);
  return { fearlessLocked, usedThisGame };
}

export function applyDraftAction(series, championId, gameIndex = series.activeGameIndex) {
  if (!CHAMPION_BY_ID[championId]) {
    throw new Error(`Unknown championId: ${championId}`);
  }
  const game = series.games[gameIndex];
  const stepIdx = getCurrentGameStep(game);
  if (stepIdx >= DRAFT_SEQUENCE.length) {
    throw new Error("Draft is already complete for this game.");
  }

  const { fearlessLocked, usedThisGame } = getUnavailableInGame(series, gameIndex);
  if (fearlessLocked.has(championId)) {
    throw new Error(`${CHAMPION_BY_ID[championId].name} is Fearless-locked from an earlier game in this series.`);
  }
  if (usedThisGame.has(championId)) {
    throw new Error(`${CHAMPION_BY_ID[championId].name} is already picked or banned in Game ${game.gameNumber}.`);
  }

  const turn = DRAFT_SEQUENCE[stepIdx];
  const nextSeries = structuredClone(series);
  const nextGame = nextSeries.games[gameIndex];

  if (turn.type === "BAN") {
    if (turn.side === "BLUE") nextGame.blueBans.push(championId);
    else nextGame.redBans.push(championId);
  } else {
    if (turn.side === "BLUE") nextGame.bluePicks.push(championId);
    else nextGame.redPicks.push(championId);
  }

  const evalAfter = evaluateDraftState(nextSeries, gameIndex);
  nextGame.history.push({
    step: stepIdx,
    side: turn.side,
    type: turn.type,
    label: turn.label,
    championId,
    blueWrAfter: evalAfter.blueWinProb,
  });

  return nextSeries;
}

export function undoLastAction(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  if (!game.history.length) return series;
  const nextSeries = structuredClone(series);
  const nextGame = nextSeries.games[gameIndex];
  const last = nextGame.history.pop();
  if (last.type === "BAN") {
    if (last.side === "BLUE") nextGame.blueBans.pop();
    else nextGame.redBans.pop();
  } else {
    if (last.side === "BLUE") nextGame.bluePicks.pop();
    else nextGame.redPicks.pop();
  }
  return nextSeries;
}

/**
 * Compute composition metrics (Engage, Peel, Early Tempo, Scaling, AP/AD Mix, Role Coverage)
 */
export function computeCompMetrics(pickIds) {
  const champs = pickIds.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);
  if (!champs.length) {
    return { engage: 0, peel: 0, early: 0, scaling: 0, apCount: 0, adCount: 0, mixedCount: 0, rolesCovered: [] };
  }
  const avg = (key) => Math.round(champs.reduce((s, c) => s + c[key], 0) / champs.length);
  const apCount = champs.filter((c) => c.dmg === "AP").length;
  const adCount = champs.filter((c) => c.dmg === "AD").length;
  const mixedCount = champs.filter((c) => c.dmg === "MIXED").length;
  const rolesCovered = [...new Set(champs.map((c) => c.role))];
  return {
    engage: avg("engage"),
    peel: avg("peel"),
    early: avg("early"),
    scaling: avg("scaling"),
    apCount,
    adCount,
    mixedCount,
    rolesCovered,
  };
}

/**
 * Evaluate live Blue vs Red Win Probability using:
 * 1. Base meta win-rate of picked champions
 * 2. Internal team synergies (+1.4% per synergy link)
 * 3. Direct head-to-head counters (+1.8% per counter advantage)
 * 4. Composition balance (AP/AD damage diversity & engage presence)
 * 5. Opponent tendency comfort bonus & ban denial impact
 * 6. Fearless Draft Game 3-5 pool-depletion pressure against opponent cliff
 */
export function evaluateDraftState(series, gameIndex = series.activeGameIndex) {
  const game = series.games[gameIndex];
  const opp = getOpponentProfile(series);
  const oppSide = series.c9Side === "BLUE" ? "RED" : "BLUE";
  const fearlessLocked = getFearlessLockedChampions(series, gameIndex);

  const blueChamps = game.bluePicks.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);
  const redChamps = game.redPicks.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);

  // Subtle Blue-side competitive first-pick advantage baseline (+0.8%)
  let blueScore = 50.8;
  const factors = [];

  // 1. Base Meta Strength
  const blueBase = blueChamps.reduce((s, c) => s + (c.baseWr - 50.0), 0) * 0.85;
  const redBase = redChamps.reduce((s, c) => s + (c.baseWr - 50.0), 0) * 0.85;
  const baseDelta = blueBase - redBase;
  blueScore += baseDelta;
  if (Math.abs(baseDelta) >= 0.4) {
    factors.push({ label: "Meta Power", delta: round1(baseDelta) });
  }

  // 2. Internal Team Synergies
  const countSynergies = (team) => {
    let links = 0;
    for (let i = 0; i < team.length; i++) {
      for (let j = i + 1; j < team.length; j++) {
        if (team[i].synergies.includes(team[j].id) || team[j].synergies.includes(team[i].id)) {
          links++;
        }
      }
    }
    return links;
  };
  const synDelta = (countSynergies(blueChamps) - countSynergies(redChamps)) * 1.45;
  blueScore += synDelta;
  if (Math.abs(synDelta) >= 0.5) {
    factors.push({ label: "Comp Synergy", delta: round1(synDelta) });
  }

  // 3. Direct Matchup Counters
  let counterLinks = 0;
  for (const b of blueChamps) {
    for (const r of redChamps) {
      if (b.counters.includes(r.id)) counterLinks++;
      if (r.counters.includes(b.id)) counterLinks--;
    }
  }
  const counterDelta = counterLinks * 1.85;
  blueScore += counterDelta;
  if (Math.abs(counterDelta) >= 0.5) {
    factors.push({ label: "Counter Matchups", delta: round1(counterDelta) });
  }

  // 4. Damage Diversity & Engage Balance (kicks in at 3+ picks)
  const balanceScore = (metrics, count) => {
    if (count < 3) return 0;
    let pts = 0;
    if (metrics.apCount >= 1 && metrics.adCount >= 1) pts += 1.5;
    else if (count >= 4) pts -= 2.8; // Pure AP or pure AD penalty
    if (metrics.engage >= 65) pts += 1.1;
    else if (count >= 4 && metrics.engage < 52) pts -= 1.8;
    return pts;
  };
  const blueMetrics = computeCompMetrics(game.bluePicks);
  const redMetrics = computeCompMetrics(game.redPicks);
  const balDelta = balanceScore(blueMetrics, blueChamps.length) - balanceScore(redMetrics, redChamps.length);
  blueScore += balDelta;
  if (Math.abs(balDelta) >= 0.4) {
    factors.push({ label: "Comp Balance", delta: round1(balDelta) });
  }

  // 5. Opponent Tendency Comfort & Target Ban Impact
  let oppComfortDelta = 0; // positive = favors Blue
  const oppPicks = oppSide === "BLUE" ? game.bluePicks : game.redPicks;
  const c9Bans = series.c9Side === "BLUE" ? game.blueBans : game.redBans;
  const c9Picks = series.c9Side === "BLUE" ? game.bluePicks : game.redPicks;

  for (const t of opp.tendencies || []) {
    if (oppPicks.includes(t.championId)) {
      // Opponent secured comfort pick
      const shift = (t.winRate - 60) * 0.14;
      oppComfortDelta += oppSide === "BLUE" ? shift : -shift;
    } else if (c9Bans.includes(t.championId) || c9Picks.includes(t.championId)) {
      // C9 denied opponent's signature pick
      const denial = Math.abs(t.fearlessDropWr || -8) * 0.11;
      oppComfortDelta += series.c9Side === "BLUE" ? denial : -denial;
    }
  }
  blueScore += oppComfortDelta;
  if (Math.abs(oppComfortDelta) >= 0.4) {
    factors.push({ label: "Scouting Denial", delta: round1(oppComfortDelta) });
  }

  // 6. Fearless Draft Game 3-5 Depletion Pressure
  let fearlessDelta = 0;
  if (series.fearlessMode && gameIndex >= 2) {
    const lockedComfortCount = (opp.tendencies || []).filter((t) => fearlessLocked.has(t.championId)).length;
    const cliffFactor = ((opp.fearlessShift?.cliffSeverity || 65) / 100) * (1.2 + lockedComfortCount * 1.15);
    fearlessDelta = series.c9Side === "BLUE" ? cliffFactor : -cliffFactor;
    blueScore += fearlessDelta;
    factors.push({ label: `Fearless G${game.gameNumber} Pressure`, delta: round1(fearlessDelta) });
  }

  const blueWinProb = round1(Math.max(18, Math.min(82, blueScore)));
  const redWinProb = round1(100 - blueWinProb);
  const c9WinProb = series.c9Side === "BLUE" ? blueWinProb : redWinProb;
  const prevWr = game.history.length > 0 ? game.history[game.history.length - 1].blueWrAfter : 50.8;

  return {
    blueWinProb,
    redWinProb,
    c9WinProb,
    lastDelta: round1(blueWinProb - prevWr),
    blueMetrics,
    redMetrics,
    fearlessLockedCount: fearlessLocked.size,
    factors,
  };
}

/**
 * Counterfactual Recommendation Engine:
 * Evaluates every legal champion for the current draft turn (PICK or BAN)
 * and ranks top candidates by win-probability impact + tactical rationale.
 */
export function recommendNextActions(series, gameIndex = series.activeGameIndex, topN = 5) {
  const game = series.games[gameIndex];
  const stepIdx = getCurrentGameStep(game);
  if (stepIdx >= DRAFT_SEQUENCE.length) return [];

  const turn = DRAFT_SEQUENCE[stepIdx];
  const opp = getOpponentProfile(series);
  const { fearlessLocked, usedThisGame } = getUnavailableInGame(series, gameIndex);
  const baseline = evaluateDraftState(series, gameIndex);

  const sidePicks = turn.side === "BLUE" ? game.bluePicks : game.redPicks;
  const enemyPicks = turn.side === "BLUE" ? game.redPicks : game.bluePicks;
  const coveredRoles = new Set(sidePicks.map((id) => CHAMPION_BY_ID[id]?.role));

  const candidates = [];

  for (const champ of CHAMPIONS) {
    if (fearlessLocked.has(champ.id) || usedThisGame.has(champ.id)) continue;

    // For PICKS, avoid duplicating an already-filled primary role unless it's a flex champion
    if (turn.type === "PICK") {
      const hasOpenRole = champ.flex.some((r) => !coveredRoles.has(r));
      if (!hasOpenRole) continue;
    }

    const simulated = applyDraftAction(series, champ.id, gameIndex);
    const after = evaluateDraftState(simulated, gameIndex);
    const sideDelta =
      turn.side === "BLUE"
        ? round1(after.blueWinProb - baseline.blueWinProb)
        : round1(after.redWinProb - baseline.redWinProb);

    // Build concrete coaching rationale
    const reasons = [];
    const oppTendency = (opp.tendencies || []).find((t) => t.championId === champ.id);

    if (turn.type === "BAN") {
      if (oppTendency && turn.side === series.c9Side) {
        reasons.push(`Denies ${opp.tag} ${oppTendency.pickRate}% comfort (${oppTendency.winRate}% WR)`);
      } else {
        reasons.push(`Removes high-priority ${champ.role} threat (${champ.baseWr}% meta WR)`);
      }
      const countersUs = sidePicks.filter((id) => champ.counters.includes(id)).map((id) => CHAMPION_BY_ID[id].name);
      if (countersUs.length) reasons.push(`Protects ${countersUs.join(", ")} from counter`);
    } else {
      const synWith = sidePicks
        .filter((id) => champ.synergies.includes(id) || CHAMPION_BY_ID[id].synergies.includes(champ.id))
        .map((id) => CHAMPION_BY_ID[id].name);
      if (synWith.length) reasons.push(`Synergy with ${synWith.join(", ")}`);

      const countersEnemy = enemyPicks
        .filter((id) => champ.counters.includes(id))
        .map((id) => CHAMPION_BY_ID[id].name);
      if (countersEnemy.length) reasons.push(`Counters ${countersEnemy.join(", ")}`);

      if (oppTendency && turn.side === series.c9Side) {
        reasons.push(`Steals ${opp.tag} priority (${oppTendency.pickRate}% pick rate)`);
      }
      if (!reasons.length) {
        reasons.push(`Fills ${champ.role} (${champ.dmg}) with ${champ.tags.slice(0, 2).join(" / ")}`);
      }
    }

    candidates.push({
      championId: champ.id,
      name: champ.name,
      role: champ.role,
      dmg: champ.dmg,
      type: turn.type,
      side: turn.side,
      winRateDelta: sideDelta,
      projectedSideWr: turn.side === "BLUE" ? after.blueWinProb : after.redWinProb,
      rationale: reasons.join(" · "),
    });
  }

  candidates.sort((a, b) => b.winRateDelta - a.winRateDelta || b.projectedSideWr - a.projectedSideWr);
  return candidates.slice(0, topN);
}

/**
 * Data-Backed "How to Win" Counter-Strategy Generator
 * Directly answers the two core coaching questions:
 *  1) What pick/ban tendencies repeat most often for this opponent?
 *  2) How does the opponent's draft strategy shift in a Fearless Draft Game 3, 4, or 5?
 */
export function generateHowToWinBrief(series, gameIndex = series.activeGameIndex) {
  const opp = getOpponentProfile(series);
  const fearlessLocked = getFearlessLockedChampions(series, gameIndex);
  const topTendency = opp.tendencies[0];
  const secondTendency = opp.tendencies[1];

  const lockedTendencies = opp.tendencies.filter((t) => fearlessLocked.has(t.championId));
  const openTendencies = opp.tendencies.filter((t) => !fearlessLocked.has(t.championId));
  const priorityBan = openTendencies[0] || topTendency;
  const priorityChamp = CHAMPION_BY_ID[priorityBan.championId];

  const insights = [
    {
      badge: "PRIORITY BAN / DENIAL",
      severity: "high",
      title: `Deny ${priorityChamp.name} (${priorityBan.phase}) to break ${opp.tag}'s primary script`,
      detail: `${opp.tag} picks ${priorityChamp.name} in ${priorityBan.pickRate}% of games (${priorityBan.winRate}% WR). When denied or Fearless-locked, their series win-rate shifts by ${priorityBan.fearlessDropWr}%.`,
    },
    {
      badge: `FEARLESS GAME ${gameIndex + 1} SHIFT`,
      severity: gameIndex >= 2 ? "high" : "medium",
      title:
        gameIndex >= 2
          ? `Exploit ${opp.tag}'s Game ${gameIndex + 1} ${opp.fearlessShift.exploitableCliffRole} pool cliff (${lockedTendencies.length} comfort picks already locked)`
          : `Burn ${opp.tag}'s ${opp.fearlessShift.exploitableCliffRole} comfort pool in Games 1–2 to trigger their Game 3+ drop (${opp.winRateGame1}% → ${opp.winRateFearlessG3Plus}% WR)`,
      detail: opp.fearlessShift.game3PlusPattern,
    },
    {
      badge: "MACRO-TO-DRAFT EXPLOIT",
      severity: "medium",
      title:
        opp.macro.firstGrubsRate > opp.macro.firstDrakeRate
          ? `Punish ${opp.tag}'s ${opp.macro.firstGrubsRate}% Voidgrubs top-funnel with bot-priority + anti-dive`
          : `Contest ${opp.tag}'s ${opp.macro.firstDrakeRate}% First Drake bot-pathing with early 2v2 push`,
      detail: opp.macro.macroSummary,
    },
  ];

  if (secondTendency) {
    const c2 = CHAMPION_BY_ID[secondTendency.championId];
    insights.push({
      badge: "SECONDARY TENDENCY",
      severity: "low",
      title: `Prepare counter-response for ${c2.name} (${secondTendency.pickRate}% presence)`,
      detail: secondTendency.note,
    });
  }

  return insights;
}

/**
 * Parse and validate an official GRID Series State JSON export into SkyDraft state
 */
export function parseGridSeriesPayload(rawJson) {
  let data = rawJson;
  if (typeof rawJson === "string") {
    try {
      data = JSON.parse(rawJson);
    } catch {
      throw new Error("Invalid JSON syntax. Please paste a valid GRID Series State JSON payload.");
    }
  }
  if (!data || typeof data !== "object" || !data.opponent || !Array.isArray(data.opponent.tendencies)) {
    throw new Error("Missing required GRID fields: expected 'opponent' object with 'tendencies' array.");
  }

  // Validate champion IDs in tendencies
  const validTendencies = data.opponent.tendencies.filter((t) => CHAMPION_BY_ID[t.championId]);
  if (!validTendencies.length) {
    throw new Error("No recognized LoL champion IDs found in opponent.tendencies.");
  }

  const profile = {
    id: data.opponent.id || "grid_custom",
    name: data.opponent.name || "GRID Imported Opponent",
    tag: data.opponent.tag || "OPP",
    region: data.opponent.region || "GRID Esports Feed",
    sampleMatches: Number(data.opponent.sampleMatches) || 12,
    patchWindow: `Patch ${data.patch || "26.4"} (GRID Series ${data.seriesId || "Live"})`,
    winRateOverall: Number(data.opponent.winRateOverall) || 55.0,
    winRateGame1: Number(data.opponent.winRateGame1) || 60.0,
    winRateFearlessG3Plus: Number(data.opponent.winRateFearlessG3Plus) || 48.0,
    identity: data.opponent.identity || "GRID Live Telemetry Opponent",
    tendencies: validTendencies,
    fearlessShift: data.opponent.fearlessShift || {
      game1Pattern: `Opens with ${CHAMPION_BY_ID[validTendencies[0].championId].name} comfort setup.`,
      game3PlusPattern: "Win-rate contracts in Game 3+ once top-2 comfort picks are Fearless-locked.",
      exploitableCliffRole: CHAMPION_BY_ID[validTendencies[0].championId].role,
      cliffSeverity: 82,
    },
    macro: data.opponent.macro || {
      junglePathTopBias: 55,
      junglePathBotBias: 45,
      firstGrubsRate: 60,
      firstDrakeRate: 50,
      avgGoldDiff15: "+650",
      wardsPerMin: 3.3,
      earlyDiveRate: 55,
      macroSummary: "Imported from GRID Series State telemetry.",
    },
  };

  let series = createSeriesState(profile.id, "BLUE", profile);

  // Hydrate completed games from GRID payload so Fearless Draft lockouts populate automatically!
  const completed = Array.isArray(data.completedGames) ? data.completedGames.slice(0, 4) : [];
  completed.forEach((cg, idx) => {
    const g = series.games[idx];
    const clean = (arr) => (Array.isArray(arr) ? arr.filter((id) => CHAMPION_BY_ID[id]) : []);
    g.blueBans = clean(cg.blueBans).slice(0, 5);
    g.redBans = clean(cg.redBans).slice(0, 5);
    g.bluePicks = clean(cg.bluePicks).slice(0, 5);
    g.redPicks = clean(cg.redPicks).slice(0, 5);
    // Mark history length so step tracker reflects completed draft
    g.history = DRAFT_SEQUENCE.map((s) => ({
      step: s.step,
      side: s.side,
      type: s.type,
      label: s.label,
      championId: g.bluePicks[0] || "sejuani",
      blueWrAfter: 50,
    }));
  });

  // Jump directly to the next live Fearless game (e.g., Game 3 after 2 completed games)
  series.activeGameIndex = Math.min(completed.length, 4);

  return { series, profile, importedGamesCount: completed.length };
}

/**
 * Build a ready-to-use Game 3 Fearless Crunch demo scenario for judges (1 click!)
 */
export function loadGame3FearlessPreset(opponentId = "team_liquid") {
  const series = createSeriesState(opponentId, "BLUE");
  // Game 1 completed
  const g1 = series.games[0];
  g1.blueBans = ["rumble", "kalista", "aurora", "renata", "poppy"];
  g1.redBans = ["skarn", "vi", "yone", "braum", "nautilus"];
  g1.bluePicks = ["ksante", "sejuani", "azir", "varus", "rell"];
  g1.redPicks = ["renekton", "maokai", "orianna", "kaisa", "rakan"];
  g1.history = DRAFT_SEQUENCE.map((s) => ({ ...s, championId: "ksante", blueWrAfter: 54.2 }));

  // Game 2 completed
  const g2 = series.games[1];
  g2.blueBans = ["vi", "yone", "kalista", "lulu", "alistar"];
  g2.redBans = ["rumble", "skarn", "aurora", "jinx", "leona"];
  g2.bluePicks = ["gnar", "xinzhao", "taliyah", "ashe", "braum"];
  g2.redPicks = ["aatrox", "jarvaniv", "ahri", "ezreal", "renata"];
  g2.history = DRAFT_SEQUENCE.map((s) => ({ ...s, championId: "gnar", blueWrAfter: 48.6 }));

  // Active Game 3: 20 champions Fearless-locked! Pre-play Phase 1 Bans + BP1/RP1 so judges see live tension immediately
  series.activeGameIndex = 2;
  let live = series;
  const g3Opening = ["rumble", "skarn", "aurora", "vi", "kalista", "yone", "poppy", "viego"];
  for (const id of g3Opening) {
    live = applyDraftAction(live, id, 2);
  }
  return live;
}

/**
 * Export Match-Day Pre-Game Coaching Brief in Markdown
 */
export function exportCoachingBriefMarkdown(series, gameIndex = series.activeGameIndex) {
  const opp = getOpponentProfile(series);
  const evalState = evaluateDraftState(series, gameIndex);
  const insights = generateHowToWinBrief(series, gameIndex);
  const game = series.games[gameIndex];
  const locked = [...getFearlessLockedChampions(series, gameIndex)].map((id) => CHAMPION_BY_ID[id]?.name || id);
  const recs = recommendNextActions(series, gameIndex, 3);

  const lines = [
    `# SkyDraft Match-Day Coaching Brief — C9 vs ${opp.name} (${opp.tag})`,
    `- **Patch Window:** ${opp.patchWindow}`,
    `- **Active Game:** Game ${game.gameNumber} (Fearless Draft: ${series.fearlessMode ? "ON" : "OFF"})`,
    `- **Cloud9 Side:** ${series.c9Side} | **Live Win Probability:** Blue ${evalState.blueWinProb}% vs Red ${evalState.redWinProb}%`,
    `- **Fearless Locked Pool (${locked.length} champions):** ${locked.length ? locked.join(", ") : "None yet (Game 1)"}`,
    "",
    "## Data-Backed 'How to Win' Counter-Strategies",
    ...insights.map((ins, i) => `${i + 1}. **[${ins.badge}] ${ins.title}** — ${ins.detail}`),
    "",
    "## Current Draft State",
    `- **Blue Bans:** ${game.blueBans.map((id) => CHAMPION_BY_ID[id].name).join(", ") || "None"}`,
    `- **Red Bans:** ${game.redBans.map((id) => CHAMPION_BY_ID[id].name).join(", ") || "None"}`,
    `- **Blue Picks:** ${game.bluePicks.map((id) => CHAMPION_BY_ID[id].name).join(", ") || "None"}`,
    `- **Red Picks:** ${game.redPicks.map((id) => CHAMPION_BY_ID[id].name).join(", ") || "None"}`,
    "",
    "## Top Live Recommendations",
    ...(recs.length
      ? recs.map((r, i) => `${i + 1}. **${r.type} ${r.name}** (${r.role}) — ${r.winRateDelta >= 0 ? "+" : ""}${r.winRateDelta}% ΔWR | ${r.rationale}`)
      : ["- Draft complete for this game."]),
    "",
    "## Supporting Macro Context",
    `- **Jungle Pathing Bias:** Top ${opp.macro.junglePathTopBias}% / Bot ${opp.macro.junglePathBotBias}%`,
    `- **Objective Control:** First Voidgrubs ${opp.macro.firstGrubsRate}% | First Drake ${opp.macro.firstDrakeRate}%`,
    `- **Gold@15:** ${opp.macro.avgGoldDiff15} | **Vision:** ${opp.macro.wardsPerMin} wards/min`,
    `- **Coaching Note:** ${opp.macro.macroSummary}`,
  ];
  return lines.join("\n");
}

function round1(n) {
  return Math.round(n * 10) / 10;
}
