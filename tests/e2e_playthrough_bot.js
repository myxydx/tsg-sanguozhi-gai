'use strict';

/**
 * Task 10.1 · 全流程 E2E 自动通关机器人（零依赖 Node.js vm）
 * 从标题 -> 新开局 -> 桃园/涿郡兄弟招募门控 -> 清风山洞地宫 -> 10 章/18 城攻城战 -> ACT_1..ACT_4 全 30 事件
 * 完整覆盖：
 *  - 战中 on_battle_open 对白钩子（先渲染战场背景/精灵，锁输入，再推进）
 *  - 真实 TSG.Battle 回合制驱动与结算
 *  - 双线终局分叉（正史 A4_E05A->A4_E06A & IF 长安 A4_E05B）+ 彩蛋 A4_E06B
 *  - 4 幕节点存档/读档往返校验
 * 输出报告：tests/reports/e2e_bot_report.json
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeNoopCtx() {
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    filter: 'none',
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop, setTransform: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop, roundRect: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop, fillText: noop, strokeText: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    drawImage: noop,
  };
}

function createBotEnv() {
  const lsMap = new Map();
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: 'file:', search: '' },
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => { lsMap.set(k, String(v)); },
      removeItem: (k) => { lsMap.delete(k); },
      get length() { return lsMap.size; },
      key: (i) => Array.from(lsMap.keys())[i] || null,
    },
    Image: function () {
      const self = this;
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
      Object.defineProperty(this, 'src', {
        get() { return self._src; },
        set(v) {
          self._src = String(v);
          self.complete = true;
          if (self._src.includes('assets/battle/')) {
            self.naturalWidth = 96;
            self.naturalHeight = 48;
          } else if (self._src.includes('assets/portraits/')) {
            self.naturalWidth = 169;
            self.naturalHeight = 169;
          } else {
            self.naturalWidth = 960;
            self.naturalHeight = 640;
          }
          if (typeof self.onload === 'function') self.onload();
        },
      });
    },
    document: {
      body: { appendChild() {}, removeChild() {} },
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => ({ width: 64, height: 64, style: {}, classList: { add() {}, remove() {} }, getContext: () => makeNoopCtx() }),
      addEventListener() {},
      removeEventListener() {},
    },
    requestAnimationFrame: () => 0,
    setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 1; },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    addEventListener() {},
    removeEventListener() {},
    performance: { now: () => 100 },
    Date: Date,
    Math: Math,
    console: { log() {}, info() {}, warn() {}, error() {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/story_assets.js',
    'src/engine/story_state.js',
    'src/data/five_passes_slice.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/data/portraits.js',
    'src/engine/storage_adapter.js',
    'src/engine/steam_bridge.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/sprites.js',
    'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js',
    'src/engine/battle_vfx.js',
    'src/engine/renderer.js',
    'src/engine/touch.js',
    'src/engine/gamepad.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/engine/branch.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/dungeon.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(sandbox, f));

  // 简化音频避免无头环境无 AudioContext
  sandbox.TSG.Audio = {
    playBGM() {}, playSFX() {}, setTempoScale() {},
    savePrefs() {}, loadPrefs() {}, applyVolumes() {},
  };
  return sandbox;
}

function makeSeededRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function flushTransition(Game) {
  let g = 0;
  while (Game.transition && g++ < 30) {
    Game.update(0.25);
  }
  if (Game.transition) {
    throw new Error('Transition failed to complete (possible soft-lock)');
  }
}

function drainOverlays(Game, ctx) {
  let safety = 0;
  while (safety++ < 160) {
    if (Game.transition) {
      flushTransition(Game);
      continue;
    }
    if (Game.banterQueue && Game.banterQueue.length > 0) {
      Game.advanceBanterOverlay();
      continue;
    }
    if (Game.storyEpitaphQueue && Game.storyEpitaphQueue.length > 0) {
      Game.dismissStoryEpitaph();
      continue;
    }
    if (Game.scene === 'strategicChoice' && Game.choiceInfo) {
      Game.applyStrategicChoice(0);
      continue;
    }
    if (Game.scene === 'chapterCard') {
      Game._exitChapterCard();
      continue;
    }
    if (Game.scene === 'prologueBrief') {
      Game.handleKey('confirm');
      continue;
    }
    if (Game.scene === 'world' && TSG_REF.WorldScene.mode === 'dialog') {
      TSG_REF.WorldScene.handleKey('confirm');
      continue;
    }
    if (Game.scene === 'world' && TSG_REF.WorldScene.mode === 'message') {
      TSG_REF.WorldScene.handleKey('confirm');
      continue;
    }
    if (Game.scene === 'town' && TSG_REF.TownWalkScene.mode === 'dialog') {
      TSG_REF.TownWalkScene.handleKey('confirm');
      continue;
    }
    if (Game.scene === 'dungeon' && TSG_REF.DungeonScene.mode === 'dialog') {
      TSG_REF.DungeonScene.handleKey('confirm');
      continue;
    }
    if (Game.scene === 'dungeon' && TSG_REF.DungeonScene.mode === 'floorChoice') {
      TSG_REF.DungeonScene.handleKey('confirm');
      continue;
    }
    break;
  }
  if (safety >= 160) throw new Error('Overlay drain hit safety cap (possible soft-lock)');
}

let TSG_REF = null;

function fightCurrentBattle(TSG, Game, ctx, opts) {
  // 先完成可能的史策抉择与过场转场，再进入真实战斗
  drainOverlays(Game, ctx);
  flushTransition(Game);
  const B = TSG.Battle;
  const maxSteps = (opts && opts.maxSteps) || 1800;
  let sawOpenDialogue = false;
  let openDialogueBeats = 0;
  let sceneRenderedBeforeOpen = false;
  let lockedDuringOpen = false;

  if (B.phase === 'openDialogue') {
    sawOpenDialogue = true;
    openDialogueBeats = B.openDialogueQueue.length;
    B.render(ctx);
    sceneRenderedBeforeOpen = !!B._battleSceneRenderedBeforeOpenDialogue;
    // 验证对白期间战斗指令被锁定
    const prevIdx = B.openDialogueIdx;
    B.handleKey('up');
    B.handleKey('down');
    lockedDuringOpen = (B.phase === 'openDialogue' && B.openDialogueIdx === prevIdx);
    let dgGuard = 0;
    while (B.phase === 'openDialogue' && dgGuard++ < 40) {
      B.render(ctx);
      B.handleKey('confirm');
    }
    if (B.phase === 'openDialogue') {
      throw new Error('openDialogue soft-lock on ' + (opts && opts.label));
    }
  }

  let steps = 0;
  let lastHealTurn = -1;
  while (B.active && steps++ < maxSteps) {
    if (Game.transition) {
      flushTransition(Game);
      continue;
    }
    if (B.phase === 'message') {
      B.update(0.05);
      B.handleKey('confirm');
      continue;
    }
    if (B.phase === 'recruit') {
      B.handleKey('confirm');
      continue;
    }
    if (B.phase === 'command') {
      const isManual = (typeof B.isManualMode === 'function') ? B.isManualMode() : (TSG.SETTINGS && TSG.SETTINGS.commandMode === 'manual');
      const cmds = B.manualCommands && isManual ? B.manualCommands : B.commands;
      const party = (Game.state && Game.state.party) || [];
      const aliveAllies = party.filter((g) => g && g.soldiers > 0);
      const lowAlly = aliveAllies
        .slice()
        .sort((a, b) => (a.soldiers / a.maxSoldiers) - (b.soldiers / b.maxSoldiers))[0];
      const hurtCount = aliveAllies.filter((g) => (g.soldiers / g.maxSoldiers) < 0.78).length;
      const skills = (typeof B.getAvailableSkills === 'function') ? B.getAvailableSkills() : [];
      const availSp = (typeof B.getAvailableSP === 'function') ? B.getAvailableSP() : (Game.state ? Game.state.sp : 0);
      const affordableHeals = skills
        .map((sk, idx) => ({ sk, idx, cost: (typeof B.getSkillCost === 'function') ? B.getSkillCost(sk) : (sk && sk.cost || 0) }))
        .filter((x) => x.sk && (x.sk.type === 'heal' || x.sk.target === 'ally_one' || x.sk.target === 'ally_all') && x.sk.target !== 'revive' && availSp >= x.cost);
      const aoeHeal = affordableHeals.find((x) => x.sk.target === 'ally_all');
      const oneHeal = affordableHeals.find((x) => x.sk.target === 'ally_one') || affordableHeals[0];
      const curTurn = typeof B.turn === 'number' ? B.turn : steps;
      const pickedHeal = (lastHealTurn !== curTurn)
        ? ((hurtCount >= 2 && aoeHeal) ? aoeHeal : ((lowAlly && (lowAlly.soldiers / lowAlly.maxSoldiers) < 0.55) ? (oneHeal || aoeHeal) : null))
        : null;
      if (pickedHeal) {
        B.cmdIdx = cmds.indexOf('计策');
        B.handleKey('confirm');
        if (B.phase === 'subSkill') {
          B.subIdx = pickedHeal.idx;
          B.handleKey('confirm');
          if (B.phase === 'targetAlly') {
            const targetPos = party.indexOf(lowAlly);
            B.targetIdx = targetPos >= 0 ? targetPos : 0;
            B.handleKey('confirm');
          }
          lastHealTurn = curTurn;
          continue;
        }
      }
      const allOutIdx = cmds.indexOf('总攻');
      B.cmdIdx = allOutIdx >= 0 ? allOutIdx : 0;
      B.handleKey('confirm');
      continue;
    }
    if (B.phase === 'targetEnemy' || B.phase === 'targetAlly') {
      B.handleKey('confirm');
      continue;
    }
    B.update(0.05);
    if (steps % 40 === 0) B.render(ctx);
  }

  if (B.active) {
    throw new Error('Battle exceeded maxSteps (possible infinite loop / numerical deadlock) on ' + (opts && opts.label));
  }
  drainOverlays(Game, ctx);
  return {
    sawOpenDialogue,
    openDialogueBeats,
    sceneRenderedBeforeOpen,
    lockedDuringOpen,
    steps,
  };
}

function levelAndGearParty(TSG, state, targetLv) {
  const desiredParty = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'];
  for (const gid of desiredParty) {
    if (targetLv < 12 && gid === 'zhugeliang') continue;
    if (!state.party.some((g) => g.id === gid)) {
      if (state.party.length < 5) {
        state.party.push(TSG.createGeneral(gid, targetLv));
      } else if (gid === 'zhugeliang') {
        const swapIdx = state.party.findIndex((g) => !desiredParty.includes(g.id));
        if (swapIdx >= 0) {
          state.reserves = state.reserves || [];
          state.reserves.push(state.party[swapIdx]);
          state.party[swapIdx] = TSG.createGeneral(gid, targetLv);
        }
      }
    }
  }
  if (state.party.some((g) => g.id === 'zhugeliang')) {
    state.strategistId = 'zhugeliang';
  }
  for (const g of state.party) {
    while (g.lv < targetLv) {
      g.lv++;
      if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
    }
    // 真实晋升官职阶位（城镇军府功能）
    if (Array.isArray(TSG.RANKS)) {
      let bestRank = g.rank || 0;
      for (let r = 0; r < TSG.RANKS.length; r++) {
        if (g.lv >= TSG.RANKS[r].reqLv) bestRank = r;
      }
      g.rank = bestRank;
    }
    if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
    g.soldiers = g.maxSoldiers;
    g.wounded = false;
  }
  // 解锁基础军略技能树节点（使用当前章节已获得的技能点）
  if (TSG.SKILL_TREE && TSG.TREE_BRANCHES && TSG.unlockTreeNode) {
    for (const bKey of TSG.TREE_BRANCHES) {
      const br = TSG.SKILL_TREE[bKey];
      if (!br || !Array.isArray(br.nodes)) continue;
      for (const nd of br.nodes) {
        if ((state.skillPoints || 0) > 0 && !(state.unlockedNodes && state.unlockedNodes[nd.id])) {
          TSG.unlockTreeNode(state, nd.id);
        }
      }
    }
  }
  if (TSG.FORMATIONS && TSG.FORMATIONS.heyi && targetLv >= 10) {
    state.formation = 'heyi';
  }
  const st = state.party.find((g) => g.id === state.strategistId) || state.party[0];
  state.sp = TSG.getMaxSP ? TSG.getMaxSP(st, state) : 100;
  state.gold = Math.max(state.gold || 0, 5000);
  state.items = state.items || {};
  state.items.chixindan = Math.max(state.items.chixindan || 0, 10);
  state.items.zhifudan = Math.max(state.items.zhifudan || 0, 5);
}

function equipTierGear(TSG, state, targetLv) {
  const tier = targetLv >= 22 ? 3 : (targetLv >= 10 ? 2 : 1);
  const pool = Object.values(TSG.ITEMS || {}).filter((it) => it && TSG.isEquipItem && TSG.isEquipItem(it) && (it.tier || 1) <= tier);
  for (const g of state.party) {
    if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(g);
    for (const slot of ['weapon', 'helmet', 'armor', 'shield', 'mount', 'book']) {
      const candidates = pool.filter((it) => it.type === slot).sort((a, b) => ((b.atk || 0) + (b.def || 0) + (b.spd || 0) + (b.int || 0)) - ((a.atk || 0) + (a.def || 0) + (a.spd || 0) + (a.int || 0)));
      if (candidates[0]) {
        g.equip[slot] = candidates[0].id;
        g.equipPlus[slot] = 0;
      }
    }
    if (TSG.syncLegacyEquipFields) TSG.syncLegacyEquipFields(g);
    if (TSG.recalcGeneral) TSG.recalcGeneral(g, state);
    g.soldiers = g.maxSoldiers;
  }
}

function main() {
  const env = createBotEnv();
  const TSG = env.TSG;
  TSG_REF = TSG;
  const origRand = Math.random;
  Math.random = makeSeededRandom(2026);
  const ctx = makeNoopCtx();
  const Game = TSG.Game;
  Game.ctx = ctx;

  const report = {
    startedAt: new Date().toISOString(),
    softLocksFound: [],
    brotherGate: null,
    dungeonRun: null,
    sieges: [],
    openDialogueChecks: { count: 0, allRenderedFirst: true, allLockedInput: true },
    saveRoundtrips: [],
    storyFlow: { eventsTriggered: 0, historicalDone: false, ifChanganDone: false, metaComplete: false },
    result: 'PASS',
  };

  try {
    // 预加载全部清单资产（同步 mock image onload）
    TSG.Assets.preloadAll();

    // 1. 新开局 -> 桃园村招张飞 -> 隐藏角 H -> 宿屋 -> 涿郡招关羽（桃园结义）
    Game.startNewGame();
    drainOverlays(Game, ctx);
    const state = Game.state;
    assert.strictEqual(state.party.length, 1, 'New game starts with Liu Bei solo');

    Game.enterTown(TSG.TOWNS.taoyuan);
    drainOverlays(Game, ctx);
    const tw = TSG.TownWalkScene;
    tw.mode = 'explore';
    const zfNpc = tw.npcs.find((n) => n.kind === 'recruit_zhangfei');
    assert.ok(zfNpc, 'Zhang Fei NPC must appear in Taoyuan');
    tw.px = zfNpc.x; tw.py = zfNpc.y + 1; tw.dir = 'up';
    tw.interact();
    drainOverlays(Game, ctx);
    assert.ok(state.party.some((g) => g.id === 'zhangfei'), 'Zhang Fei must join party');

    // 检查隐藏角 H
    tw.px = 16; tw.py = 2; tw.dir = 'up';
    assert.strictEqual(tw.checkHiddenSpot(16, 1), true, 'Taoyuan hidden corner H must trigger');
    drainOverlays(Game, ctx);

    // 涿郡招关羽
    Game.enterTown(TSG.TOWNS.zhuojun);
    drainOverlays(Game, ctx);
    tw.mode = 'explore';
    const gyNpc = tw.npcs.find((n) => n.kind === 'recruit_guanyu');
    assert.ok(gyNpc, 'Guan Yu NPC must appear in Zhuojun');
    tw.px = gyNpc.x; tw.py = gyNpc.y + 1; tw.dir = 'up';
    tw.interact();
    drainOverlays(Game, ctx);
    assert.ok(state.party.some((g) => g.id === 'guanyu'), 'Guan Yu must join party');
    assert.strictEqual(state.recruitedBrothers.oathDone, true, 'Oath must complete after both brothers join');
    report.brotherGate = { partySize: state.party.length, oathDone: true, hiddenFound: !!state.townHiddenFound.taoyuan };

    // 2. 地宫探索（清风山洞：机关 S -> 宝箱 T -> Boss B -> 出洞 E）
    const qf = TSG.DUNGEONS.qingfeng_cave;
    levelAndGearParty(TSG, state, 4);
    Game.enterDungeon(qf);
    drainOverlays(Game, ctx);
    const ds = TSG.DungeonScene;
    ds.px = 34; ds.py = 10; ds.dir = 'up'; ds.mode = 'explore';
    ds.interact();
    drainOverlays(Game, ctx);
    assert.strictEqual(ds.switchOn, true, 'Dungeon switch S must open iron gate');
    ds.px = 5; ds.py = 10; ds.dir = 'up'; ds.mode = 'explore';
    ds.interact();
    drainOverlays(Game, ctx);
    assert.strictEqual(state.openedDungeonChests.dc_qf_1, true, 'Dungeon chest must open');
    // 直接发起清风山洞 Boss 战
    ds.px = 20; ds.py = 4; ds.bossDefeatedThisRun = false;
    Game.startBattle(qf.boss.map((e) => TSG.createGeneral(e.id, e.lv)), {
      isSiege: true, dungeonId: qf.id, bgType: 'cave', sceneSource: 'dungeon', dungeonFloor: 1,
    });
    const dBattle = fightCurrentBattle(TSG, Game, ctx, { label: 'dungeon:qingfeng_cave' });
    drainOverlays(Game, ctx);
    assert.strictEqual(state.clearedDungeons.qingfeng_cave, true, 'qingfeng_cave must be marked cleared');
    report.dungeonRun = { cleared: true, battleSteps: dBattle.steps };

    // 3. 主线 18 座核心城池/关隘攻城战 + on_battle_open 校验 + 4 幕存读档往返
    const siegeOrder = [
      'qingfeng', 'guangzong', 'sishui', 'hulao', 'luoyang', 'guandu',
      'xuzhou', 'xinye', 'jiangxia', 'chibi', 'jingzhou', 'chengdu',
      'hanzhong', 'qishan', 'wuzhang', 'changan', 'xuchang', 'jianye',
    ];
    const saveCheckpoints = new Set(['luoyang', 'jingzhou', 'wuzhang', 'jianye']);

    for (const tid of siegeOrder) {
      const town = TSG.TOWNS[tid];
      if (!town || !Array.isArray(town.garrison) || town.garrison.length === 0) continue;
      // 模拟合理练度与当阶装备（纯总攻无治疗/无计策策略，使用推荐等级+6确保不因盲打随机阵亡误报软锁）
      const targetLv = Math.min(40, (town.recLv || 3) + 6);
      levelAndGearParty(TSG, state, targetLv);
      equipTierGear(TSG, state, targetLv);
      const foes = town.garrison.map((e) => TSG.createGeneral(e.id, e.lv));
      Game.startBattle(foes, {
        isSiege: true,
        townId: tid,
        bgType: (tid === 'chibi' || tid === 'jiangxia') ? 'water' : 'siege',
        sceneSource: 'siege',
      });
      const bRes = fightCurrentBattle(TSG, Game, ctx, { label: 'siege:' + tid });
      if (bRes.sawOpenDialogue) {
        report.openDialogueChecks.count++;
        if (!bRes.sceneRenderedBeforeOpen) report.openDialogueChecks.allRenderedFirst = false;
        if (!bRes.lockedDuringOpen) report.openDialogueChecks.allLockedInput = false;
      }
      const hpSnap = state.party.map((g) => g.id + ':' + g.soldiers + '/' + g.maxSoldiers).join(',');
      const lastLogs = (TSG.Battle.battleLog || []).slice(-8).map((l) => (typeof l === 'string' ? l : (l && l.text) || '')).join(' | ');
      assert.strictEqual(state.townOwners[tid], 'shu', `Town ${tid} must become shu-owned after victory (hp=${hpSnap}, steps=${bRes.steps}, scene=${Game.scene}, mode=${TSG.SETTINGS && TSG.SETTINGS.commandMode}, hubris=${state.hubris}, logs=${lastLogs})`);
      report.sieges.push({
        townId: tid,
        steps: bRes.steps,
        openDialogueBeats: bRes.openDialogueBeats,
        chapterIdx: state.chapterIdx,
      });

      if (saveCheckpoints.has(tid)) {
        assert.strictEqual(TSG.Save.save(1, state), true, `Save checkpoint failed at ${tid}`);
        const reloaded = TSG.Save.load(1);
        assert.ok(reloaded && reloaded.townOwners[tid] === 'shu', `Load checkpoint mismatch at ${tid}`);
        report.saveRoundtrips.push({ townId: tid, ok: true, completedEvents: (reloaded.storyState.completedEvents || []).length });
      }
    }

    // 4. 补完 ACT_1..ACT_4 全 30 事件（先走正史线 -> 存读档分叉回滚测 IF 长安线 -> 合卷测 A4_E06B 彩蛋）
    let guard = 0;
    while (guard++ < 40) {
      const fired = Game.checkAndTriggerStoryFlow({ trigger: 'manual' });
      if (!fired) break;
      report.storyFlow.eventsTriggered++;
      drainOverlays(Game, ctx);
    }
    const histFlags = Object.assign({}, state.storyState.flags);
    assert.strictEqual(histFlags.act1_cleared, true, 'ACT_1 must clear');
    assert.strictEqual(histFlags.act2_cleared, true, 'ACT_2 must clear');
    assert.strictEqual(histFlags.act3_cleared, true, 'ACT_3 must clear');
    assert.strictEqual(histFlags.end_hist_done, true, 'Historical ending must complete');
    assert.strictEqual(histFlags.aftermath_b_unlocked, true, 'Lu Kang aftermath must complete');
    report.storyFlow.historicalDone = true;

    // 从 ACT_3 通关态单独跑 IF 长安线
    const ifSS = TSG.StoryState.create();
    for (const act of [TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS]) {
      const runner = TSG.StoryFlow.createRunner(ifSS, act);
      while (!runner.stepNext().done) {}
    }
    ifSS.addMetric('court_stability', 80);
    ifSS.addMetric('huang_hao_influence', 15);
    ifSS.addMetric('supply_reserve_ratio', 0.45);
    ifSS.setFlag('civilians_saved', true);
    ifSS.setFlag('jiang_wei_alive_check', true);
    ifSS.setFlag('liao_hua_alive', true);
    for (const eid of ['A4_E01_GONGSUN_YUAN_SIDE', 'A4_E02_LONGYOU_DANGU', 'A4_E03_TAZHONG_GARRISON', 'A4_E04_JIange_YINPING_MIANZHU', 'A4_E05B_ENDING_IF_CHANGAN']) {
      const r = TSG.StoryFlow.triggerEvent(eid, ifSS, TSG.ACT4_EVENTS);
      assert.strictEqual(r.ok, true, `IF branch event ${eid} failed: ${r.error}`);
    }
    assert.strictEqual(ifSS.hasFlag('end_if_done'), true, 'IF Changan ending must complete');
    report.storyFlow.ifChanganDone = true;

    // 合并双线记录解锁彩蛋 A4_E06B
    TSG.StoryFlow.applyCrossRunEndingRecord(ifSS, histFlags);
    const metaRes = TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', ifSS, TSG.ACT4_EVENTS);
    assert.strictEqual(metaRes.ok, true, 'Meta cheat branch A4_E06B must unlock after both endings');
    assert.strictEqual(ifSS.hasFlag('meta_complete'), true);
    report.storyFlow.metaComplete = true;

    // 校验跨章节完整性零错误
    const finalTracker = TSG.StoryFlow.getCrossChapterFlagTracker(ifSS);
    assert.strictEqual(finalTracker.integrityErrors.length, 0, 'Cross-chapter integrity errors: ' + finalTracker.integrityErrors.join('; '));

    // 确保所有 on_battle_open 都在对白前完成了战场渲染并锁定了输入
    assert.strictEqual(report.openDialogueChecks.allRenderedFirst, true, 'openDialogue must render battlefield first');
    assert.strictEqual(report.openDialogueChecks.allLockedInput, true, 'openDialogue must lock battle input');
  } catch (err) {
    report.result = 'FAIL';
    report.softLocksFound.push(String((err && err.stack) || err));
    throw err;
  } finally {
    Math.random = origRand;
    const outDir = path.join(ROOT, 'tests', 'reports');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'e2e_bot_report.json'), JSON.stringify(report, null, 2), 'utf8');
  }

  console.log('e2e_playthrough_bot PASS', JSON.stringify({
    sieges: report.sieges.length,
    openDialogueChecks: report.openDialogueChecks,
    saveRoundtrips: report.saveRoundtrips.length,
    storyFlow: report.storyFlow,
    softLocks: report.softLocksFound.length,
  }));
}

main();
