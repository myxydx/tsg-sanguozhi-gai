/*
 * diag_hanzhong_epic.js
 * 19.3 · 史诗汉中多种子复测与败因诊断（只读观测，严禁改动数值）
 * 运行 3 组种子（42, 101, 2026），每组 100 场，统计：
 *   - 胜率、平均回合、首个减员回合、首轮敌方连动/压制伤害、SP耗尽回合、残兵溃散次数
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadSim(seed) {
  const rng = makeRng(seed);
  const mathObj = Object.create(Math);
  mathObj.random = rng;
  const ctx = {
    console, Math: mathObj, Date, JSON, Object, Array, Number, String, Boolean, RegExp, Error,
    localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    navigator: { userAgent: 'node' },
    document: { body: { appendChild() {} }, createElement() { return { style: {}, appendChild() {}, addEventListener() {} }; }, getElementById() { return null; } },
    window: null,
  };
  ctx.window = ctx;
  ctx.TSG = {};
  const scripts = [
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js',
    'src/data/maps.js', 'src/data/story.js', 'src/engine/story_state.js',
    'src/engine/story_flow.js', 'src/engine/save.js', 'src/engine/buffs.js', 'src/engine/battle.js',
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  ctx.TSG.Audio = { playSFX() {}, playBGM() {}, setTempoScale() {}, updateIntensity() {} };
  return ctx.TSG;
}

function runOne(TSG) {
  const town = TSG.TOWNS.hanzhong;
  const lv = town.recLv || 22;
  const partyIds = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'];
  const party = partyIds.map(id => TSG.createGeneral(id, lv));
  const st = TSG.Save.normalize({
    factionId: 'shu',
    difficulty: 'epic',
    chapterIdx: 6,
    teamLv: lv,
    party,
    strategistId: 'zhugeliang',
    formation: 'heyi',
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', chengdu: 'shu' },
    gold: 2000,
    sp: 100,
    items: { chixindan: 5, zhifudan: 3 },
  });
  st.sp = TSG.getMaxSP(party[4], st);
  const foes = town.garrison.map(e => TSG.createGeneral(e.id, e.lv));
  let finished = null;
  const B = TSG.Battle;
  B.start(st, foes, { isSiege: true, townId: 'hanzhong', skipRivalDialogue: true, skipPrelude: true }, (res) => { finished = res; });
  B.openDialogueQueue = []; B.preludeQueue = []; B.phase = 'command'; B.msgQueue = [];

  let firstKoTurn = null;
  let spDryTurn = null;
  let routCount = 0;
  let maxTurns = 45;

  const origRout = B.checkResidualRout.bind(B);
  B.checkResidualRout = function (u, side) {
    const r = origRout(u, side);
    if (r) routCount++;
    return r;
  };

  let guard = 0;
  while (!finished && B.active && guard < 1200) {
    guard++;
    if (B.phase === 'message') {
      B.advanceMessage(false);
    } else if (B.phase === 'command') {
      // simple basic policy: cast heal if someone < 60% HP and SP >= 6, else all-out
      const needHeal = st.party.some(g => g.soldiers > 0 && g.soldiers / g.maxSoldiers < 0.6);
      const healSkill = TSG.SKILLS && TSG.SKILLS.wanfu;
      if (needHeal && healSkill && st.sp >= B.getSkillCost(healSkill)) {
        B.queueRound({ type: 'skill', skill: healSkill, targetIdx: 0 });
      } else {
        B.autoRound = true;
        B.queueRound({ type: 'allOut' });
      }
      if (firstKoTurn === null && st.party.some(g => g.soldiers <= 0)) firstKoTurn = B.turnNum;
      if (spDryTurn === null && st.sp < 5) spDryTurn = B.turnNum;
    } else if (B.phase === 'recruit') {
      B.pendingRecruits = [];
      B.finishBattle(true);
    } else {
      break;
    }
    if (B.turnNum > maxTurns) break;
  }
  if (firstKoTurn === null && st.party.some(g => g.soldiers <= 0)) firstKoTurn = B.turnNum;
  return {
    won: !!(finished && finished.won),
    turns: B.turnNum,
    firstKoTurn,
    spDryTurn,
    routCount,
    survivors: st.party.filter(g => g.soldiers > 0).length,
  };
}

const seeds = [42, 101, 2026];
const runs = 100;
const report = { townId: 'hanzhong', difficulty: 'epic', policy: 'basic', runsPerSeed: runs, seeds: {} };

for (const seed of seeds) {
  let wins = 0, turnSum = 0, koTurns = [], spTurns = [], routs = 0, survSum = 0;
  const TSG = loadSim(seed);
  for (let i = 0; i < runs; i++) {
    const r = runOne(TSG);
    if (r.won) wins++;
    turnSum += r.turns;
    survSum += r.survivors;
    routs += r.routCount;
    if (r.firstKoTurn !== null) koTurns.push(r.firstKoTurn);
    if (r.spDryTurn !== null) spTurns.push(r.spDryTurn);
  }
  const avg = arr => arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null;
  report.seeds[seed] = {
    winRatePct: Number((wins * 100 / runs).toFixed(2)),
    avgTurns: Number((turnSum / runs).toFixed(2)),
    avgSurvivors: Number((survSum / runs).toFixed(2)),
    firstAllyKoTurnAvg: avg(koTurns),
    koBattlePct: Number((koTurns.length * 100 / runs).toFixed(1)),
    spDryTurnAvg: avg(spTurns),
    spDryBattlePct: Number((spTurns.length * 100 / runs).toFixed(1)),
    residualRoutsTotal: routs,
  };
}

const outPath = path.join(ROOT, 'docs/TASK19_HANZHONG_EPIC_DIAG.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(report, null, 2));
