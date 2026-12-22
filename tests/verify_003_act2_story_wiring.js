'use strict';

/**
 * Task 003 综合无头验收脚本（零依赖 Node.js vm）
 * 覆盖：
 *  1. act2_story_wired: acts.json/act2_events.json 一致性、10 项必选事件、ACT_1 -> ACT_2 衔接(act1_cleared)、rising_water 与北塞切镜
 *  2. death_protocol_3part_rendered: 校验器标注 A2_E09 patch_pending_epitaph 不崩、390x844 与 375x667 安全区多行不重叠渲染
 *  3. act2_city_biomes_mapped: 长沙/江陵/樊城/白帝/葭萌/成都/汉中生态映射、核心 6 将 2 帧精灵复用与新武将静默回退
 *  4. save_restore_mid_act2: ACT_2 中途(A2_E05 后)序列化/读档恢复并推进至 act2_cleared，全部 flags 与 patch_pending_epitaph 持久化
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
    drawImage: noop,
    _colors: colors,
    _texts: texts,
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
        if (typeof this.onerror === 'function') this.onerror();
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
loadInto(ctx, 'src/engine/story_flow.js');
loadInto(ctx, 'src/engine/assets.js');
loadInto(ctx, 'src/engine/char_art_loader.js');

const TSG = sandbox.TSG;
TSG.Sprites = {
  portraitCalls: [],
  battleCalls: [],
  drawPortrait(c, u) { this.portraitCalls.push(u.id); },
  drawBattle(c, u, frame, x, y, sc, flipX, flash, state) { this.battleCalls.push({ id: u.id, frame, state }); },
};

// ═══════════════════════════════════════════════════════════════
// CHECK 1: act2_story_wired + ACT_1 -> ACT_2 transition
// ═══════════════════════════════════════════════════════════════
const actsDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/acts.json'), 'utf8'));
const act1Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act1_events.json'), 'utf8'));
const act2Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act2_events.json'), 'utf8'));

assert.strictEqual(JSON.stringify(actsDisk), JSON.stringify(TSG.ACTS_INDEX), 'acts.json must match TSG.ACTS_INDEX');
assert.strictEqual(JSON.stringify(act1Disk), JSON.stringify(TSG.ACT1_EVENTS), 'act1_events.json must match TSG.ACT1_EVENTS');
assert.strictEqual(JSON.stringify(act2Disk), JSON.stringify(TSG.ACT2_EVENTS), 'act2_events.json must match TSG.ACT2_EVENTS');

assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_1').status, 'ready');
const act2Meta = actsDisk.acts.find(a => a.id === 'ACT_2');
assert.strictEqual(act2Meta.status, 'ready');
assert.strictEqual(act2Meta.event_count, 10);
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_3').status, 'ready');
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_4').status, 'placeholder');

const expectedEventIds = [
  'A2_E01_NANJUN_FOUR_COMMANDERIES',
  'A2_E02_REC_HUANG_ZHONG',
  'A2_E03_DEATH_ZHOU_YU',
  'A2_E04_REC_MA_CHAO',
  'A2_E05_DEATH_PANG_TONG',
  'A2_E06_HANZHONG_CAO_ZHANG_CUT',
  'A2_E07_FLOOD_SEVEN_ARMIES',
  'A2_E08_DEATH_GUAN_FAMILY',
  'A2_E09_DEATH_ZHANG_FEI',
  'A2_E10_YILING_BAIDI_ENTRUST',
];
assert.strictEqual(JSON.stringify(act2Disk.events.map(e => e.id)), JSON.stringify(expectedEventIds), 'ACT_2 must contain exact 10 events in order');
assert.strictEqual(TSG.StoryFlow.getEventById('A2_E07_FLOOD_SEVEN_ARMIES', TSG.ACT2_EVENTS).mechanic_tag, 'rising_water');

// ACT_2 must NOT trigger before act1_cleared
const ss = TSG.StoryState.create();
assert.strictEqual(TSG.StoryFlow.getActiveActId(ss), 'ACT_1');
const premature = TSG.StoryFlow.triggerEvent('A2_E01_NANJUN_FOUR_COMMANDERIES', ss, TSG.ACT2_EVENTS);
assert.strictEqual(premature.ok, false, 'ACT_2 must stay gated behind act1_cleared');

// Run ACT_1 to completion -> confirms act1_cleared unlocks ACT_2
const r1 = TSG.StoryFlow.createRunner(ss, TSG.ACT1_EVENTS);
while (!r1.stepNext().done) {}
assert.strictEqual(ss.hasFlag('act1_cleared'), true, 'ACT_1 completion must set act1_cleared');
assert.strictEqual(TSG.StoryFlow.getActiveActId(ss), 'ACT_2', 'Active act must transition to ACT_2 after act1_cleared');

// ═══════════════════════════════════════════════════════════════
// CHECK 2: death_protocol_3part_rendered & patch_pending_epitaph
// ═══════════════════════════════════════════════════════════════
const valRes = TSG.StoryFlow.validateAct(TSG.ACT2_EVENTS);
assert.strictEqual(valRes.ok, true, `ACT_2 DeathProtocolValidator failed: ${JSON.stringify(valRes.errors)}`);
assert.strictEqual(valRes.checkedCount, 7, 'Must check Zhou Yu, Pang Tong, Guan Yu, Guan Ping, Zhou Cang, Zhang Fei, Liu Bei');
assert.strictEqual(valRes.pendingPatches.length, 0, 'ACT_2 must have zero pendingPatches after Zhang Fei finalized');
assert.strictEqual(valRes.warnings.length, 0, 'ACT_2 must have zero patch_pending_epitaph warnings');

// Synthetic check confirms DeathProtocolValidator still flags patch_pending_epitaph gracefully without crashing
const synthPending = TSG.DeathProtocolValidator.validate([{
  id: 'synth_pending',
  premonition: 'ok',
  farewell: 'ok',
  epitaph: '',
  epitaph_status: 'patch_pending_epitaph',
  patch_pending_epitaph: true,
}], []);
assert.strictEqual(synthPending.ok, true, 'Synthetic patch_pending_epitaph must not crash validation');
assert.strictEqual(JSON.stringify(synthPending.pendingPatches), JSON.stringify(['synth_pending']));

// Render all 7 ACT_2 epitaph cards on 390x844, 375x667, and 960x640 checking safe areas & zero line overlap
const cardsToRender = [];
for (const evt of TSG.ACT2_EVENTS.events) {
  if (Array.isArray(evt.epitaph_cards)) cardsToRender.push(...evt.epitaph_cards);
  else if (evt.epitaph_card) cardsToRender.push(evt.epitaph_card);
}
assert.strictEqual(cardsToRender.length, 7);

for (const vp of [
  { W: 390, H: 844, safeArea: { top: 47, bottom: 34, left: 16, right: 16 } },
  { W: 375, H: 667, safeArea: { top: 20, bottom: 16, left: 12, right: 12 } },
  { W: 960, H: 640, safeArea: { top: 24, bottom: 24, left: 32, right: 32 } },
]) {
  for (const card of cardsToRender) {
    const ec = makeTracingCtx();
    const ok = TSG.StoryFlow.renderEpitaphCard(ec, vp.W, vp.H, card, { safeArea: vp.safeArea });
    assert.strictEqual(ok, true);
    const layout = TSG.StoryFlow.lastEpitaphLayout;
    assert.ok(layout && layout.withinSafeArea === true, `${card.id} exceeded safe area on ${vp.W}x${vp.H}`);
    assert.ok(ec._colors.has('#0E0D0C') && ec._colors.has('#E6DEC8'), 'Epitaph must use black screen + white text');
    // Verify strictly increasing Y coordinates (no line overlap) and every line inside safe bounds
    const lines = layout.linesDrawn;
    for (let i = 1; i < lines.length; i++) {
      assert.ok(lines[i].y > lines[i - 1].y, `Overlapping line detected for ${card.id} on ${vp.W}x${vp.H}: "${lines[i - 1].text}" vs "${lines[i].text}"`);
    }
    const hint = lines[lines.length - 1];
    assert.ok(hint.y <= vp.H - vp.safeArea.bottom, `Hint clipped bottom safe area for ${card.id} on ${vp.W}x${vp.H}`);
    if (card.id === 'a2_e09_zhangfei_epitaph') {
      assert.strictEqual(layout.isPendingPatch, false);
      assert.strictEqual(card.epitaph_status, 'finalized');
      assert.ok(lines.some(l => l.text.includes('桃园三义')), 'Finalized Zhang Fei card must render finalized epitaph text');
    }
  }
}
assert.strictEqual(TSG.StoryFlow.renderEpitaphCard(makeTracingCtx(), 390, 844, null), false, 'Idle epitaph must stay non-blocking');

// ═══════════════════════════════════════════════════════════════
// CHECK 3: save_restore_mid_act2 (stop after A2_E05, save, restore, finish)
// ═══════════════════════════════════════════════════════════════
const r2 = TSG.StoryFlow.createRunner(ss, TSG.ACT2_EVENTS);
for (let i = 0; i < 5; i++) {
  const step = r2.stepNext();
  assert.strictEqual(step.ok, true, `ACT_2 step ${i} failed: ${JSON.stringify(step)}`);
}
assert.strictEqual(r2.completedEvents[4], 'A2_E05_DEATH_PANG_TONG');
assert.strictEqual(ss.hasFlag('jing_base_ready'), true);
assert.strictEqual(ss.hasFlag('ma_chao_distrust'), true);
assert.strictEqual(ss.hasFlag('yi_acquired'), true);
assert.strictEqual(ss.epitaph_gallery.length, 3, '1 ACT_1 + Zhou Yu + Pang Tong = 3 epitaphs at mid-ACT_2');

// Save mid-ACT_2 via TSG.Save.normalize round-trip
const midSaveJson = JSON.stringify(TSG.Save.normalize({ chapterIdx: 5, gold: 1200, party: [], storyState: ss.toPlain() }));
const restoredSave = TSG.Save.normalize(JSON.parse(midSaveJson));
const ssMid = TSG.StoryState.deserialize(restoredSave.storyState);
assert.strictEqual(ssMid.hasFlag('jing_base_ready'), true);
assert.strictEqual(ssMid.hasFlag('ma_chao_distrust'), true);
assert.strictEqual(ssMid.hasFlag('yi_acquired'), true);
assert.strictEqual(ssMid.epitaph_gallery.length, 3);

// Resume from A2_E06 through A2_E10
const r2b = TSG.StoryFlow.createRunner(ssMid, TSG.ACT2_EVENTS);
while (true) {
  const step = r2b.stepNext();
  if (step.done) break;
  assert.strictEqual(step.ok, true, `ACT_2 resumed step failed: ${JSON.stringify(step)}`);
  if (step.event.id === 'A2_E08_DEATH_GUAN_FAMILY') {
    assert.strictEqual(r2b.activeEpitaphQueue.length, 3, 'Guan family event must queue 3 cards (Guan Yu/Guan Ping/Zhou Cang)');
    r2b.dismissEpitaph();
    assert.strictEqual(r2b.activeEpitaph.generalId, 'guanping');
    r2b.dismissEpitaph();
    assert.strictEqual(r2b.activeEpitaph.generalId, 'zhoucang');
    r2b.dismissEpitaph();
    assert.strictEqual(r2b.activeEpitaph, null);
  }
}
assert.strictEqual(r2b.completedEvents.length, 5, 'Resumed runner must execute exactly A2_E06..A2_E10');
for (const f of TSG.ACT2_EVENTS.declared_flags) {
  assert.strictEqual(ssMid.hasFlag(f), true, `ACT_2 flag ${f} must be set and persist`);
}
assert.strictEqual(ssMid.hasFlag('act2_cleared'), true);
assert.strictEqual(ssMid.epitaph_gallery.length, 8, '1 ACT_1 + 7 ACT_2 = 8 epitaphs total');

// Verify finalized Zhang Fei card & epitaph_zhang_fei_unlocked survive second save/restore round-trip
const finalSS = TSG.StoryState.deserialize(ssMid.serialize());
const zfEp = finalSS.epitaph_gallery.find(e => e.id === 'a2_e09_zhangfei_epitaph');
assert.ok(zfEp && zfEp.patch_pending_epitaph === false && zfEp.epitaph_status === 'finalized', 'Finalized Zhang Fei epitaph must survive save/restore');
assert.strictEqual(finalSS.hasFlag('epitaph_zhang_fei_unlocked'), true, 'epitaph_zhang_fei_unlocked must survive save/restore');

// ═══════════════════════════════════════════════════════════════
// CHECK 4: act2_city_biomes_mapped & sprite continuity
// ═══════════════════════════════════════════════════════════════
const expectedAct2Biomes = {
  changsha: 'jing_river',
  jiangling: 'jing_river',
  fancheng: 'jing_river',
  baidi: 'shu_mountain',
  jiameng: 'shu_mountain',
  chengdu: 'shu_mountain',
  hanzhong: 'shu_mountain',
  baidi_v: 'nanzhong_mist', // preserved for Task 002 4-biome check
};
for (const [cityId, expBiome] of Object.entries(expectedAct2Biomes)) {
  const actual = TSG.getTownBiome({ id: cityId });
  assert.strictEqual(actual, expBiome, `ACT_2 city ${cityId} expected ${expBiome}, got ${actual}`);
}

// Verify core-6 2-frame sprites remain intact and ACT_2 officers fall back silently
const artCtx = makeTracingCtx();
for (const cid of ['liu_bei', 'guan_yu', 'zhang_fei', 'zhao_yun', 'cao_cao', 'zhuge_liang']) {
  assert.ok(TSG.CharArtLoader.getEntry(cid).spriteSheet.endsWith('_2f.png'));
}
for (const npc of ['huangzhong', 'machao', 'pangtong', 'zhouyu', 'guanping', 'zhoucang']) {
  const p = TSG.CharArtLoader.drawDialoguePortrait(artCtx, npc, 0, 0, 64);
  const s = TSG.CharArtLoader.drawMiniSprite(artCtx, npc, 'idle', 0, 0, 2, { frame: 0 });
  assert.strictEqual(p.ok, true, `${npc} portrait fallback failed`);
  assert.strictEqual(s.ok, true, `${npc} sprite fallback failed`);
}

// Zero fetch() / zero getImageData() in Task 003 JS files
for (const rel of ['src/data/act2_events.js', 'src/engine/story_flow.js', 'src/engine/story_state.js']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
  assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
}

console.log(JSON.stringify({
  result: 'TASK 003 SUITE PASS',
  act2_story_wired: 'pass',
  death_protocol_3part_rendered: 'pass',
  act2_city_biomes_mapped: 'pass',
  save_restore_mid_act2: 'pass',
  pending_patches: valRes.pendingPatches,
  epitaph_gallery_total: finalSS.epitaph_gallery.length,
  cities_verified: Object.keys(expectedAct2Biomes).length,
}));
