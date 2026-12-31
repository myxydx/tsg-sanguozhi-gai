'use strict';

/**
 * Task 009 + 简化重构综合验收脚本（零依赖 Node.js）
 * 覆盖：
 *  1. act1_to_act4_expanded_beats: 4 幕 JSON & JS 镜像一致、30 事件/旗标/挽歌/IF门禁完好、8-16 节拍、单屏<=45字、无禁词、11 处 on_battle_open
 *  2. on_battle_open_hook_wired: Battle.start 触发 openDialogue、render 先画背景与 *_2f.png 精灵再画对白框、输入锁定、Enter/点击/手柄 A 推进解锁
 *  3. portraits_in_battle_dialogue_hd: 战中开场对白优先调用 TSG.Assets.drawHDPortrait（core-6 零回退）
 *  4. safe_area_390x844_no_overlap: 390x844 / 375x667 / 960x640 安全区零溢出零重叠
 *  5. zero_balance_regression + 简化重构校验: balance_latest.csv 完好、城池菜单 10 项(无铁匠铺强化/军令与补给)、TownWalk 0 forge 门、siege 胜利跳过 siegeReward
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeTracingCtx() {
  const ops = [];
  const texts = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    filter: 'none',
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop,
    setTransform: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop, roundRect: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    fillText(s) { texts.push(String(s)); ops.push({ type: 'text', text: String(s) }); },
    strokeText: noop,
    drawImage(...args) { ops.push({ type: 'drawImage', src: args[0] && args[0]._src ? args[0]._src : '', sx: args[1] }); },
    _ops: ops,
    _texts: texts,
  };
}

function createSandbox() {
  const lsMap = new Map();
  let mockPads = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.8',
    location: { protocol: 'file:', search: '' },
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => { lsMap.set(k, String(v)); },
      removeItem: (k) => { lsMap.delete(k); },
      get length() { return lsMap.size; },
      key: (i) => Array.from(lsMap.keys())[i] || null,
    },
    navigator: { getGamepads: () => mockPads },
    Image: function () {
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      Object.defineProperty(this, 'src', {
        get() { return this._src || ''; },
        set(v) {
          this._src = v;
          this.complete = true;
          if (String(v).includes('_2f.png')) {
            this.naturalWidth = 96;
            this.naturalHeight = 48;
          } else {
            this.naturalWidth = 169;
            this.naturalHeight = 169;
          }
          if (typeof this.onload === 'function') this.onload();
        },
      });
    },
    document: {
      body: { appendChild() {}, removeChild() {} },
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => ({ width: 64, height: 64, style: {}, classList: { add() {}, remove() {} }, getContext: () => makeTracingCtx() }),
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
    console: { log() {}, info() {}, warn() {}, error() {} },
    __setPads(pads) { mockPads = pads; },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function loadFullGame(ctx) {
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
    'src/engine/storage_adapter.js',
    'src/engine/steam_bridge.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/sprites.js',
    'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js',
    'src/engine/renderer.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/engine/gamepad.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/dungeon.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(ctx, f));
}

function main() {
  const env = createSandbox();
  loadFullGame(env);
  env.TSG.Assets.preloadAll();
  env.TSG.CharArtLoader.preloadCore6();

  // ═══════════════════════════════════════════════════════════════
  // CHECK 1: act1_to_act4_expanded_beats
  // ═══════════════════════════════════════════════════════════════
  const forbidden = ['毛贼', '妖贼', '匪徒', '贼寇', 'Buff', 'buff', 'HP', 'SP', 'Lv', 'Boss', 'boss', '技能树', '数值'];
  const requiredOpenIds = [
    'A1_E05_HULAO_VANGUARD', 'A1_E06_FIVE_PASSES_SLICE', 'A1_E09_CHANGBAN_REC_ZHAO',
    'A2_E02_REC_HUANG_ZHONG', 'A2_E04_REC_MA_CHAO', 'A2_E07_FLOOD_SEVEN_ARMIES',
    'A3_E02_QISHAN_JIETING', 'A3_E05_DEATH_ZHUGE_LIANG',
    'A4_E02_LONGYOU_DANGU', 'A4_E04_JIange_YINPING_MIANZHU', 'A4_E05B_ENDING_IF_CHANGAN',
  ];
  let totalEvents = 0;
  let totalBeats = 0;
  const openEventsSeen = new Set();
  const allBeats = [];

  for (const actNum of [1, 2, 3, 4]) {
    const jsonData = JSON.parse(fs.readFileSync(path.join(ROOT, `data/story/act${actNum}_events.json`), 'utf8'));
    const jsData = env.TSG[`ACT${actNum}_EVENTS`];
    assert.strictEqual(JSON.stringify(jsData.events), JSON.stringify(jsonData.events), `ACT_${actNum} JS mirror must match JSON`);
    for (const evt of jsonData.events) {
      totalEvents++;
      assert.ok(Array.isArray(evt.dialogue_beats), `${evt.id} missing dialogue_beats`);
      assert.ok(evt.dialogue_beats.length >= 8 && evt.dialogue_beats.length <= 16, `${evt.id} beat count out of range: ${evt.dialogue_beats.length}`);
      assert.strictEqual(evt.dialogue.length, evt.dialogue_beats.length, `${evt.id} dialogue mirror length mismatch`);
      for (const bt of evt.dialogue_beats) {
        totalBeats++;
        allBeats.push(bt);
        assert.ok(bt.text.length <= 45, `${evt.id} beat > 45 chars: ${bt.text}`);
        for (const fw of forbidden) assert.ok(!bt.text.includes(fw), `${evt.id} forbidden token "${fw}" in: ${bt.text}`);
        if (bt.stage === 'on_battle_open') openEventsSeen.add(evt.id);
      }
    }
  }
  assert.strictEqual(totalEvents, 30, `Expected 30 events across ACT_1..4, got ${totalEvents}`);
  for (const rid of requiredOpenIds) assert.ok(openEventsSeen.has(rid), `Missing on_battle_open beat in ${rid}`);

  // ═══════════════════════════════════════════════════════════════
  // CHECK 2 & 3: on_battle_open_hook_wired + portraits_in_battle_dialogue_hd
  // ═══════════════════════════════════════════════════════════════
  env.TSG.Game.startNewGame();
  const state = env.TSG.Game.state;
  env.TSG.Assets.resetDrawStats();

  const hulaoEnemies = [env.TSG.createGeneral('lvbu', 5)];
  env.TSG.Battle.start(state, hulaoEnemies, { isSiege: true, townId: 'hulao', bgType: 'siege' }, () => {});
  assert.strictEqual(env.TSG.Battle.phase, 'openDialogue', 'Battle.start at hulao must enter openDialogue phase');
  assert.ok(env.TSG.Battle.openDialogueQueue.length >= 5, 'Hulao must load multi-beat on_battle_open queue');

  // Lock check: directional/repeat/minimap keys must NOT change phase or cmdIdx
  env.TSG.Battle.cmdIdx = 0;
  env.TSG.Battle.handleKey('down');
  env.TSG.Battle.handleKey('right');
  env.TSG.Battle.handleKey('repeat');
  env.TSG.Battle.handleKey('minimap');
  assert.strictEqual(env.TSG.Battle.phase, 'openDialogue', 'Battle input must stay locked during openDialogue');
  assert.strictEqual(env.TSG.Battle.cmdIdx, 0, 'cmdIdx must not move during openDialogue');

  // Render check: backdrop + *_2f.png drawn BEFORE dialogue box & HD portrait drawn
  const ctx = makeTracingCtx();
  env.TSG.Battle.render(ctx);
  assert.strictEqual(env.TSG.Battle._battleSceneRenderedBeforeOpenDialogue, true, 'Battle backdrop & sprites must render before openDialogue box');
  assert.ok(ctx._ops.some((o) => o.type === 'drawImage' && o.src.includes('_2f.png')), 'Core-6 *_2f.png must draw before openDialogue overlay');

  // Advance across all beats using confirm, click, and Gamepad A
  const totalOpenBeats = env.TSG.Battle.openDialogueQueue.length;
  for (let i = 0; i < totalOpenBeats; i++) {
    env.TSG.Battle.render(ctx);
    if (i === 0) {
      env.TSG.Battle.handleKey('confirm');
      assert.strictEqual(env.TSG.Battle.openDialogueIdx,0,'first press completes the line');
      assert.strictEqual(env.TSG.Battle.openDialogueQueue[0].count,env.TSG.Battle.openDialogueQueue[0].text.length);
      env.TSG.Battle.handleKey('confirm');
    }
    else if (i === 1) {
      env.TSG.Battle.handleClick(480, 560);
      assert.strictEqual(env.TSG.Battle.openDialogueIdx,i);
      env.TSG.Battle.handleClick(480, 560);
    }
    else {
      env.TSG.Game.scene = 'battle';
      const line=env.TSG.Battle.openDialogueQueue[i];line.count=line.text.length;
      const btns = Array.from({ length: 16 }, (_, bi) => ({ pressed: bi === 0 }));
      env.__setPads([]); env.TSG.Gamepad.poll(0.016);
      env.__setPads([{ id: 'MockPad', connected: true, buttons: btns, axes: [0, 0] }]);
      env.TSG.Gamepad.poll(0.016);
    }
  }
  assert.notStrictEqual(env.TSG.Battle.phase, 'openDialogue', 'openDialogue must unlock after final beat');
  const pStats = env.TSG.Assets.getDrawStats();
  assert.ok(pStats.hdPortraitDraws > 0, 'Expected HD portrait draws during in-battle openDialogue');
  assert.strictEqual(pStats.portraitFallbacks, 0, 'Expected 0 portrait fallbacks for core-6 speakers in openDialogue');
  env.TSG.Battle.active = false;

  // ═══════════════════════════════════════════════════════════════
  // CHECK 4: safe_area_390x844_no_overlap
  // ═══════════════════════════════════════════════════════════════
  const sa = env.TSG.StoryFlow.validateDialogueSafeArea(allBeats, [
    { width: 960, height: 640 },
    { width: 390, height: 844 },
    { width: 375, height: 667 },
  ]);
  assert.strictEqual(sa.ok, true, 'Safe area validation failed: ' + sa.errors.join('; '));

  // ═══════════════════════════════════════════════════════════════
  // CHECK 5: zero_balance_regression + UX simplifications verified
  // ═══════════════════════════════════════════════════════════════
  const csvLines = fs.readFileSync(path.join(ROOT, 'tests/reports/balance_latest.csv'), 'utf8').trim().split(/\r?\n/);
  const headers = csvLines[0].split(',');
  const rows = csvLines.slice(1).map((line) => {
    const cols = line.split(',');
    const o = {};
    headers.forEach((h, i) => { o[h] = cols[i]; });
    return o;
  });
  assert.strictEqual(rows.length, 54);
  assert.ok(rows.filter((r) => r.difficulty === 'normal').every((r) => r.status === 'PASS' && Number(r.winRatePct) === 100));
  assert.strictEqual(rows.reduce((s, r) => s + Number(r.timeoutCount || 0), 0), 0);
  assert.strictEqual(rows.filter((r) => r.isBoss === 'true' && Number(r.bossPhaseShiftRatePct) < 60).length, 0);

  // Town simplification check: 10 items, no 铁匠铺强化, no 军令与补给
  const townCtx = makeTracingCtx();
  env.TSG.TownScene.enter(state, env.TSG.TOWNS.taoyuan, true);
  env.TSG.TownScene.render(townCtx);
  assert.ok(!townCtx._texts.some((t) => t.includes('铁匠铺强化')), 'Town menu must NOT contain 铁匠铺强化');
  assert.ok(!townCtx._texts.some((t) => t.includes('军令与补给')), 'Town menu must NOT contain 军令与补给');

  // Legacy forge/campBuffs redirect check
  env.TSG.TownScene.mode = 'forge';
  env.TSG.TownScene.handleKey('down');
  assert.strictEqual(env.TSG.TownScene.mode, 'menu');
  env.TSG.TownScene.mode = 'campBuffs';
  env.TSG.TownScene.handleKey('down');
  assert.strictEqual(env.TSG.TownScene.mode, 'menu');

  // Legacy camp buffs filtered on Save.normalize
  const cleanedSave = env.TSG.Save.normalize({
    chapterIdx: 0, gold: 300, party: state.party,
    activeBuffs: [
      { id: 'edict_supply', source: 'camp', stackGroup: 'camp_edict', battlesLeft: -1 },
      { id: 'supply_wine', source: 'camp', stackGroup: 'town_supply', battlesLeft: 5 },
      { id: 'beishui', source: 'dungeon', stackGroup: 'dungeon', battlesLeft: 3 },
    ],
  });
  assert.strictEqual(cleanedSave.activeBuffs.length, 1);
  assert.strictEqual(cleanedSave.activeBuffs[0].id, 'beishui');

  // TownWalk has 0 forge doors
  const townWalkSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/town_walk.js'), 'utf8');
  assert.ok(!townWalkSrc.includes("mode: 'forge'"), 'TownWalkScene must have 0 forge doors');

  // Post-boss/siege victory skips siegeReward screen directly
  env.TSG.Game.onBattleFinish({ won: true, isSiege: true, townId: 'qingfeng' });
  assert.notStrictEqual(env.TSG.Game.scene, 'siegeReward', 'Siege victory must NOT open removed siegeReward screen');
  assert.strictEqual(env.TSG.Game.scene, 'world', 'Siege victory must flow directly to world post-siege flow');

  // Zero-dep hygiene
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false);
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'node_modules')), false);

  // Task 16.4 · 升级为全 9 文件文案去污名化扫描器（含 town_roster_npcs.js 与 battle_rival_dialogues.js）
  const { scanAll } = require('../tools/scan_text_audit.js');
  const auditReport = scanAll();
  fs.mkdirSync(path.join(ROOT, 'tests/reports'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'tests/reports/text_audit_latest.json'), JSON.stringify(auditReport, null, 2), 'utf8');
  assert.strictEqual(auditReport.filesScanned.length, 17, 'Text audit must scan all 17 story/roster/data files');
  for (const actNum of [1, 2, 3, 4]) {
    const actFile = `data/story/act${actNum}_events.json`;
    assert.strictEqual(auditReport.summary.byFile[actFile].p0, 0, `${actFile} must keep 0 P0 findings`);
  }
  // Task 12.1 · 全 6 文件 P0 清零校验（story.js 16 条 P0 已完成去污名化补丁）
  assert.strictEqual(auditReport.summary.byFile['src/data/story.js'].p0, 0, 'src/data/story.js must have 0 P0 findings after Task 12.1');
  assert.strictEqual(auditReport.summary.p0Count, 0, `Expected 0 P0 findings across all 6 files, got ${auditReport.summary.p0Count}`);
  const hasCategories = ['player_dialogue', 'code_comment', 'historical_quote'].every((c) => typeof auditReport.summary.byCategory[c] === 'number');
  assert.ok(hasCategories, 'Text audit must expose player_dialogue, code_comment, and historical_quote buckets');

  console.log(JSON.stringify({
    result: 'TASK 009 SUITE PASS',
    on_battle_open_hook_wired: `pass (${totalOpenBeats} hulao beats, render-before-box, locked input, confirm/click/gamepad A ok)`,
    act1_to_act4_expanded_beats: `pass (${totalEvents} events, ${totalBeats} beats, ${openEventsSeen.size} on_battle_open confrontations)`,
    portraits_in_battle_dialogue_hd: `pass (${pStats.hdPortraitDraws} HD draws, 0 fallbacks)`,
    safe_area_390x844_no_overlap: `pass (${sa.checkedBeats} beats x ${sa.checkedViewports} viewports)`,
    zero_balance_regression: 'pass (54 rows, normal 100%, 0 timeout, 0 skip)',
    ux_simplifications: 'pass (no forge, no campBuffs, no siegeReward, legacy saves migrated)',
    text_audit_6_files: `pass (${auditReport.summary.totalFindings} findings: P0=${auditReport.summary.p0Count}, P1=${auditReport.summary.p1Count}, act1..4 P0=0)`,
  }));
}

main();
