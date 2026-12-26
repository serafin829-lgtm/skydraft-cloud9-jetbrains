import { CHAMPIONS, CHAMPION_BY_ID } from "./data/champions.js";
import { OPPONENT_PROFILES, SAMPLE_GRID_SERIES } from "./data/scouting.js";
import {
  DRAFT_SEQUENCE,
  createSeriesState,
  createEmptyGame,
  getOpponentProfile,
  getFearlessLockedChampions,
  getCurrentGameStep,
  getUnavailableInGame,
  applyDraftAction,
  undoLastAction,
  evaluateDraftState,
  recommendNextActions,
  generateHowToWinBrief,
  parseGridSeriesPayload,
  loadGame3FearlessPreset,
  exportCoachingBriefMarkdown,
} from "./engine/fearlessEngine.js";

let state = {
  series: createSeriesState("team_liquid", "BLUE"),
  activeTab: "draft",
  roleFilter: "ALL",
  searchQuery: "",
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("is-visible"), 2400);
}

function setTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("is-active", sec.id === `view-${tabName}`);
  });
  render();
}

function renderGamePills() {
  const wrap = $("gamePills");
  wrap.innerHTML = "";
  state.series.games.forEach((g, idx) => {
    const btn = document.createElement("button");
    const isDone = g.history.length >= DRAFT_SEQUENCE.length;
    btn.className = `game-pill${idx === state.series.activeGameIndex ? " is-active" : ""}${isDone ? " is-done" : ""}`;
    btn.textContent = `Game ${g.gameNumber}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(idx === state.series.activeGameIndex));
    btn.addEventListener("click", () => {
      state.series.activeGameIndex = idx;
      render();
    });
    wrap.appendChild(btn);
  });
}

function renderSidePanel(side, game, currentTurn, metrics, teamName) {
  const isBlue = side === "BLUE";
  const prefix = isBlue ? "blue" : "red";
  $(isBlue ? "blueTeamKicker" : "redTeamKicker").textContent = `${side} SIDE · ${teamName}`;
  $(isBlue ? "blueDmgBadge" : "redDmgBadge").textContent = `${metrics.apCount} AP · ${metrics.adCount} AD`;

  // Bans (5 slots)
  const bans = isBlue ? game.blueBans : game.redBans;
  const bansEl = $(`${prefix}BansRow`);
  bansEl.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const slot = document.createElement("div");
    const champId = bans[i];
    const isActiveSlot = currentTurn && currentTurn.type === "BAN" && currentTurn.side === side && i === bans.length;
    slot.className = `ban-slot${champId ? " is-filled" : ""}${isActiveSlot ? " is-active" : ""}`;
    slot.textContent = champId ? CHAMPION_BY_ID[champId].name : `B${i + 1}`;
    bansEl.appendChild(slot);
  }

  // Picks (5 slots)
  const picks = isBlue ? game.bluePicks : game.redPicks;
  const picksEl = $(`${prefix}PicksList`);
  picksEl.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const slot = document.createElement("div");
    const champId = picks[i];
    const isActiveSlot = currentTurn && currentTurn.type === "PICK" && currentTurn.side === side && i === picks.length;
    slot.className = `pick-slot${isActiveSlot ? (isBlue ? " is-active-blue" : " is-active-red") : ""}`;
    const code = `${isBlue ? "B" : "R"}P${i + 1}`;
    if (champId) {
      const c = CHAMPION_BY_ID[champId];
      slot.innerHTML = `
        <div class="pick-left">
          <span class="pick-code">${code}</span>
          <span class="pick-name">${c.name}</span>
        </div>
        <span class="role-tag">${c.role} · ${c.dmg}</span>
      `;
    } else {
      slot.innerHTML = `
        <div class="pick-left">
          <span class="pick-code">${code}</span>
          <span class="muted">${isActiveSlot ? "Selecting now..." : "Open slot"}</span>
        </div>
      `;
    }
    picksEl.appendChild(slot);
  }

  // Comp Metrics
  const barsEl = $(`${prefix}CompBars`);
  const rows = [
    ["Engage", metrics.engage],
    ["Peel", metrics.peel],
    ["Early", metrics.early],
    ["Scaling", metrics.scaling],
  ];
  barsEl.innerHTML = rows
    .map(
      ([label, val]) => `
      <div class="metric-row">
        <span class="muted">${label}</span>
        <div class="metric-bar"><div class="metric-fill" style="width:${val}%"></div></div>
        <span class="mono">${val}</span>
      </div>`
    )
    .join("");
}

function renderDraftRoom() {
  const idx = state.series.activeGameIndex;
  const game = state.series.games[idx];
  const opp = getOpponentProfile(state.series);
  const stepIdx = getCurrentGameStep(game);
  const currentTurn = stepIdx < DRAFT_SEQUENCE.length ? DRAFT_SEQUENCE[stepIdx] : null;
  const evalState = evaluateDraftState(state.series, idx);
  const { fearlessLocked, usedThisGame } = getUnavailableInGame(state.series, idx);

  // Badges
  $("fearlessLockedBadge").textContent = `${fearlessLocked.size} Fearless Locked`;
  $("patchBadge").textContent = opp.patchWindow.split(" (")[0];
  $("c9SideLabel").textContent = state.series.c9Side;

  // Turn Telemetry
  const badge = $("turnBadge");
  badge.className = "turn-badge";
  if (!currentTurn) {
    badge.textContent = "DONE";
    badge.classList.add("is-done");
    $("turnTitle").textContent = `Game ${game.gameNumber} Draft Complete`;
    $("turnSub").textContent = "Switch to the next game pill above to carry Fearless lockouts forward.";
  } else {
    badge.textContent = currentTurn.label;
    if (currentTurn.side === "RED") badge.classList.add("is-red");
    const teamLabel = currentTurn.side === state.series.c9Side ? "Cloud9" : opp.tag;
    $("turnTitle").textContent = `${currentTurn.side} (${teamLabel}) — ${currentTurn.type}`;
    $("turnSub").textContent = `${currentTurn.phase} · Step ${stepIdx + 1} of 20`;
  }

  // Win Probability
  $("blueWrVal").textContent = `${evalState.blueWinProb.toFixed(1)}%`;
  $("redWrVal").textContent = `${evalState.redWinProb.toFixed(1)}%`;
  $("blueWrBar").style.width = `${evalState.blueWinProb}%`;

  const deltaPill = $("wrDeltaPill");
  const d = evalState.lastDelta;
  deltaPill.textContent = `${d > 0 ? "+" : ""}${d.toFixed(1)}% Blue Δ`;
  deltaPill.className = `delta-pill mono${d > 0 ? " is-pos" : d < 0 ? " is-neg" : ""}`;

  $("factorChips").innerHTML = evalState.factors.length
    ? evalState.factors
        .map((f) => `<span class="factor-chip">${f.label}: ${f.delta > 0 ? "+" : ""}${f.delta}%</span>`)
        .join("")
    : `<span class="factor-chip">Baseline Blue first-pick (+0.8%)</span>`;

  // Side Panels
  const blueTeam = state.series.c9Side === "BLUE" ? "CLOUD9" : opp.name.toUpperCase();
  const redTeam = state.series.c9Side === "RED" ? "CLOUD9" : opp.name.toUpperCase();
  renderSidePanel("BLUE", game, currentTurn, evalState.blueMetrics, blueTeam);
  renderSidePanel("RED", game, currentTurn, evalState.redMetrics, redTeam);

  // Recommendations
  const recList = $("recList");
  if (!currentTurn) {
    $("recHeading").textContent = "Series Ready — Proceed to Next Game";
    recList.innerHTML = `<div class="rec-item"><div class="rec-info"><div class="rec-champ">Draft Locked</div><div class="rec-reason">All 10 picked champions from Game ${game.gameNumber} are automatically locked for Game ${Math.min(5, game.gameNumber + 1)} under Fearless rules.</div></div></div>`;
  } else {
    const recs = recommendNextActions(state.series, idx, 4);
    $("recHeading").textContent = `Top ${currentTurn.type === "BAN" ? "Bans" : "Picks"} for ${currentTurn.label}`;
    recList.innerHTML = "";
    for (const r of recs) {
      const item = document.createElement("div");
      item.className = "rec-item";
      item.innerHTML = `
        <div class="rec-info">
          <div class="rec-top">
            <span class="rec-champ">${r.name}</span>
            <span class="role-tag">${r.role} · ${r.dmg}</span>
          </div>
          <div class="rec-reason">${r.rationale}</div>
        </div>
        <div class="rec-cta">
          <span class="delta-val${r.winRateDelta < 0 ? " is-neg" : ""}">${r.winRateDelta >= 0 ? "+" : ""}${r.winRateDelta.toFixed(1)}%</span>
          <button class="btn btn-subtle btn-xs" data-apply="${r.championId}">${r.type === "BAN" ? "Ban" : "Pick"}</button>
        </div>
      `;
      item.querySelector("[data-apply]").addEventListener("click", () => handleChampionSelect(r.championId));
      recList.appendChild(item);
    }
  }

  // Champion Pool Grid
  const grid = $("champGrid");
  grid.innerHTML = "";
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = CHAMPIONS.filter((c) => {
    if (state.roleFilter !== "ALL" && c.role !== state.roleFilter && !c.flex.includes(state.roleFilter)) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.role.toLowerCase().includes(q)) return false;
    return true;
  });

  for (const c of filtered) {
    const isFearless = fearlessLocked.has(c.id);
    const isUsed = usedThisGame.has(c.id);
    const btn = document.createElement("button");
    btn.className = `champ-btn${isFearless ? " is-fearless" : ""}`;
    btn.disabled = !currentTurn || isFearless || isUsed;
    btn.setAttribute("role", "listitem");
    btn.innerHTML = `
      <span class="champ-name">${c.name}</span>
      <span class="champ-meta">
        <span>${c.role} · ${c.dmg}</span>
        <span>${isFearless ? '<span class="fearless-tag">LOCKED</span>' : isUsed ? "USED" : c.baseWr + "%"}</span>
      </span>
    `;
    btn.addEventListener("click", () => handleChampionSelect(c.id));
    grid.appendChild(btn);
  }

  // Fearless Locked Strip
  const strip = $("fearlessStrip");
  if (!fearlessLocked.size) {
    strip.innerHTML = `<strong>Fearless Lockout Pool:</strong> <span class="muted">No champions locked yet in Game ${game.gameNumber}. Champions picked in Games 1–4 automatically lock here.</span>`;
  } else {
    const chips = [...fearlessLocked]
      .map((id) => `<span class="locked-chip">${CHAMPION_BY_ID[id]?.name || id}</span>`)
      .join("");
    strip.innerHTML = `<strong>Fearless Locked (${fearlessLocked.size}):</strong> ${chips}`;
  }
}

function renderScoutView() {
  const opp = getOpponentProfile(state.series);
  const idx = state.series.activeGameIndex;
  const fearlessLocked = getFearlessLockedChampions(state.series, idx);

  $("scoutTitle").textContent = `${opp.name} (${opp.tag}) — Scouting Brief`;
  $("scoutSampleMeta").textContent = `${opp.sampleMatches} games · ${opp.region}`;
  $("scoutGameBadge").textContent = `Game ${idx + 1} Context`;
  $("cliffRoleBadge").textContent = `Cliff Role: ${opp.fearlessShift.exploitableCliffRole} (${opp.fearlessShift.cliffSeverity}/100)`;

  $("scoutKpis").innerHTML = `
    <div class="kpi-box"><span class="kpi-label">Overall WR</span><span class="kpi-val">${opp.winRateOverall}%</span></div>
    <div class="kpi-box"><span class="kpi-label">Game 1 WR</span><span class="kpi-val side-blue">${opp.winRateGame1}%</span></div>
    <div class="kpi-box"><span class="kpi-label">Fearless G3+ WR</span><span class="kpi-val side-red">${opp.winRateFearlessG3Plus}%</span></div>
  `;

  $("tendenciesTbody").innerHTML = opp.tendencies
    .map((t) => {
      const c = CHAMPION_BY_ID[t.championId];
      const locked = fearlessLocked.has(t.championId);
      return `
      <tr>
        <td><strong>${c ? c.name : t.championId}</strong> <span class="muted mono">${c ? c.role : ""}</span></td>
        <td class="mono">${t.phase}</td>
        <td class="num">${t.pickRate}%</td>
        <td class="num">${t.winRate}%</td>
        <td class="num side-red">${t.fearlessDropWr}%</td>
        <td>${locked ? '<span class="pill pill-amber">FEARLESS LOCKED</span>' : '<span class="pill pill-green">OPEN</span>'}</td>
      </tr>`;
    })
    .join("");

  const insights = generateHowToWinBrief(state.series, idx);
  $("howToWinList").innerHTML = insights
    .map(
      (ins) => `
      <div class="insight-card${ins.severity === "high" ? " is-high" : ""}">
        <span class="kicker">${ins.badge}</span>
        <div class="insight-title">${ins.title}</div>
        <p class="insight-detail">${ins.detail}</p>
      </div>`
    )
    .join("");

  $("fearlessShiftGrid").innerHTML = `
    <div class="shift-box">
      <span class="kicker">GAME 1–2 STANDARD SCRIPT</span>
      <p class="insight-detail">${opp.fearlessShift.game1Pattern}</p>
    </div>
    <div class="shift-box">
      <span class="kicker">GAME 3–5 FEARLESS ADAPTATION</span>
      <p class="insight-detail">${opp.fearlessShift.game3PlusPattern}</p>
    </div>
  `;
}

function renderMacroView() {
  const opp = getOpponentProfile(state.series);
  const m = opp.macro;
  $("macroTitle").textContent = `${opp.name} — Macro Context`;
  $("macroIdentityBadge").textContent = opp.identity;

  const cards = [
    { k: "JUNGLE FIRST CLEAR", v: `${m.junglePathTopBias}% Top`, sub: `${m.junglePathBotBias}% Bot pathing split` },
    { k: "FIRST VOIDGRUBS", v: `${m.firstGrubsRate}%`, sub: "6:00 Top-river objective priority" },
    { k: "FIRST DRAGON", v: `${m.firstDrakeRate}%`, sub: "5:00 Bot-river contest rate" },
    { k: "AVG GOLD DIFF @ 15", v: m.avgGoldDiff15, sub: `Early dive rate: ${m.earlyDiveRate}%` },
    { k: "VISION TEMPO", v: `${m.wardsPerMin}`, sub: "Wards placed per minute" },
  ];

  $("macroMetricsGrid").innerHTML = cards
    .map(
      (c) => `
      <div class="macro-stat-card">
        <span class="kicker">${c.k}</span>
        <div class="macro-big">${c.v}</div>
        <div class="muted">${c.sub}</div>
      </div>`
    )
    .join("");

  $("macroCoachingNote").textContent = m.macroSummary;
}

function renderGridView() {
  const brief = exportCoachingBriefMarkdown(state.series, state.series.activeGameIndex);
  $("briefPreview").textContent = brief;
}

function handleChampionSelect(championId) {
  try {
    state.series = applyDraftAction(state.series, championId, state.series.activeGameIndex);
    render();
  } catch (err) {
    showToast(err.message);
  }
}

function render() {
  renderGamePills();
  renderDraftRoom();
  if (state.activeTab === "scout") renderScoutView();
  if (state.activeTab === "macro") renderMacroView();
  if (state.activeTab === "grid") renderGridView();
}

// Event Listeners
document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => setTab(btn.dataset.tab));
});

$("opponentSelect").addEventListener("change", (e) => {
  state.series = createSeriesState(e.target.value, state.series.c9Side);
  render();
  showToast(`Switched opponent to ${OPPONENT_PROFILES[e.target.value].name}`);
});

$("sideToggleBtn").addEventListener("click", () => {
  state.series.c9Side = state.series.c9Side === "BLUE" ? "RED" : "BLUE";
  render();
  showToast(`Cloud9 switched to ${state.series.c9Side} side`);
});

$("presetG3Btn").addEventListener("click", () => {
  const oppId = $("opponentSelect").value;
  state.series = loadGame3FearlessPreset(oppId);
  setTab("draft");
  showToast("Loaded Game 3 Fearless Crunch (20 champions locked from G1–G2)");
});

$("fearlessToggleBtn").addEventListener("click", (e) => {
  state.series.fearlessMode = !state.series.fearlessMode;
  e.target.textContent = `Fearless: ${state.series.fearlessMode ? "ON" : "OFF"}`;
  e.target.classList.toggle("is-on", state.series.fearlessMode);
  e.target.setAttribute("aria-pressed", String(state.series.fearlessMode));
  render();
});

$("undoBtn").addEventListener("click", () => {
  state.series = undoLastAction(state.series, state.series.activeGameIndex);
  render();
});

$("resetGameBtn").addEventListener("click", () => {
  const idx = state.series.activeGameIndex;
  state.series.games[idx] = createEmptyGame(idx + 1);
  render();
  showToast(`Game ${idx + 1} draft reset`);
});

$("roleFilters").addEventListener("click", (e) => {
  const btn = e.target.closest(".role-btn");
  if (!btn) return;
  state.roleFilter = btn.dataset.role;
  document.querySelectorAll(".role-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
  renderDraftRoom();
});

$("champSearch").addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderDraftRoom();
});

$("loadSampleGridBtn").addEventListener("click", () => {
  $("gridJsonInput").value = JSON.stringify(SAMPLE_GRID_SERIES, null, 2);
  $("gridImportStatus").textContent = "Sample GRID payload loaded — click Validate & Ingest.";
  $("gridImportStatus").className = "status-msg";
});

$("applyGridJsonBtn").addEventListener("click", () => {
  const status = $("gridImportStatus");
  try {
    const parsed = parseGridSeriesPayload($("gridJsonInput").value);
    state.series = parsed.series;
    status.textContent = `Ingested ${parsed.profile.name} (${parsed.importedGamesCount} completed games → jumped to Game ${parsed.series.activeGameIndex + 1}).`;
    status.className = "status-msg";
    render();
    showToast("GRID Series State ingested — Fearless lockouts synced!");
  } catch (err) {
    status.textContent = err.message;
    status.className = "status-msg is-err";
  }
});

$("copyBriefBtn").addEventListener("click", async () => {
  const brief = exportCoachingBriefMarkdown(state.series, state.series.activeGameIndex);
  try {
    await navigator.clipboard.writeText(brief);
    showToast("Coaching Brief copied to clipboard");
  } catch {
    showToast("Select and copy from the preview box");
  }
});

$("downloadBriefBtn").addEventListener("click", () => {
  const brief = exportCoachingBriefMarkdown(state.series, state.series.activeGameIndex);
  const opp = getOpponentProfile(state.series);
  const blob = new Blob([brief], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `SkyDraft_Brief_C9_vs_${opp.tag}_G${state.series.activeGameIndex + 1}.md`;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("Downloaded Match-Day Coaching Brief (.md)");
});

// Keyboard shortcuts (1-4 tabs, / search)
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
  if (e.key === "/") {
    e.preventDefault();
    setTab("draft");
    $("champSearch").focus();
  } else if (e.key === "1") setTab("draft");
  else if (e.key === "2") setTab("scout");
  else if (e.key === "3") setTab("macro");
  else if (e.key === "4") setTab("grid");
});

// Initial render
$("gridJsonInput").value = JSON.stringify(SAMPLE_GRID_SERIES, null, 2);
render();
