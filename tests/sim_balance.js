'use strict';

/**
 * 《吞食天地：三国志改》零依赖无头战斗平衡回归脚本
 * SPEC_02: docs/specs/sim_balance.md (P1-3)
 *
 * 仅依赖 Node.js 内置模块：fs, path, vm。
 * 严格兼容既有 window.TSG IIFE 架构与 file:// 运行环境，不改动游戏源码。
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const MAX_TURNS = 40;
const MAX_STEPS = 5000;
const CSV_HEADER = [
  'chapterIdx',
  'townId',
  'townName',
  'isBoss',
  'difficulty',
  'policy',
  'runs',
  'winRatePct',
  'avgTurns',
  'maxTurns',
  'avgSurvivingAllies',
  'avgRemainingHpPct',
  'avgSpUsed',
  'bossPhaseShiftRatePct',
  'timeoutCount',
  'status',
].join(',');

// ---------------------------------------------------------------------------
// 1. CLI 参数解析
// ---------------------------------------------------------------------------
function parseBool(val, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  const s = String(val).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
  if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
  return fallback;
}

function parseIntStrict(val, fallback, flagName) {
  if (val === undefined || val === null || val === '') return fallback;
  const n = Number(val);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new Error(`Invalid integer value for --${flagName}: ${val}`);
  }
  return n;
}

function parseArgs(argv) {
  const raw = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const eqIdx = token.indexOf('=');
    if (eqIdx >= 0) {
      const k = token.slice(2, eqIdx).trim();
      const v = token.slice(eqIdx + 1).trim();
      raw[k] = v;
    } else {
      const k = token.slice(2).trim();
      raw[k] = 'true';
    }
  }

  const runs = parseIntStrict(raw.runs, 50, 'runs');
  if (runs < 1) throw new Error('--runs must be >= 1');

  const seed = parseIntStrict(raw.seed, 42, 'seed');
  const lvOffset = parseIntStrict(raw['lv-offset'], 0, 'lv-offset');
  const policy = (raw.policy || 'basic').toLowerCase();
  if (policy !== 'basic' && policy !== 'smart') {
    throw new Error(`Invalid --policy: ${policy} (expected 'basic' or 'smart')`);
  }

  const diffRaw = (raw.diff || 'all').toLowerCase();
  const diffs = diffRaw === 'all'
    ? ['normal', 'strategist', 'epic']
    : diffRaw.split(',').map((s) => s.trim()).filter(Boolean);
  for (const d of diffs) {
    if (!['normal', 'strategist', 'epic'].includes(d)) {
      throw new Error(`Invalid difficulty in --diff: ${d}`);
    }
  }

  const chapterRaw = (raw.chapter || 'all').toLowerCase();
  const chapters = chapterRaw === 'all'
    ? null
    : chapterRaw.split(',').map((s) => parseIntStrict(s.trim(), -1, 'chapter'));

  const withDungeonBuffs = parseBool(raw['with-dungeon-buffs'], false);
  const strict = parseBool(raw.strict, false);
  const out = raw.out || 'tests/reports/balance_latest.csv';

  return {
    trace: raw.trace,
    avoidDoubleBreak: parseBool(raw['avoid-double-break'],false),
    traceAll:parseBool(raw['trace-all'],false),
    paired: parseBool(raw.paired,false),
    runs,
    seed,
    diffs,
    chapters,
    policy,
    lvOffset,
    withDungeonBuffs,
    out: path.isAbsolute(out) ? out : path.resolve(ROOT_DIR, out),
    strict,
  };
}

// ---------------------------------------------------------------------------
// 2. Mulberry32 确定性伪随机数与种子派生
// ---------------------------------------------------------------------------
function hashStringFNV1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function deriveBattleSeed(baseSeed, chapterIdx, townId, difficulty, policy, runIdx, tag) {
  const key = `${baseSeed}|ch:${chapterIdx}|town:${townId}|diff:${difficulty}|pol:${policy}|run:${runIdx}|tag:${tag || ''}`;
  let h = hashStringFNV1a(key);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function createMulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// 3. Node.js vm 最小浏览器沙箱与 IIFE 脚本加载
// ---------------------------------------------------------------------------
function createNoopCtx2D() {
  const noop = function () {};
  return {
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop,
    setTransform: noop, clearRect: noop, fillRect: noop, strokeRect: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop,
    quadraticCurveTo: noop, fill: noop, stroke: noop, fillText: noop,
    strokeText: noop, drawImage: noop, clip: noop, rect: noop,
    measureText: function () { return { width: 0 }; },
    createLinearGradient: function () { return { addColorStop: noop }; },
    createRadialGradient: function () { return { addColorStop: noop }; },
  };
}

function createMockElement(tag) {
  const noop = function () {};
  return {
    tagName: String(tag || 'DIV').toUpperCase(),
    width: 960,
    height: 640,
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: function () { return false; } },
    textContent: '',
    value: '',
    addEventListener: noop,
    removeEventListener: noop,
    appendChild: noop,
    removeChild: noop,
    click: noop,
    getBoundingClientRect: function () { return { left: 0, top: 0, width: 960, height: 640 }; },
    getContext: createNoopCtx2D,
  };
}

function createSandbox(initialSeed) {
  const store = new Map();
  let activeRng = createMulberry32(initialSeed);

  const localStorageMock = {
    getItem: function (k) { return store.has(String(k)) ? store.get(String(k)) : null; },
    setItem: function (k, v) { store.set(String(k), String(v)); },
    removeItem: function (k) { store.delete(String(k)); },
    clear: function () { store.clear(); },
  };

  const sandbox = {
    console,
    localStorage: localStorageMock,
    document: {
      body: createMockElement('body'),
      getElementById: function () { return createMockElement('div'); },
      querySelector: function () { return createMockElement('div'); },
      createElement: createMockElement,
      addEventListener: function () {},
      removeEventListener: function () {},
      fullscreenElement: null,
    },
    Image: function MockImage() {
      this.src = '';
      this.onload = null;
      this.onerror = null;
      this.complete = false;
    },
    requestAnimationFrame: function () { return 0; },
    cancelAnimationFrame: function () {},
    setTimeout: function (fn) {
      if (typeof fn === 'function') fn();
      return 0;
    },
    clearTimeout: function () {},
    performance: { now: function () { return 0; } },
    __activeRng: function () { return activeRng(); },
    TSG: {},
  };

  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  vm.createContext(sandbox);
  // 必须在 vm 上下文内部覆盖 Math.random（vm 有独立内置 Math 对象）
  vm.runInContext('Math.random = function () { return __activeRng(); };', sandbox);

  function loadScript(relPath) {
    const absPath = path.resolve(ROOT_DIR, relPath);
    const code = fs.readFileSync(absPath, 'utf8');
    vm.runInContext(code, sandbox, { filename: relPath });
  }

  // 严格按 SPEC_02 / index.html 顺序加载
  loadScript('src/config.js');

  // 数据层（跳过纯视觉 portraits.js）
  [
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
  ].forEach(loadScript);

  // 引擎桩注入：在加载 battle.js 前屏蔽音效、立绘、精灵与画布渲染
  const noop = function () {};
  sandbox.TSG.Audio = {
    unlock: noop,
    playBGM: noop,
    stopBGM: noop,
    playSFX: noop,
    setIntensity: noop,
    setTempoScale: noop,
    toggleMute: function () { return true; },
    toggleBGM: function () { return true; },
    toggleSFX: function () { return true; },
    setBGMVolume: noop,
    getBGMVolume: function () { return 0; },
    cycleBGMVolume: function () { return 0; },
    sfxMuted: true,
  };
  sandbox.TSG.Assets = {
    preloadAll: noop,
    getPortrait: function () { return null; },
    getPixelizedPortrait: function () { return null; },
    hasHDPortrait: function () { return false; },
    drawHDPortrait: function () { return false; },
  };
  sandbox.TSG.Sprites = {};
  sandbox.TSG.Renderer = {
    drawCutInBanner: noop,
    drawTransition: noop,
    drawDungeonTile: noop,
    drawDungeonAtmosphere: noop,
  };
  sandbox.TSG.Game = {
    toast: noop,
    state: null,
  };

  // 核心引擎
  loadScript('src/engine/save.js');

  const buffsPath = path.resolve(ROOT_DIR, 'src/engine/buffs.js');
  const hasBuffsEngine = fs.existsSync(buffsPath);
  if (hasBuffsEngine) {
    loadScript('src/engine/buffs.js');
  }

  loadScript('src/engine/battle.js');

  const TSG = sandbox.TSG;
  if (TSG.SETTINGS) {
    TSG.SETTINGS.commandMode = 'manual';
  }

  // 在 execSkillAction 外层轻量计数每次施法的 SP 净消耗（不改动原函数逻辑）
  let currentBattleStats = null;
  const origExecSkillAction = TSG.Battle.execSkillAction;
  TSG.Battle.execSkillAction = function () {
    const beforeSp = this.state ? this.state.sp : 0;
    const ret = origExecSkillAction.apply(this, arguments);
    if (currentBattleStats && this.state) {
      const delta = beforeSp - this.state.sp;
      if (delta > 0) currentBattleStats.spUsed += delta;
    }
    return ret;
  };

  return {
    TSG,
    loadScript, hasBuffsEngine,
    setSeed: function (s) { activeRng = createMulberry32(s); },
    setBattleStats: function (stats) { currentBattleStats = stats; },
    clearStorage: function () { store.clear(); },
  };
}

// ---------------------------------------------------------------------------
// 4. 动态提取全 10 章攻城战靶点（严禁硬编码敌军数值）
// ---------------------------------------------------------------------------
function extractTargets(TSG, chapterFilter) {
  const targets = [];
  const bossQuoteIds = TSG.BOSS_QUOTES || {};

  TSG.CHAPTERS.forEach((ch, chapterIdx) => {
    if (chapterFilter && !chapterFilter.includes(chapterIdx)) return;
    (ch.targets || []).forEach((townId, targetIdx) => {
      const town = TSG.TOWNS && TSG.TOWNS[townId];
      if (!town || !Array.isArray(town.garrison) || town.garrison.length === 0) return;

      const hasBossQuoteEnemy = town.garrison.some((e) => e && bossQuoteIds[e.id]);
      const hasBossQuoteHidden = !!(town.hiddenGeneral && bossQuoteIds[town.hiddenGeneral]);
      const leadTpl = TSG.GENERALS && TSG.GENERALS[town.garrison[0].id];
      const leadUnrecruitable = !!(leadTpl && leadTpl.recruitable === false);
      const isBoss = hasBossQuoteEnemy || hasBossQuoteHidden || leadUnrecruitable;

      targets.push({
        chapterIdx,
        targetIdx,
        isFirstTargetOfChapter: targetIdx === 0,
        townId,
        townName: town.name,
        town,
        isBoss,
      });
    });
  });

  return targets;
}

// ---------------------------------------------------------------------------
// 5. 基准我方队伍生成器 buildBenchmarkState
// ---------------------------------------------------------------------------
function getBenchmarkTierSpec(chapterIdx, town, isFirstTarget) {
  if (chapterIdx <= 1) {
    return {
      maxShopTier: 1,
      equipPlus: (chapterIdx === 0 && isFirstTarget) ? 0 : 1,
      maxRank: 1,
      skillBudget: chapterIdx === 0 ? 1 : 2,
      temperLv: chapterIdx === 0 ? 0 : 1,
    };
  }
  if (chapterIdx <= 4) {
    return {
      maxShopTier: Math.min(2, Math.max(1, town.tier || 2)),
      equipPlus: chapterIdx === 2 ? 2 : 3,
      maxRank: 2,
      skillBudget: chapterIdx <= 3 ? 3 : 4,
      temperLv: chapterIdx <= 3 ? 1 : 2,
    };
  }
  if (chapterIdx <= 7) {
    return {
      maxShopTier: Math.min(3, Math.max(2, town.tier || 2)),
      equipPlus: chapterIdx === 5 ? 4 : (chapterIdx === 6 ? 5 : 6),
      maxRank: 3,
      skillBudget: chapterIdx === 5 ? 5 : (chapterIdx === 6 ? 6 : 7),
      temperLv: chapterIdx <= 6 ? 2 : 3,
    };
  }
  return {
    maxShopTier: 3,
    equipPlus: chapterIdx === 8 ? 7 : 8,
    maxRank: 4,
    skillBudget: chapterIdx === 8 ? 8 : 9,
    temperLv: chapterIdx === 8 ? 3 : 4,
  };
}

function getBenchmarkPartyIds(TSG, chapterIdx, isFirstTarget) {
  let ids;
  if (chapterIdx === 0 && isFirstTarget) {
    // 燕山关前尚无简雍加入，保持 4 人基准编成（前锋2/中军1/后军1）
    ids = ['guanyu', 'zhangfei', 'zhaoyun', 'liubei'];
  } else if (chapterIdx <= 2) {
    ids = ['guanyu', 'zhangfei', 'zhaoyun', 'liubei', 'jianyon'];
  } else if (chapterIdx === 3) {
    ids = ['guanyu', 'zhangfei', 'zhaoyun', 'machao', 'liubei'];
  } else if (chapterIdx <= 5) {
    ids = ['guanyu', 'zhangfei', 'zhaoyun', 'liubei', 'zhugeliang'];
  } else if (chapterIdx === 6) {
    ids = ['guanyu', 'zhaoyun', 'liubei', 'huangzhong', 'zhugeliang'];
  } else {
    ids = ['guanyu', 'zhaoyun', 'liubei', 'jiangwei', 'zhugeliang'];
  }
  return ids.filter((id) => TSG.GENERALS && TSG.GENERALS[id]);
}

function getShopEquipPool(TSG, maxShopTier) {
  const seen = new Set();
  const items = [];
  for (let t = 1; t <= maxShopTier; t++) {
    const list = (TSG.SHOPS && TSG.SHOPS[t]) || [];
    for (const id of list) {
      if (seen.has(id)) continue;
      seen.add(id);
      const item = TSG.ITEMS && TSG.ITEMS[id];
      if (item && TSG.isEquipItem && TSG.isEquipItem(item)) {
        items.push(item);
      }
    }
  }
  return items;
}

function pickBestEquipForSlot(items, slot, preferredWeaponType) {
  let candidates = items.filter((it) => it.type === slot);
  if (slot === 'weapon' && preferredWeaponType) {
    const typed = candidates.filter((it) => it.weaponType === preferredWeaponType);
    if (typed.length > 0) candidates = typed;
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => (b.price || 0) - (a.price || 0));
  return candidates[0].id;
}

function getBenchmarkItems(chapterIdx) {
  if (chapterIdx <= 1) {
    return { chixindan: 5, zhaohundan: 1, zhifudan: 2 };
  }
  if (chapterIdx <= 4) {
    return { chixindan: 6, zhaohundan: 2, zhifudan: 3, pojiashi: 2, yanmudan: 1 };
  }
  if (chapterIdx <= 7) {
    return { chixindan: 8, zhaohundan: 3, zhifudan: 4, pojiashi: 3, yanmudan: 2, zhifengfu: 2, tishenmuren: 1 };
  }
  return { chixindan: 10, zhaohundan: 4, zhifudan: 5, pojiashi: 4, yanmudan: 3, zhifengfu: 2, tishenmuren: 2 };
}

function buildBenchmarkState(TSG, targetInfo, difficulty, opts) {
  const { chapterIdx, town, isFirstTargetOfChapter } = targetInfo;
  const spec = getBenchmarkTierSpec(chapterIdx, town, isFirstTargetOfChapter);
  const recLv = town.recLv || (TSG.CHAPTERS[chapterIdx] && TSG.CHAPTERS[chapterIdx].recLv) || 1;
  const maxLv = (TSG.CONFIG && TSG.CONFIG.MAX_LEVEL) || 50;
  const lv = Math.max(1, Math.min(maxLv, recLv + (opts.lvOffset || 0)));

  const equipPool = getShopEquipPool(TSG, spec.maxShopTier);
  const equipSlots = TSG.EQUIP_SLOTS || ['weapon', 'helmet', 'armor', 'shield', 'mount', 'book'];
  const partyIds = getBenchmarkPartyIds(TSG, chapterIdx, isFirstTargetOfChapter);

  const party = partyIds.map((id) => {
    const g = TSG.createGeneral(id, lv);
    // 官职阶位按等级与章节区间限制
    let rank = 0;
    const ranks = TSG.RANKS || [];
    for (let r = 0; r <= spec.maxRank && r < ranks.length; r++) {
      if (g.lv >= ranks[r].reqLv) rank = r;
    }
    g.rank = rank;

    // 装备 6 槽按章节商店最高档位动态选配（武器槽匹配兵系）
    const prefWeaponType = TSG.getUnitWeaponType ? TSG.getUnitWeaponType(id) : null;
    for (const slot of equipSlots) {
      const bestId = pickBestEquipForSlot(equipPool, slot, prefWeaponType);
      if (bestId) {
        g.equip[slot] = bestId;
        g.equipPlus[slot] = spec.equipPlus;
      } else {
        g.equip[slot] = null;
        g.equipPlus[slot] = 0;
      }
    }
    if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(g);

    // 实战磨炼等级
    const tLv = spec.temperLv;
    g.temper = { blade: tLv, guard: tLv, swift: tLv, mind: tLv };
    g.temperExp = { blade: 0, guard: 0, swift: 0, mind: 0 };
    return g;
  });

  // 军师任命：选队内智力最高者
  let strategist = party[0];
  for (const g of party) {
    if (TSG.getGeneralInt(g) > TSG.getGeneralInt(strategist)) strategist = g;
  }

  // 前置章节占领状态
  const townOwners = {};
  Object.keys(TSG.TOWNS).forEach((tid) => {
    townOwners[tid] = TSG.TOWNS[tid].defaultOwner;
  });
  for (let c = 0; c < chapterIdx; c++) {
    const prevCh = TSG.CHAPTERS[c];
    (prevCh.targets || []).forEach((tid) => {
      if (townOwners[tid]) townOwners[tid] = 'shu';
    });
  }
  if (chapterIdx === 0 && !isFirstTargetOfChapter) {
    const firstTid = TSG.CHAPTERS[0].targets[0];
    if (townOwners[firstTid]) townOwners[firstTid] = 'shu';
  }

  // 模拟合理的生涯统计（随章节递进，避免与真实游玩偏离过大）
  const battlesWon = Math.max(2, chapterIdx * 5 + (isFirstTargetOfChapter ? 0 : 2));
  const killsSoldiers = battlesWon * Math.max(500, lv * 140);
  const killsGenerals = Math.max(2, battlesWon * 2);
  const treasuresFound = Math.min(20, chapterIdx * 2 + 1);

  let state = {
    factionId: 'shu',
    difficulty,
    chapterIdx,
    gold: 500 + chapterIdx * 300,
    sp: 20,
    formation: 'san',
    strategistId: strategist.id,
    reputation: chapterIdx * 10,
    skillPoints: spec.skillBudget,
    unlockedNodes: {},
    party,
    reserves: [],
    items: getBenchmarkItems(chapterIdx),
    gearBag: [],
    townOwners,
    recruitedHidden: {},
    openedTreasures: {},
    clearedDungeons: {},
    openedDungeonChests: {},
    caveEffects: [],
    townHiddenFound: {},
    stats: {
      killsSoldiers,
      killsGenerals,
      battlesWon,
      treasuresFound,
      eventsTriggered: Math.min(8, Math.floor(chapterIdx * 0.8)),
      maxForge: spec.equipPlus,
      flawlessSieges: chapterIdx >= 1 ? 1 : 0,
      noDungeonBosses: 0,
      underdogWins: 0,
      flawlessJianye: 0,
    },
    unlockedAchievements: {},
    openingPlayed: true,
    seenBondBanters: {},
    choices: {},
  };

  // 先归一化状态
  state = TSG.Save.normalize(state);

  // 按均衡优先级点亮全军技能树节点
  const treePriority = ['c1', 'm1', 's1', 'm2', 'c2', 's2', 'c3', 'm3', 's3'];
  if (TSG.unlockTreeNode) {
    for (const nodeId of treePriority) {
      if (state.skillPoints <= 0) break;
      TSG.unlockTreeNode(state, nodeId);
    }
  }

  // 可选：接入地宫词条 + 破坛削弱 15%（兼容 TSG.Buffs 与基线 caveEffects）
  if (opts.withDungeonBuffs) {
    const dungeons = TSG.DUNGEONS || {};
    Object.keys(dungeons).forEach((did) => {
      const dg = dungeons[did];
      if (!dg) return;
      if (dg.linkedTown === town.id) {
        state.clearedDungeons[did] = 1;
      } else if (state.townOwners[dg.linkedTown] === 'shu') {
        state.clearedDungeons[did] = 1;
      }
    });

    const samplePerks = ['beishui', 'pojun', 'huichun'];
    for (const perkId of samplePerks) {
      if (TSG.Buffs && typeof TSG.Buffs.add === 'function') {
        TSG.Buffs.add(state, {
          id: perkId,
          source: 'dungeon',
          battlesLeft: 4,
          stackGroup: 'dungeon',
          payload: {},
        });
      } else if (TSG.addCaveEffect) {
        TSG.addCaveEffect(state, perkId);
      }
    }
  }

  // 解锁常规达成成就并重算全员属性，确保满兵满策入战
  if (TSG.checkAchievements) TSG.checkAchievements(state);
  state.party.forEach((g) => {
    if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
    g.soldiers = g.maxSoldiers;
  });
  strategist = state.party.find((g) => g.id === state.strategistId) || state.party[0];
  state.sp = TSG.getMaxSP(strategist, state);

  return state;
}

// ---------------------------------------------------------------------------
// 6. 玩家 AI 策略（basic / smart）
// ---------------------------------------------------------------------------
function getAliveWithIdx(arr) {
  const res = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] && arr[i].soldiers > 0) res.push({ unit: arr[i], idx: i });
  }
  return res;
}

function getDeadWithIdx(arr) {
  const res = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] && arr[i].soldiers <= 0) res.push({ unit: arr[i], idx: i });
  }
  return res;
}

function estimateAttackSkillPower(TSG, battle, skill, targetEnemy) {
  const wObj = battle.getWeatherObj();
  const trn = battle.terrain || { fireMod: 1, waterMod: 1, rockMod: 1 };
  let p = skill.power || 0;
  if (skill.fx === 'fire') p *= (trn.fireMod || 1) * (wObj.fireMod || 1);
  else if (skill.fx === 'water') p *= (trn.waterMod || 1) * (wObj.waterMod || 1);
  else if (skill.fx === 'rock') p *= (trn.rockMod || 1);

  if (skill.target === 'enemy_all') {
    const aliveCnt = Math.max(1, battle.aliveEnemies().length);
    let score = p * aliveCnt * 0.95;
    if (skill.fx === 'fire' && battle.aliveEnemies().some((e) => e.id === 'zhouyu')) {
      score *= 0.45;
    }
    if (battle.turnNum % 2 === 1 && battle.aliveEnemies().some((e) => e.id === 'simayan')) {
      score *= 0.78;
    }
    return score;
  }

  let score = p;
  if (targetEnemy) {
    if (targetEnemy.id === 'zhouyu' && skill.fx === 'fire') score *= 0.35;
    if (targetEnemy.id === 'simayan' && battle.turnNum % 2 === 1) score *= 0.72;
    if (targetEnemy.mDefBreak > 0) score *= 1.15;
  }
  return score;
}

function getUsableCount(battle, state, itemId, turnReservedItems) {
  const have = (state.items && state.items[itemId]) || 0;
  const used = turnReservedItems[itemId] || 0;
  return Math.max(0, have - used);
}

function chooseBasicOrder(TSG, battle, state, unit, turnCtx) {
  const enemies = getAliveWithIdx(battle.enemies);
  const allies = getAliveWithIdx(state.party);
  const deadAllies = getDeadWithIdx(state.party);
  const availSp = battle.getAvailableSP();

  // 1) 若有阵亡队友且有招魂丹，优先救起
  if (deadAllies.length > 0 && getUsableCount(battle, state, 'zhaohundan', turnCtx.items) > 0 && !turnCtx.reviveQueued) {
    turnCtx.items.zhaohundan = (turnCtx.items.zhaohundan || 0) + 1;
    turnCtx.reviveQueued = true;
    return { side: 'ally', unit, kind: 'item', itemId: 'zhaohundan', targetIdx: deadAllies[0].idx };
  }

  // 2) 兵力 < 35% 使用背包回复道具（赤心丹）
  const critical = allies
    .filter((a) => !turnCtx.healedIds.has(a.idx) && (a.unit.soldiers / a.unit.maxSoldiers) < 0.35)
    .sort((a, b) => (a.unit.soldiers / a.unit.maxSoldiers) - (b.unit.soldiers / b.unit.maxSoldiers));
  if (critical.length > 0 && getUsableCount(battle, state, 'chixindan', turnCtx.items) > 0) {
    const tgt = critical[0];
    turnCtx.items.chixindan = (turnCtx.items.chixindan || 0) + 1;
    turnCtx.healedIds.add(tgt.idx);
    return { side: 'ally', unit, kind: 'item', itemId: 'chixindan', targetIdx: tgt.idx };
  }

  // 3) 军师/策士/辅政优先施放计策
  const role = battle.getUnitRole(unit);
  const isCaster = unit.id === state.strategistId || (role && (role.id === 'tactician' || role.id === 'support'));
  if (isCaster && !turnCtx.skillCastThisTurn) {
    const skills = battle.getAvailableSkills();
    const injured = allies
      .filter((a) => !turnCtx.healedIds.has(a.idx) && (a.unit.soldiers / a.unit.maxSoldiers) < 0.55)
      .sort((a, b) => (a.unit.soldiers / a.unit.maxSoldiers) - (b.unit.soldiers / b.unit.maxSoldiers));

    if (injured.length > 0) {
      const wantAll = injured.length >= 2;
      const healSkill = wantAll
        ? (skills.find((s) => (s.id === 'wanfu' || s.id === 'guwu') && availSp >= battle.getSkillCost(s)) ||
           skills.find((s) => s.id === 'chixin' && availSp >= battle.getSkillCost(s)))
        : (skills.find((s) => s.id === 'chixin' && availSp >= battle.getSkillCost(s)) ||
           skills.find((s) => (s.id === 'wanfu' || s.id === 'guwu') && availSp >= battle.getSkillCost(s)));
      if (healSkill) {
        if (healSkill.target === 'ally_all') {
          allies.forEach((a) => turnCtx.healedIds.add(a.idx));
        } else {
          turnCtx.healedIds.add(injured[0].idx);
        }
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: healSkill, targetIdx: injured[0].idx };
      }
    }

    // 否则对敌方血量最高单位施放输出计策
    const atkSkills = skills.filter((s) => s.type === 'attack' && availSp >= battle.getSkillCost(s));
    if (atkSkills.length > 0) {
      const highestHp = enemies.slice().sort((a, b) => b.unit.soldiers - a.unit.soldiers)[0];
      let bestSkill = atkSkills[0];
      let bestScore = -1;
      for (const sk of atkSkills) {
        const sc = estimateAttackSkillPower(TSG, battle, sk, highestHp ? highestHp.unit : null);
        if (sc > bestScore) {
          bestScore = sc;
          bestSkill = sk;
        }
      }
      turnCtx.skillCastThisTurn = true;
      return {
        side: 'ally',
        unit,
        kind: 'skill',
        skill: bestSkill,
        targetIdx: bestSkill.target === 'enemy_all' ? 0 : (highestHp ? highestHp.idx : 0),
      };
    }
  }

  // 4) 物理武将优先普攻敌方前排中防御最低者
  const frontEnemies = enemies.filter((e) => e.idx <= 1);
  const pool = frontEnemies.length > 0 ? frontEnemies : enemies;
  pool.sort((a, b) => TSG.getGeneralDef(a.unit) - TSG.getGeneralDef(b.unit));
  return { side: 'ally', unit, kind: 'attack', targetIdx: pool[0] ? pool[0].idx : 0 };
}

function chooseBestSmartFormation(TSG, battle, state) {
  const forms = battle.getAvailableFormations();
  if (!forms || forms.length === 0) return state.formation;
  const ids = new Set(forms.map((f) => f.id));
  const avgHpRatio = battle.aliveAllies().reduce((acc, g) => acc + g.soldiers / Math.max(1, g.maxSoldiers), 0) /
    Math.max(1, battle.aliveAllies().length);

  if (battle.weather === 'fog' && ids.has('bagua')) return 'bagua';
  if (avgHpRatio < 0.6 && ids.has('bagua')) return 'bagua';
  if (battle.turnNum <= 2 && ids.has('fengshi')) return 'fengshi';
  if (battle.aliveEnemies().length <= 2 && avgHpRatio > 0.65 && ids.has('yulin')) return 'yulin';
  if (ids.has('bagua') && battle.isSiege) return 'bagua';
  if (ids.has('heyi')) return 'heyi';
  return state.formation;
}

function scorePhysicalTargetSmart(TSG, battle, attacker, attackerSlot, enemyEntry) {
  const en = enemyEntry.unit;
  const eSlot = enemyEntry.idx;
  const atkRole = battle.getUnitRole(attacker);
  const eRole = battle.getUnitRole(en);
  const atkWInfo = battle.getUnitWeaponInfo(attacker);
  const isRanged = !!(atkRole.ranged || atkWInfo.def.ranged);
  const hasFront = battle.hasAliveFront('enemy');
  const canBypass = !!atkRole.bypassFront || (atkRole.id === 'raider' && attackerSlot <= 1 && battle.hasSynergy('xiliang_tieqi'));

  let mult = 1.0;
  // 兵种克制
  const mu = TSG.getTroopMatchup(battle.getTroopOf(attacker), battle.getTroopOf(en));
  mult *= (mu.mult || 1.0);
  // 阵位保护/绕后
  if (eSlot >= 3 && hasFront && !canBypass && !isRanged) mult *= 0.72;
  if (eSlot >= 3 && canBypass) mult *= 1.18;
  // 破甲加成
  if (en.armorBreak > 0) mult *= 1.12;
  // 司马炎刚玺（偶数回合减物伤）
  if (en.id === 'simayan' && battle.turnNum % 2 === 0) mult *= 0.80;
  // 威胁度加成（策士与残血优先集火）
  const threat = (eRole.id === 'tactician' ? 1.28 : 1.0) + (eSlot === 0 && battle.isSiege ? 0.12 : 0);
  const hpRatio = en.soldiers / Math.max(1, en.maxSoldiers);
  const finishBonus = hpRatio < 0.25 ? 1.45 : (hpRatio < 0.50 ? 1.18 : 1.0);
  // 武器特性微调（长枪无视防御偏打高防，大刀偏收残血）
  const defVal = TSG.getGeneralDef(en);
  const effectiveDef = atkWInfo.def.defIgnore ? defVal * (1 - atkWInfo.def.defIgnore) : defVal;
  const defFactor = 100 / Math.max(40, 80 + effectiveDef * 0.5);
  const killBonus = (atkWInfo.def.killMorale && hpRatio < 0.35) ? 1.15 : 1.0;

  return mult * threat * finishBonus * defFactor * killBonus;
}

function chooseSmartOrder(TSG, battle, state, unit, turnCtx) {
  const unitSlot = state.party.indexOf(unit);
  const enemies = getAliveWithIdx(battle.enemies);
  const allies = getAliveWithIdx(state.party);
  const deadAllies = getDeadWithIdx(state.party);
  const availSp = battle.getAvailableSP();
  const role = battle.getUnitRole(unit);
  const isCaster = unit.id === state.strategistId || (role && (role.id === 'tactician' || role.id === 'support'));
  const skills = battle.getAvailableSkills();

  // 回合初根据天气与战局切换最优阵型
  if (battle.orderIdx === 0) {
    const bestForm = chooseBestSmartFormation(TSG, battle, state);
    if (bestForm && bestForm !== state.formation && TSG.FORMATIONS[bestForm]) {
      state.formation = bestForm;
    }
  }

  // 1) 优先复活阵亡武将
  if (deadAllies.length > 0 && getUsableCount(battle, state, 'zhaohundan', turnCtx.items) > 0 && !turnCtx.reviveQueued) {
    turnCtx.items.zhaohundan = (turnCtx.items.zhaohundan || 0) + 1;
    turnCtx.reviveQueued = true;
    return { side: 'ally', unit, kind: 'item', itemId: 'zhaohundan', targetIdx: deadAllies[0].idx };
  }

  // 2) 前排核心濒危优先套替身木人
  const frontDanger = allies.find((a) => a.idx <= 1 && !a.unit.decoy && (a.unit.soldiers / a.unit.maxSoldiers) < 0.30);
  if (frontDanger && getUsableCount(battle, state, 'tishenmuren', turnCtx.items) > 0 && !turnCtx.decoyQueued) {
    turnCtx.items.tishenmuren = (turnCtx.items.tishenmuren || 0) + 1;
    turnCtx.decoyQueued = true;
    return { side: 'ally', unit, kind: 'item', itemId: 'tishenmuren', targetIdx: frontDanger.idx };
  }

  // 3) 紧急血线回补（< 42% 用赤心丹）
  const lowAlly = allies
    .filter((a) => !turnCtx.healedIds.has(a.idx) && (a.unit.soldiers / a.unit.maxSoldiers) < 0.42)
    .sort((a, b) => (a.unit.soldiers / a.unit.maxSoldiers) - (b.unit.soldiers / b.unit.maxSoldiers));
  if (lowAlly.length > 0 && getUsableCount(battle, state, 'chixindan', turnCtx.items) > 0) {
    turnCtx.items.chixindan = (turnCtx.items.chixindan || 0) + 1;
    turnCtx.healedIds.add(lowAlly[0].idx);
    return { side: 'ally', unit, kind: 'item', itemId: 'chixindan', targetIdx: lowAlly[0].idx };
  }

  // 4) SP 偏低时补智复丹
  if (isCaster && availSp < 10 && getUsableCount(battle, state, 'zhifudan', turnCtx.items) > 0 && !turnCtx.spItemQueued) {
    turnCtx.items.zhifudan = (turnCtx.items.zhifudan || 0) + 1;
    turnCtx.spItemQueued = true;
    return { side: 'ally', unit, kind: 'item', itemId: 'zhifudan', targetIdx: 0 };
  }

  // 5) 军师/策士战术判断
  if (isCaster && !turnCtx.skillCastThisTurn) {
    // 混乱净化或群体回复（< 60%）
    const confusedAllies = allies.filter((a) => a.unit.confused > 0);
    const injured = allies
      .filter((a) => !turnCtx.healedIds.has(a.idx) && (a.unit.soldiers / a.unit.maxSoldiers) < 0.60)
      .sort((a, b) => (a.unit.soldiers / a.unit.maxSoldiers) - (b.unit.soldiers / b.unit.maxSoldiers));

    if (confusedAllies.length > 0) {
      const guwu = skills.find((s) => s.id === 'guwu' && availSp >= battle.getSkillCost(s));
      if (guwu) {
        allies.forEach((a) => turnCtx.healedIds.add(a.idx));
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: guwu, targetIdx: 0 };
      }
    }

    if (injured.length >= 2) {
      const aoeHeal = skills.find((s) => (s.id === 'wanfu' || s.id === 'guwu') && availSp >= battle.getSkillCost(s));
      if (aoeHeal) {
        allies.forEach((a) => turnCtx.healedIds.add(a.idx));
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: aoeHeal, targetIdx: 0 };
      }
    } else if (injured.length === 1 && (injured[0].unit.soldiers / injured[0].unit.maxSoldiers) < 0.55) {
      const singleHeal = skills.find((s) => s.id === 'chixin' && availSp >= battle.getSkillCost(s));
      if (singleHeal) {
        turnCtx.healedIds.add(injured[0].idx);
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: singleHeal, targetIdx: injured[0].idx };
      }
    }

    // 前 2 回合战术铺垫：护盾 / 控场 / 破甲
    if (battle.turnNum <= 2) {
      const mianji = skills.find((s) => s.id === 'mianji' && availSp >= battle.getSkillCost(s));
      if (mianji && battle.shieldTurns <= 0 && !turnCtx.shieldQueued && battle.enemies.length >= 4) {
        turnCtx.shieldQueued = true;
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: mianji, targetIdx: 0 };
      }

      const yixin = skills.find((s) => s.id === 'yixin' && availSp >= battle.getSkillCost(s));
      const confuseTarget = enemies
        .filter((e) => !e.unit.confused)
        .sort((a, b) => (a.unit.int || 0) - (b.unit.int || 0))[0];
      if (yixin && confuseTarget && battle.turnNum === 1 && !turnCtx.confuseQueued && enemies.length >= 3) {
        turnCtx.confuseQueued = true;
        turnCtx.skillCastThisTurn = true;
        return { side: 'ally', unit, kind: 'skill', skill: yixin, targetIdx: confuseTarget.idx };
      }
    }

    // 针对高威胁敌将施放克制地形/天气的计策（规避周瑜火反、司马炎奇数回合柔玺）
    const targetE = enemies.slice().sort((a, b) => {
      const aScore = (a.unit.soldiers / Math.max(1, a.unit.maxSoldiers) < 0.35 ? 1.3 : 1.0) *
        (battle.getUnitRole(a.unit).id === 'tactician' ? 1.25 : 1.0) *
        (a.unit.mDefBreak > 0 ? 1.15 : 1.0);
      const bScore = (b.unit.soldiers / Math.max(1, b.unit.maxSoldiers) < 0.35 ? 1.3 : 1.0) *
        (battle.getUnitRole(b.unit).id === 'tactician' ? 1.25 : 1.0) *
        (b.unit.mDefBreak > 0 ? 1.15 : 1.0);
      return bScore - aScore;
    })[0];

    const atkSkills = skills.filter((s) => {
      if (s.type !== 'attack') return false;
      if (availSp < battle.getSkillCost(s)) return false;
      if (s.fx === 'fire' && s.target === 'enemy_one' && targetE && targetE.unit.id === 'zhouyu') return false;
      if (s.fx === 'fire' && s.target === 'enemy_all' && enemies.some((e) => e.unit.id === 'zhouyu')) return false;
      return true;
    });

    if (atkSkills.length > 0 && targetE) {
      let bestSkill = null;
      let bestScore = -1;
      for (const sk of atkSkills) {
        const sc = estimateAttackSkillPower(TSG, battle, sk, targetE.unit);
        if (sc > bestScore) {
          bestScore = sc;
          bestSkill = sk;
        }
      }
      if (bestSkill) {
        turnCtx.skillCastThisTurn = true;
        return {
          side: 'ally',
          unit,
          kind: 'skill',
          skill: bestSkill,
          targetIdx: bestSkill.target === 'enemy_all' ? 0 : targetE.idx,
        };
      }
    }
  }

  // 6) 前 2 回合副将辅助挂破甲矢 / 烟幕弹 / 破甲斩 / 横扫千军
  if (battle.turnNum <= 2 && !isCaster) {
    const leadUnbroken = enemies.find((e) => e.idx === 0 && !e.unit.armorBreak);
    if (leadUnbroken && getUsableCount(battle, state, 'pojiashi', turnCtx.items) > 0 && !turnCtx.armorBreakItemQueued) {
      turnCtx.items.pojiashi = (turnCtx.items.pojiashi || 0) + 1;
      turnCtx.armorBreakItemQueued = true;
      return { side: 'ally', unit, kind: 'item', itemId: 'pojiashi', targetIdx: leadUnbroken.idx };
    }
    if (battle.isSiege && battle.enemyBlindTurns <= 0 && battle.turnNum === 1 &&
        getUsableCount(battle, state, 'yanmudan', turnCtx.items) > 0 && !turnCtx.smokeQueued &&
        enemies.some((e) => e.unit.id === 'lvbu' || e.unit.id === 'huaxiong' || e.unit.id === 'simazhao')) {
      turnCtx.items.yanmudan = (turnCtx.items.yanmudan || 0) + 1;
      turnCtx.smokeQueued = true;
      return { side: 'ally', unit, kind: 'item', itemId: 'yanmudan', targetIdx: 0 };
    }
    if (!turnCtx.physSkillUsed) {
      const pojia = skills.find((s) => s.id === 'pojia' && availSp >= battle.getSkillCost(s));
      if (pojia && leadUnbroken && !(turnCtx.avoidDoubleBreak && turnCtx.armorBreakItemQueued)) {
        turnCtx.physSkillUsed = true;
        return { side: 'ally', unit, kind: 'skill', skill: pojia, targetIdx: leadUnbroken.idx };
      }
      const hengsao = skills.find((s) => s.id === 'hengsao' && availSp >= battle.getSkillCost(s));
      if (hengsao && enemies.length >= 4 && availSp >= battle.getSkillCost(hengsao) + 8) {
        turnCtx.physSkillUsed = true;
        return { side: 'ally', unit, kind: 'skill', skill: hengsao, targetIdx: 0 };
      }
    }
  }

  // 7) 自身极度残血且有前锋掩护时防御保命并回 SP
  const selfHpRatio = unit.soldiers / Math.max(1, unit.maxSoldiers);
  if (selfHpRatio < 0.22 && allies.length >= 3 && !turnCtx.defendedThisTurn) {
    turnCtx.defendedThisTurn = true;
    return { side: 'ally', unit, kind: 'defend', targetIdx: -1 };
  }

  // 8) 智能克制集火目标选择
  let bestEnemy = enemies[0];
  let bestScore = -1;
  for (const en of enemies) {
    const sc = scorePhysicalTargetSmart(TSG, battle, unit, unitSlot, en);
    if (sc > bestScore) {
      bestScore = sc;
      bestEnemy = en;
    }
  }
  return { side: 'ally', unit, kind: 'attack', targetIdx: bestEnemy ? bestEnemy.idx : 0 };
}

// ---------------------------------------------------------------------------
// 7. 单场无头战斗执行器
// ---------------------------------------------------------------------------
function runSingleBattle(env, targetInfo, difficulty, policy, opts, battleSeed) {
  const { TSG, setSeed, setBattleStats, clearStorage } = env;
  clearStorage();
  setSeed(battleSeed);

  if (TSG.SETTINGS) TSG.SETTINGS.commandMode = 'manual';
  const state = buildBenchmarkState(TSG, targetInfo, difficulty, opts);
  const enemies = targetInfo.subBoss ? TSG.Front.enemies(targetInfo.subBoss) : (typeof TSG.createSiegeEnemies === 'function' ? TSG.createSiegeEnemies(targetInfo.town, state) : targetInfo.town.garrison.map((entry) => TSG.createGeneral(entry.id, entry.lv)));

  const battleStats = { spUsed: 0 };
  setBattleStats(battleStats);

  let finishedResult = null;
  TSG.Battle.start(
    state,
    enemies,
    targetInfo.subBoss ? TSG.Front.options(targetInfo.subBoss,state) : { isSiege: true, townId: targetInfo.townId },
    (res) => { finishedResult = res; }
  );

  let steps = 0;
  let timedOut = false;
  const rounds = [];
  let lastTurnSeen = -1;
  let turnCtx = null;

  while (TSG.Battle.active && steps < MAX_STEPS) {
    steps++;
    const battle = TSG.Battle;

    if (battle.phase === 'openDialogue') {
      battle.advanceOpenDialogue();
      continue;
    }

    if (battle.phase === 'message') {
      battle.advanceMessage();
      continue;
    }

    if (battle.phase === 'recruit') {
      // 跳过劝降（选择释放），不消耗额外随机数
      battle.recruitIdx = 2;
      battle.handleKey('confirm');
      continue;
    }

    if (battle.phase === 'command') {
      if (battle.turnNum > MAX_TURNS) {
        timedOut = true;
        battle.active = false;
        break;
      }

      if (battle.turnNum !== lastTurnSeen || battle.orderIdx === 0) {
        if (battle.turnNum !== lastTurnSeen || !turnCtx) {
          lastTurnSeen = battle.turnNum;
          if (opts.trace) rounds.push({ turn:lastTurnSeen, sp:state.sp,
            party:state.party.map(g=>g.soldiers), enemies:battle.enemies.map(g=>g.soldiers), orders:[] });
          turnCtx = {
            items: {},
            healedIds: new Set(),
            reviveQueued: false,
            decoyQueued: false,
            spItemQueued: false,
            shieldQueued: false,
            confuseQueued: false,
            avoidDoubleBreak: opts.avoidDoubleBreak,
            armorBreakItemQueued: false,
            smokeQueued: false,
            skillCastThisTurn: false,
            physSkillUsed: false,
            defendedThisTurn: false,
          };
        }
      }

      const unit = battle.currentOrderUnit();
      if (!unit) {
        timedOut = true;
        battle.active = false;
        break;
      }

      const order = policy === 'smart'
        ? chooseSmartOrder(TSG, battle, state, unit, turnCtx)
        : chooseBasicOrder(TSG, battle, state, unit, turnCtx);

      if (opts.trace) rounds[rounds.length-1].orders.push([unit.id,order.kind,(order.skill && order.skill.id) || order.itemId || '',order.targetIdx]);
      battle.pushManualOrder(order);
      continue;
    }

    // 兜底：若意外落入其他子菜单，取消回 command
    battle.handleKey('cancel');
  }

  setBattleStats(null);

  if (steps >= MAX_STEPS && !finishedResult) {
    timedOut = true;
    TSG.Battle.active = false;
  }

  if (opts.trace && (timedOut || opts.traceAll || (opts.samples || 0) < 3)) {
    opts.samples = (opts.samples || 0) + 1;
    fs.appendFileSync(opts.trace,JSON.stringify({town:targetInfo.townId,difficulty,policy,battleSeed,timedOut,
      result:finishedResult && finishedResult.won, rounds:timedOut ? rounds.slice(-10) : rounds})+'\n');
  }
  const won = !timedOut && !!(finishedResult && finishedResult.won === true);
  const turns = timedOut ? MAX_TURNS : Math.min(MAX_TURNS, TSG.Battle.turnNum || 1);
  const survivingAllies = state.party.filter((g) => g.soldiers > 0).length;
  const totalMaxHp = state.party.reduce((acc, g) => acc + Math.max(1, g.maxSoldiers || 1), 0);
  const totalCurHp = state.party.reduce((acc, g) => acc + Math.max(0, g.soldiers || 0), 0);
  const remainingHpPct = totalMaxHp > 0 ? (totalCurHp / totalMaxHp) * 100 : 0;

  return {
    won,
    timedOut,
    turns,
    survivingAllies,
    remainingHpPct,
    spUsed: battleStats.spUsed,
    phaseShifted: !!TSG.Battle.phaseShifted,
  };
}

// ---------------------------------------------------------------------------
// 8. 统计汇总与自动化平衡判定门禁
// ---------------------------------------------------------------------------
function round2(n) {
  return (Math.round(n * 100) / 100).toFixed(2);
}

function evaluateStatus(difficulty, policy, metrics, env, targetInfo, opts) {
  const { winRatePct, avgTurns, timeoutCount } = metrics;
  if (timeoutCount > 0) return 'TIMEOUT_RISK';

  if (difficulty === 'normal') {
    if (winRatePct < 70) return 'TOO_HARD';
    if (avgTurns < 3) return 'TOO_EASY';
    if (avgTurns > 16) return 'TOO_SLOW';
    if (winRatePct >= 80 && avgTurns >= 4 && avgTurns <= 12) return 'PASS';
    return 'WARN';
  }

  if (difficulty === 'strategist') {
    if (winRatePct < 40) return 'TOO_HARD';
    if (winRatePct > 95 || avgTurns < 3) return 'TOO_EASY';
    if (avgTurns > 22) return 'TOO_SLOW';
    if (winRatePct >= 50 && winRatePct <= 85 && avgTurns >= 6 && avgTurns <= 16) return 'PASS';
    return 'WARN';
  }

  // epic 难度门禁
  if (policy === 'basic' && winRatePct > 70) return 'TOO_EASY';
  if (policy === 'smart' && winRatePct < 20) return 'TOO_HARD';
  if (policy === 'basic' && winRatePct < 20) {
    // 使用隔离种子跑一轮 smart 复核：若进阶策略胜率仍 < 20%，标为真数值墙 TOO_HARD
    let smartWins = 0;
    for (let i = 0; i < opts.runs; i++) {
      const s = deriveBattleSeed(opts.seed, targetInfo.chapterIdx, targetInfo.townId, difficulty, 'smart', i, 'epic_check');
      const r = runSingleBattle(env, targetInfo, difficulty, 'smart', opts, s);
      if (r.won) smartWins++;
    }
    const smartWinRate = (smartWins / opts.runs) * 100;
    return smartWinRate < 20 ? 'TOO_HARD' : 'WARN';
  }
  if (avgTurns > 26) return 'TOO_SLOW';
  if (avgTurns > 22) return 'WARN';
  if (winRatePct >= 35 && winRatePct <= 75 && avgTurns >= 8 && avgTurns <= 22) return 'PASS';
  return 'WARN';
}

function csvEscape(v) {
  const s = String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// ---------------------------------------------------------------------------
// 9. 主流程
// ---------------------------------------------------------------------------
function checkMapCoordinates(TSG) {
  const errors = [];
  const wmap = TSG.WORLD_MAP || [];
  const H = wmap.length;
  const W = H > 0 ? wmap[0].length : 0;

  // 1. 世界秘宝：不可越界，不可落在树林(T)、山脉(^)、水域(~)
  (TSG.TREASURES || []).forEach((t) => {
    if (t.y < 0 || t.y >= H || t.x < 0 || t.x >= W) {
      errors.push(`Treasure ${t.id} (${t.name}) out of bounds at (${t.x},${t.y})`);
      return;
    }
    const ch = wmap[t.y][t.x];
    if (ch === 'T' || ch === '^' || ch === '~') {
      errors.push(`Treasure ${t.id} (${t.name}) on illegal tile '${ch}' at (${t.x},${t.y})`);
    }
  });

  // 2. 据点：不可越界，不可落在山脉(^)、水域(~)
  Object.values(TSG.TOWNS || {}).forEach((tw) => {
    if (tw.y < 0 || tw.y >= H || tw.x < 0 || tw.x >= W) {
      errors.push(`Town ${tw.id} (${tw.name}) out of bounds at (${tw.x},${tw.y})`);
      return;
    }
    const ch = wmap[tw.y][tw.x];
    if (ch === '^' || ch === '~') {
      errors.push(`Town ${tw.id} (${tw.name}) on impassable tile '${ch}' at (${tw.x},${tw.y})`);
    }
  });

  // 3. 地宫入口与宝箱：入口须在合法格；宝箱须在可通行格('T'或'.')，严禁落在墙('#')等障碍格
  Object.values(TSG.DUNGEONS || {}).forEach((dg) => {
    if (dg.worldY < 0 || dg.worldY >= H || dg.worldX < 0 || dg.worldX >= W) {
      errors.push(`Dungeon ${dg.id} world entrance out of bounds at (${dg.worldX},${dg.worldY})`);
    } else {
      const wch = wmap[dg.worldY][dg.worldX];
      if (wch === '^' || wch === '~') {
        errors.push(`Dungeon ${dg.id} world entrance on impassable tile '${wch}' at (${dg.worldX},${dg.worldY})`);
      }
    }
    const dmap = dg.map || [];
    Object.keys(dg.chests || {}).forEach((coord) => {
      const parts = coord.split(',').map(Number);
      const cx = parts[0];
      const cy = parts[1];
      if (!dmap[cy] || cx < 0 || cx >= dmap[cy].length) {
        errors.push(`Dungeon ${dg.id} chest out of bounds at (${cx},${cy})`);
        return;
      }
      const ch = dmap[cy][cx];
      if (ch !== 'T' && ch !== '.') {
        errors.push(`Dungeon ${dg.id} chest on invalid tile '${ch}' at (${cx},${cy})`);
      }
    });
  });

  return errors;
}

function main() {
  const tStart = Date.now();
  const opts = parseArgs(process.argv.slice(2));
  const env = createSandbox(opts.seed);
  const targets = extractTargets(env.TSG, opts.chapters);

  if (targets.length === 0) {
    throw new Error('No matching battle targets found for the given --chapter filter.');
  }

  if (!env.hasBuffsEngine) {
    console.log('[INFO] src/engine/buffs.js not found — running in baseline mode (fallback to TSG.addCaveEffect for --with-dungeon-buffs).');
  }

  const rows = [];
  const anomalies = [];
  const bossPhaseSkipWarnings = [];
  const diffSummaries = {};

  for (const targetInfo of targets) {
    for (const difficulty of opts.diffs) {
      let wins = 0;
      let totalTurns = 0;
      let maxTurns = 0;
      let totalSurviving = 0;
      let totalHpPct = 0;
      let totalSpUsed = 0;
      let phaseShifts = 0;
      let timeoutCount = 0;

      for (let i = 0; i < opts.runs; i++) {
        const battleSeed = deriveBattleSeed(
          opts.seed,
          targetInfo.chapterIdx,
          targetInfo.townId,
          opts.paired ? 'paired' : difficulty,
          opts.paired ? 'paired' : opts.policy,
          i,
          opts.withDungeonBuffs ? 'buffs' : 'base'
        );
        const res = runSingleBattle(env, targetInfo, difficulty, opts.policy, opts, battleSeed);
        if (res.won) wins++;
        if (res.timedOut) timeoutCount++;
        if (res.phaseShifted) phaseShifts++;
        totalTurns += res.turns;
        if (res.turns > maxTurns) maxTurns = res.turns;
        totalSurviving += res.survivingAllies;
        totalHpPct += res.remainingHpPct;
        totalSpUsed += res.spUsed;
      }

      const runs = opts.runs;
      const winRatePct = (wins / runs) * 100;
      const avgTurns = totalTurns / runs;
      const avgSurvivingAllies = totalSurviving / runs;
      const avgRemainingHpPct = totalHpPct / runs;
      const avgSpUsed = totalSpUsed / runs;
      const bossPhaseShiftRatePct = targetInfo.isBoss ? ((phaseShifts / runs) * 100) : null;

      const status = evaluateStatus(
        difficulty,
        opts.policy,
        { winRatePct, avgTurns, timeoutCount },
        env,
        targetInfo,
        opts
      );

      const row = {
        chapterIdx: targetInfo.chapterIdx,
        townId: targetInfo.townId,
        townName: targetInfo.townName,
        isBoss: targetInfo.isBoss,
        difficulty,
        policy: opts.policy,
        runs,
        winRatePct: round2(winRatePct),
        avgTurns: round2(avgTurns),
        maxTurns,
        avgSurvivingAllies: round2(avgSurvivingAllies),
        avgRemainingHpPct: round2(avgRemainingHpPct),
        avgSpUsed: round2(avgSpUsed),
        bossPhaseShiftRatePct: bossPhaseShiftRatePct === null ? 'N/A' : round2(bossPhaseShiftRatePct),
        timeoutCount,
        status,
      };
      rows.push(row);

      if (!diffSummaries[difficulty]) {
        diffSummaries[difficulty] = { count: 0, sumWin: 0, sumTurns: 0, pass: 0, warn: 0, bad: 0 };
      }
      diffSummaries[difficulty].count++;
      diffSummaries[difficulty].sumWin += winRatePct;
      diffSummaries[difficulty].sumTurns += avgTurns;
      if (status === 'PASS') diffSummaries[difficulty].pass++;
      else if (status === 'WARN') diffSummaries[difficulty].warn++;
      else diffSummaries[difficulty].bad++;

      if (status !== 'PASS') {
        anomalies.push(row);
      }
      if (targetInfo.isBoss && bossPhaseShiftRatePct !== null && bossPhaseShiftRatePct < 60) {
        bossPhaseSkipWarnings.push(row);
      }
    }
  }

  // 写入 CSV 报告
  const csvLines = [CSV_HEADER];
  for (const r of rows) {
    csvLines.push([
      r.chapterIdx,
      r.townId,
      csvEscape(r.townName),
      r.isBoss,
      r.difficulty,
      r.policy,
      r.runs,
      r.winRatePct,
      r.avgTurns,
      r.maxTurns,
      r.avgSurvivingAllies,
      r.avgRemainingHpPct,
      r.avgSpUsed,
      r.bossPhaseShiftRatePct,
      r.timeoutCount,
      r.status,
    ].join(','));
  }

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, csvLines.join('\n') + '\n', 'utf8');

  // 终端汇总输出
  const elapsedMs = Date.now() - tStart;
  const totalBattles = rows.length * opts.runs;
  console.log(`\n=== TSG Headless Balance Simulation Report ===`);
  console.log(`Policy: ${opts.policy} | Seed: ${opts.seed} | Runs/case: ${opts.runs} | LvOffset: ${opts.lvOffset} | DungeonBuffs: ${opts.withDungeonBuffs}`);
  console.log(`Cases: ${rows.length} | Total battles: ${totalBattles} | Elapsed: ${elapsedMs} ms`);
  console.log(`CSV written: ${opts.out}`);

  console.log(`\n--- Summary by Difficulty ---`);
  for (const d of opts.diffs) {
    const sm = diffSummaries[d];
    if (!sm) continue;
    console.log(
      `  ${d.padEnd(10)} | avgWin=${round2(sm.sumWin / sm.count)}% | avgTurns=${round2(sm.sumTurns / sm.count)} | PASS=${sm.pass} WARN=${sm.warn} ALERT=${sm.bad}`
    );
  }

  if (anomalies.length > 0) {
    console.log(`\n--- Non-PASS Cases (${anomalies.length}) ---`);
    for (const a of anomalies) {
      console.log(
        `  [Ch${a.chapterIdx}] ${a.townId} (${a.townName}) [${a.difficulty}/${a.policy}] -> win=${a.winRatePct}% turns=${a.avgTurns} timeout=${a.timeoutCount} status=${a.status}`
      );
    }
  } else {
    console.log(`\nAll ${rows.length} cases passed balance gates!`);
  }

  if (bossPhaseSkipWarnings.length > 0) {
    console.log(`\n--- BOSS_PHASE_SKIP Warnings (${bossPhaseSkipWarnings.length}) ---`);
    for (const b of bossPhaseSkipWarnings) {
      console.log(
        `  [BOSS_PHASE_SKIP] [Ch${b.chapterIdx}] ${b.townId} (${b.townName}) [${b.difficulty}/${b.policy}] phaseShift=${b.bossPhaseShiftRatePct}% win=${b.winRatePct}%`
      );
    }
  }

  // 轻量静态坐标巡检（大地图秘宝、据点与地宫宝箱）
  const coordErrors = checkMapCoordinates(env.TSG);
  if (coordErrors.length > 0) {
    console.error(`\n[COORD CHECK] FAIL (${coordErrors.length} errors):`);
    for (const err of coordErrors) console.error('  - ' + err);
    process.exit(1);
  } else {
    console.log(`\n[COORD CHECK] PASS (0 errors)`);
  }

  if (opts.strict) {
    const fatal = rows.some((r) => r.status === 'TOO_HARD' || r.status === 'TIMEOUT_RISK');
    if (fatal) {
      console.error('\n[STRICT MODE] Exiting with code 1 due to TOO_HARD / TIMEOUT_RISK cases.');
      process.exit(1);
    }
  }
}

module.exports={parseArgs,createSandbox,deriveBattleSeed,runSingleBattle,evaluateStatus};
if(require.main===module) try {
  main();
} catch (err) {
  console.error('[SIM_BALANCE ERROR]', err && err.stack ? err.stack : err);
  process.exit(1);
}
