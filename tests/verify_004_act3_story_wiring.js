'use strict';

/**
 * Task 004 综合无头验收脚本（零依赖 Node.js vm）
 * 覆盖：
 *  1. zhang_fei_epitaph_finalized: A2_E09 张飞终稿三段式挽歌、移除 patch_pending_epitaph、ACT_2 零警告
 *  2. zhao_yun_death_protocol_finalized: A3_E03 赵云终稿诀别三件套、A3_E05 诸葛亮五丈原挽歌、390x844/375x667/960x640 安全区零重叠
 *  3. act3_story_wired: acts.json(ACT_1/2/3 ready, ACT_4 placeholder)、ACT_2 -> ACT_3(act2_cleared) 衔接、5 事件顺序、supply_limit 与 act3_cleared
 *  4. act3_city_biomes_mapped: nanzhong/qishan/jieting/chencang/wuzhang 生态映射 & live Sprites.drawBattle 解析 *_2f 精灵表
 *  5. save_restore_mid_act3: ACT_3 中途(A3_E03 后)序列化/读档恢复并推进至 act3_cleared，全部 8 declared_flags 持久化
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
  const colors = new Set();
  const texts = [];
  const drawCalls = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    set fillStyle(v) { colors.add(String(v)); this._fs = v; },
    get fillStyle() { return this._fs; },
    set strokeStyle(v) { colors.add(String(v)); this._ss = v; },
    get strokeStyle() { return this._ss; },
    save: noop, restore: noop, translate: noop, scale: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop,
    fillText(s) { texts.push(String(s)); },
    strokeText: noop,
    drawImage(...args) { drawCalls.push(args); },
    _colors: colors,
    _texts: texts,
    _drawCalls: drawCalls,
  };
}

const sandbox = {
  window: null,
  TSG: {},
  Image: function () {
    this.complete = false;
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    Object.defineProperty(this, 'src', {
      get() { return this._src || ''; },
      set(v) {
        this._src = v;
        if (String(v).endsWith('_2f.png')) {
          this.complete = true;
          this.naturalWidth = 96;
          this.naturalHeight = 48;
          if (typeof this.onload === 'function') this.onload();
        } else if (typeof this.onerror === 'function') {
          this.onerror();
        }
      },
    });
  },
  document: { getElementById: () => null, createElement: () => ({ width: 40, height: 40, getContext: () => makeTracingCtx() }) },
  Date: { now: () => 400 },
  console,
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

loadInto(ctx, 'src/config.js');
loadInto(ctx, 'src/data/generals.js');
loadInto(ctx, 'src/data/roster_ext.js');
loadInto(ctx, 'src/data/maps.js');
loadInto(ctx, 'src/engine/story_state.js');
loadInto(ctx, 'src/engine/save.js');
loadInto(ctx, 'src/data/act1_events.js');
loadInto(ctx, 'src/data/act2_events.js');
loadInto(ctx, 'src/data/act3_events.js');
loadInto(ctx, 'src/engine/story_flow.js');
loadInto(ctx, 'src/engine/assets.js');
loadInto(ctx, 'src/engine/sprites.js');
loadInto(ctx, 'src/engine/char_art_loader.js');

const TSG = sandbox.TSG;

// ═══════════════════════════════════════════════════════════════
// CHECK 1: zhang_fei_epitaph_finalized + ACT_2 zero pending warnings
// ═══════════════════════════════════════════════════════════════
const act2Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act2_events.json'), 'utf8'));
assert.strictEqual(JSON.stringify(act2Disk), JSON.stringify(TSG.ACT2_EVENTS), 'act2_events.json must match TSG.ACT2_EVENTS');

const zfEvt = TSG.StoryFlow.getEventById('A2_E09_DEATH_ZHANG_FEI', TSG.ACT2_EVENTS);
assert.ok(zfEvt && zfEvt.epitaph_status === 'finalized', 'A2_E09 must be finalized');
assert.strictEqual(zfEvt.epitaph_card.epitaph_status, 'finalized');
assert.strictEqual(zfEvt.epitaph_card.patch_pending_epitaph, undefined);
assert.strictEqual(zfEvt.epitaph_card.gallery_flag, 'epitaph_zhang_fei_unlocked');
assert.ok(zfEvt.epitaph_card.farewell.includes('丈八蛇矛'));
assert.ok(zfEvt.epitaph_card.epitaph.includes('独余昭烈一人'));
assert.ok(!JSON.stringify(act2Disk).includes('patch_pending_epitaph'), 'ACT_2 JSON must not retain patch_pending_epitaph');

const act2Val = TSG.StoryFlow.validateAct(TSG.ACT2_EVENTS);
assert.strictEqual(act2Val.ok, true, `ACT_2 validator failed: ${JSON.stringify(act2Val.errors)}`);
assert.strictEqual(act2Val.pendingPatches.length, 0, 'ACT_2 must have 0 pendingPatches');
assert.strictEqual(act2Val.warnings.length, 0, 'ACT_2 must have 0 warnings');

// ═══════════════════════════════════════════════════════════════
// CHECK 2: act3_story_wired & ACT_2 -> ACT_3 transition
// ═══════════════════════════════════════════════════════════════
const actsDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/acts.json'), 'utf8'));
const act3Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act3_events.json'), 'utf8'));
assert.strictEqual(JSON.stringify(actsDisk), JSON.stringify(TSG.ACTS_INDEX), 'acts.json must match TSG.ACTS_INDEX');
assert.strictEqual(JSON.stringify(act3Disk), JSON.stringify(TSG.ACT3_EVENTS), 'act3_events.json must match TSG.ACT3_EVENTS');

assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_1').status, 'ready');
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_2').status, 'ready');
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_3').status, 'ready');
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_3').event_count, 5);
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_4').status, 'placeholder');

const expectedAct3Ids = [
  'A3_E01_NANZHONG_PACIFY',
  'A3_E02_QISHAN_JIETING',
  'A3_E03_DEATH_ZHAO_YUN',
  'A3_E04_SUPPLY_LIMIT_SWITCH',
  'A3_E05_DEATH_ZHUGE_LIANG',
];
assert.strictEqual(JSON.stringify(act3Disk.events.map(e => e.id)), JSON.stringify(expectedAct3Ids));
assert.strictEqual(TSG.StoryFlow.getEventById('A3_E04_SUPPLY_LIMIT_SWITCH', TSG.ACT3_EVENTS).mechanic_tag, 'supply_limit');

// Run ACT_1 -> ACT_2, verifying ACT_3 stays gated until act2_cleared
const ss = TSG.StoryState.create();
const r1 = TSG.StoryFlow.createRunner(ss, TSG.ACT1_EVENTS);
while (!r1.stepNext().done) {}
assert.strictEqual(TSG.StoryFlow.getActiveActId(ss), 'ACT_2');
assert.strictEqual(TSG.StoryFlow.triggerEvent('A3_E01_NANZHONG_PACIFY', ss, TSG.ACT3_EVENTS).ok, false, 'ACT_3 must stay gated until act2_cleared');

const r2 = TSG.StoryFlow.createRunner(ss, TSG.ACT2_EVENTS);
while (!r2.stepNext().done) {}
assert.strictEqual(ss.hasFlag('act2_cleared'), true);
assert.strictEqual(ss.hasFlag('epitaph_zhang_fei_unlocked'), true);
assert.strictEqual(TSG.StoryFlow.getActiveActId(ss), 'ACT_3', 'Active act must switch to ACT_3 after act2_cleared');

// ═══════════════════════════════════════════════════════════════
// CHECK 3: zhao_yun_death_protocol_finalized + safe-area rendering
// ═══════════════════════════════════════════════════════════════
const act3Val = TSG.StoryFlow.validateAct(TSG.ACT3_EVENTS);
assert.strictEqual(act3Val.ok, true, `ACT_3 validator failed: ${JSON.stringify(act3Val.errors)}`);
assert.strictEqual(act3Val.checkedCount, 2, 'ACT_3 must validate Zhao Yun + Zhuge Liang');
assert.strictEqual(act3Val.pendingPatches.length, 0, 'ACT_3 must have 0 pendingPatches');
assert.strictEqual(act3Val.warnings.length, 0, 'ACT_3 must have 0 warnings');

const zyEvt = TSG.StoryFlow.getEventById('A3_E03_DEATH_ZHAO_YUN', TSG.ACT3_EVENTS);
assert.strictEqual(zyEvt.epitaph_card.epitaph_status, 'finalized');
assert.strictEqual(zyEvt.epitaph_card.gallery_flag, 'epitaph_zhao_yun_unlocked');
assert.ok(zyEvt.epitaph_card.farewell.includes('界桥一诺'));
assert.ok(zyEvt.epitaph_card.epitaph.includes('一生不负民'));

const zlEvt = TSG.StoryFlow.getEventById('A3_E05_DEATH_ZHUGE_LIANG', TSG.ACT3_EVENTS);
assert.strictEqual(zlEvt.epitaph_card.epitaph_status, 'finalized');
assert.strictEqual(zlEvt.epitaph_card.gallery_flag, 'epitaph_zhuge_liang_unlocked');

const safeViewports = [
  { W: 390, H: 844, safeArea: { top: 47, bottom: 34, left: 16, right: 16 } },
  { W: 375, H: 667, safeArea: { top: 20, bottom: 16, left: 12, right: 12 } },
  { W: 960, H: 640, safeArea: { top: 24, bottom: 24, left: 32, right: 32 } },
];
for (const vp of safeViewports) {
  for (const card of [zfEvt.epitaph_card, zyEvt.epitaph_card, zlEvt.epitaph_card]) {
    const ec = makeTracingCtx();
    assert.strictEqual(TSG.StoryFlow.renderEpitaphCard(ec, vp.W, vp.H, card, { safeArea: vp.safeArea }), true);
    const layout = TSG.StoryFlow.lastEpitaphLayout;
    assert.ok(layout && layout.withinSafeArea === true, `${card.id} overflowed safe area on ${vp.W}x${vp.H}`);
    assert.strictEqual(layout.isPendingPatch, false);
    assert.ok(ec._colors.has('#0E0D0C') && ec._colors.has('#E6DEC8'));
    for (let i = 1; i < layout.linesDrawn.length; i++) {
      assert.ok(layout.linesDrawn[i].y > layout.linesDrawn[i - 1].y, `Line overlap in ${card.id} on ${vp.W}x${vp.H}`);
    }
    assert.ok(layout.linesDrawn[layout.linesDrawn.length - 1].y <= vp.H - vp.safeArea.bottom);
  }
}

// ═══════════════════════════════════════════════════════════════
// CHECK 4: save_restore_mid_act3 (stop after A3_E03, round-trip, finish)
// ═══════════════════════════════════════════════════════════════
const r3 = TSG.StoryFlow.createRunner(ss, TSG.ACT3_EVENTS);
for (let i = 0; i < 3; i++) {
  const step = r3.stepNext();
  assert.strictEqual(step.ok, true, `ACT_3 step ${i} failed: ${JSON.stringify(step)}`);
}
assert.strictEqual(r3.completedEvents[2], 'A3_E03_DEATH_ZHAO_YUN');
assert.strictEqual(ss.hasFlag('nanzhong_stable'), true);
assert.strictEqual(ss.hasFlag('jieting_lost'), true);
assert.strictEqual(ss.hasFlag('dead_zhao_yun'), true);
assert.strictEqual(ss.hasFlag('epitaph_zhao_yun_unlocked'), true);

const midSaveJson = JSON.stringify(TSG.Save.normalize({ chapterIdx: 7, gold: 2400, party: [], storyState: ss.toPlain() }));
const restoredSave = TSG.Save.normalize(JSON.parse(midSaveJson));
const ssMid = TSG.StoryState.deserialize(restoredSave.storyState);
assert.strictEqual(ssMid.hasFlag('epitaph_zhao_yun_unlocked'), true);
assert.strictEqual(ssMid.hasFlag('epitaph_zhang_fei_unlocked'), true);
assert.strictEqual(ssMid.epitaph_gallery.length, 9, '1 ACT_1 + 7 ACT_2 + Zhao Yun = 9 epitaphs mid-ACT_3');

const r3b = TSG.StoryFlow.createRunner(ssMid, TSG.ACT3_EVENTS);
while (!r3b.stepNext().done) {}
assert.strictEqual(r3b.completedEvents.length, 2, 'Resumed ACT_3 must run A3_E04 and A3_E05');
for (const f of TSG.ACT3_EVENTS.declared_flags) {
  assert.strictEqual(ssMid.hasFlag(f), true, `ACT_3 flag ${f} must persist`);
}
assert.strictEqual(ssMid.epitaph_gallery.length, 10, '1 ACT_1 + 7 ACT_2 + 2 ACT_3 = 10 total epitaphs');

// ═══════════════════════════════════════════════════════════════
// CHECK 5: act3_city_biomes_mapped & live drawBattle *_2f wiring
// ═══════════════════════════════════════════════════════════════
const expectedAct3Biomes = {
  nanzhong: 'nanzhong_mist',
  qishan: 'shu_mountain',
  jieting: 'shu_mountain',
  chencang: 'north_plains',
  wuzhang: 'shu_mountain',
};
for (const [cityId, exp] of Object.entries(expectedAct3Biomes)) {
  assert.strictEqual(TSG.getTownBiome({ id: cityId }), exp, `City ${cityId} expected ${exp}`);
}

// Verify live Sprites.drawBattle resolves core-6 *_2f sheets from MANIFEST.battle
const btCtx = makeTracingCtx();
for (const legId of ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang']) {
  // Prime cache via TSG.Assets.get('battle', legId + '_2f')
  const img = TSG.Assets.get('battle', legId + '_2f');
  assert.ok(img && img.naturalWidth === 96 && img.naturalHeight === 48, `${legId}_2f must load 96x48`);
  const before = btCtx._drawCalls.length;
  TSG.Sprites.drawBattle(btCtx, { id: legId, weaponType: 'sword' }, 0, 10, 20, 2, false, false, 'idle');
  TSG.Sprites.drawBattle(btCtx, { id: legId, weaponType: 'sword' }, 2, 10, 20, 2, false, false, 'attack');
  assert.strictEqual(btCtx._drawCalls[before][1], 0, `${legId} idle slice sx=0`);
  assert.strictEqual(btCtx._drawCalls[before + 1][1], 48, `${legId} attack slice sx=48`);
}

// Zero fetch() / zero getImageData() in Task 004 files
for (const rel of ['src/data/act3_events.js', 'src/engine/story_flow.js', 'src/engine/sprites.js']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
  assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
}

console.log(JSON.stringify({
  result: 'TASK 004 SUITE PASS',
  zhang_fei_epitaph_finalized: 'pass',
  zhao_yun_death_protocol_finalized: 'pass',
  act3_story_wired: 'pass',
  act3_city_biomes_mapped: 'pass',
  save_restore_mid_act3: 'pass',
  live_core6_2f_drawbattle: 'pass',
  act2_pending_patches: act2Val.pendingPatches.length,
  act3_pending_patches: act3Val.pendingPatches.length,
  epitaph_gallery_total: ssMid.epitaph_gallery.length,
  cities_verified: Object.keys(expectedAct3Biomes).length,
}));
