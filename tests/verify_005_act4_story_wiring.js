'use strict';

/**
 * Task 005 综合无头验收脚本（零依赖 Node.js vm）
 * 覆盖：
 *  1. act4_story_wired: acts.json(ACT_1..4 全 ready, ACT_4=8 events)、act4_events.json 一致性、ACT_3 -> ACT_4(act3_cleared) 衔接、5 张挽歌零待补
 *  2. if_gate_deterministic: IF_C1_COURT / IF_C2_LOGISTICS / IF_C3_VETERANS 边界阈值与每一项失败确定性
 *  3. dual_ending_routing: 正史线(A4_E05A->A4_E06A) 与 IF 线(A4_E05B) 互斥，双线完成后解锁 A4_E06B(meta_complete)
 *  4. act4_city_biomes_mapped: xiangping/dangu/tazhong/jianmen/yinping/mianzhu/xiling 生态映射
 *  5. save_restore_mid_act4: A4_E03 后携带 IF 指标存读档恢复至 IF 终局，且全部 5 张 ACT_4 挽歌卡安全区渲染(390x844/375x667/960x640)零重叠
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
loadInto(ctx, 'src/data/act4_events.js');
loadInto(ctx, 'src/engine/story_flow.js');

const TSG = sandbox.TSG;

function runUpToAct3Cleared() {
  const ss = TSG.StoryState.create();
  for (const act of [TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS]) {
    const runner = TSG.StoryFlow.createRunner(ss, act);
    while (!runner.stepNext().done) {}
  }
  return ss;
}

// ═══════════════════════════════════════════════════════════════
// CHECK 1: act4_story_wired + ACT_3 -> ACT_4 transition
// ═══════════════════════════════════════════════════════════════
const actsDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/acts.json'), 'utf8'));
const act4Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act4_events.json'), 'utf8'));
assert.strictEqual(JSON.stringify(actsDisk), JSON.stringify(TSG.ACTS_INDEX), 'acts.json must match TSG.ACTS_INDEX');
assert.strictEqual(JSON.stringify(act4Disk), JSON.stringify(TSG.ACT4_EVENTS), 'act4_events.json must match TSG.ACT4_EVENTS');

for (const aid of ['ACT_1', 'ACT_2', 'ACT_3', 'ACT_4']) {
  assert.strictEqual(actsDisk.acts.find(a => a.id === aid).status, 'ready', `${aid} must be ready`);
}
assert.strictEqual(actsDisk.acts.find(a => a.id === 'ACT_4').event_count, 8);

const expectedIds = [
  'A4_E01_GONGSUN_YUAN_SIDE',
  'A4_E02_LONGYOU_DANGU',
  'A4_E03_TAZHONG_GARRISON',
  'A4_E04_JIange_YINPING_MIANZHU',
  'A4_E05A_ENDING_HISTORICAL',
  'A4_E05B_ENDING_IF_CHANGAN',
  'A4_E06A_AFTERMATH_LU_KANG',
  'A4_E06B_AFTERMATH_META_CHEAT',
];
assert.strictEqual(JSON.stringify(act4Disk.events.map(e => e.id)), JSON.stringify(expectedIds), 'ACT_4 must match exact 8 event IDs');

const act4Val = TSG.StoryFlow.validateAct(TSG.ACT4_EVENTS);
assert.strictEqual(act4Val.ok, true, `ACT_4 validator failed: ${JSON.stringify(act4Val.errors)}`);
assert.strictEqual(act4Val.checkedCount, 5, 'ACT_4 must validate 5 epitaph cards (Gongsun Yuan, Zhuge Zhan, Zhuge Shang, Jiang Wei, Lu Kang)');
assert.strictEqual(act4Val.pendingPatches.length, 0);
assert.strictEqual(act4Val.warnings.length, 0);

// Gated until act3_cleared
const freshSS = TSG.StoryState.create();
assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E01_GONGSUN_YUAN_SIDE', freshSS, TSG.ACT4_EVENTS).ok, false, 'ACT_4 must stay gated before act3_cleared');
const readySS = runUpToAct3Cleared();
assert.strictEqual(readySS.hasFlag('act3_cleared'), true);
assert.strictEqual(TSG.StoryFlow.getActiveActId(readySS), 'ACT_4', 'Active act must switch to ACT_4 after act3_cleared');

// ═══════════════════════════════════════════════════════════════
// CHECK 2: if_gate_deterministic (exact boundary pass & every fail)
// ═══════════════════════════════════════════════════════════════
const basePass = {
  court_stability: 70,
  huang_hao_influence: 30,
  supply_reserve_ratio: 0.35,
  civilians_saved: true,
  jiang_wei_alive_check: true,
  liao_hua_alive: true,
  zhang_yi_alive: false,
};
const gPass = TSG.StoryFlow.evaluateAct4IfGate(freshSS, basePass);
assert.strictEqual(gPass.unlocked, true, 'Exact boundary thresholds must unlock IF gate');
assert.strictEqual(gPass.IF_C1_COURT, true);
assert.strictEqual(gPass.IF_C2_LOGISTICS, true);
assert.strictEqual(gPass.IF_C3_VETERANS, true);

// Alternate veteran (zhang_yi) passes C3
const gAltVet = TSG.StoryFlow.evaluateAct4IfGate(freshSS, { ...basePass, liao_hua_alive: false, zhang_yi_alive: true });
assert.strictEqual(gAltVet.unlocked, true, 'zhang_yi_alive must satisfy IF_C3_VETERANS');

// Every single failure condition must deterministically lock IF gate
const failCases = [
  ['court_stability=69', { ...basePass, court_stability: 69 }, 'IF_C1_COURT'],
  ['huang_hao_influence=31', { ...basePass, huang_hao_influence: 31 }, 'IF_C1_COURT'],
  ['supply_reserve_ratio=0.34', { ...basePass, supply_reserve_ratio: 0.34 }, 'IF_C2_LOGISTICS'],
  ['civilians_saved=false', { ...basePass, civilians_saved: false }, 'IF_C2_LOGISTICS'],
  ['jiang_wei_alive_check=false', { ...basePass, jiang_wei_alive_check: false }, 'IF_C3_VETERANS'],
  ['no_veterans', { ...basePass, liao_hua_alive: false, zhang_yi_alive: false }, 'IF_C3_VETERANS'],
];
for (const [label, input, failedKey] of failCases) {
  const res = TSG.StoryFlow.evaluateAct4IfGate(freshSS, input);
  assert.strictEqual(res.unlocked, false, `Expected locked for ${label}`);
  assert.strictEqual(res[failedKey], false, `Expected ${failedKey}=false for ${label}`);
}

// ═══════════════════════════════════════════════════════════════
// CHECK 3: dual_ending_routing (Historical vs IF vs Meta)
// ═══════════════════════════════════════════════════════════════
// 3a. Historical route (IF gate fails)
const histSS = runUpToAct3Cleared();
const histRunner = TSG.StoryFlow.createRunner(histSS, TSG.ACT4_EVENTS);
while (true) {
  const step = histRunner.stepNext();
  if (step.done) break;
  assert.strictEqual(step.ok, true, `Historical step failed: ${JSON.stringify(step)}`);
  if (step.event.id === 'A4_E04_JIange_YINPING_MIANZHU') {
    assert.strictEqual(step.if_gate_result.unlocked, false);
    assert.strictEqual(histRunner.activeEpitaphQueue.length, 2, 'Mianzhu must queue Zhuge Zhan & Zhuge Shang');
  }
}
assert.strictEqual(
  JSON.stringify(histRunner.completedEvents),
  JSON.stringify([
    'A4_E01_GONGSUN_YUAN_SIDE',
    'A4_E02_LONGYOU_DANGU',
    'A4_E03_TAZHONG_GARRISON',
    'A4_E04_JIange_YINPING_MIANZHU',
    'A4_E05A_ENDING_HISTORICAL',
    'A4_E06A_AFTERMATH_LU_KANG',
  ]),
  'Historical run must skip A4_E05B and A4_E06B'
);
assert.strictEqual(histSS.hasFlag('end_hist_done'), true);
assert.strictEqual(histSS.hasFlag('aftermath_a_unlocked'), true);
assert.strictEqual(histSS.hasFlag('aftermath_b_unlocked'), true);
assert.strictEqual(histSS.hasFlag('epitaph_gongsun_yuan_unlocked'), true);
assert.strictEqual(histSS.hasFlag('epitaph_zhuge_zhan_unlocked'), true);
assert.strictEqual(histSS.hasFlag('epitaph_zhuge_shang_unlocked'), true);
assert.strictEqual(histSS.hasFlag('epitaph_jiang_wei_unlocked'), true);
assert.strictEqual(histSS.hasFlag('epitaph_lu_kang_unlocked'), true);
assert.strictEqual(histSS.hasFlag('end_if_done'), false);
assert.strictEqual(histSS.hasFlag('meta_complete'), false);
// Attempting IF ending on historical route must fail
assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05B_ENDING_IF_CHANGAN', histSS, TSG.ACT4_EVENTS).ok, false);

// 3b. IF route with mid-ACT_4 save/restore right after A4_E03
const ifSS = runUpToAct3Cleared();
ifSS.if_metrics.court_stability = 80;
ifSS.if_metrics.huang_hao_influence = 20;
ifSS.if_metrics.supply_reserve_ratio = 0.42;
ifSS.setFlag('civilians_saved', true);
ifSS.setFlag('jiang_wei_alive', true);
ifSS.setFlag('liao_hua_alive', true);

const ifRunner = TSG.StoryFlow.createRunner(ifSS, TSG.ACT4_EVENTS);
for (let i = 0; i < 3; i++) {
  const step = ifRunner.stepNext();
  assert.strictEqual(step.ok, true);
}
assert.strictEqual(ifRunner.completedEvents[2], 'A4_E03_TAZHONG_GARRISON');

// Save/restore mid-ACT_4 via TSG.Save.normalize & StoryState.deserialize
const midJson = JSON.stringify(TSG.Save.normalize({ chapterIdx: 9, gold: 4000, party: [], storyState: ifSS.toPlain() }));
const midRestored = TSG.StoryState.deserialize(TSG.Save.normalize(JSON.parse(midJson)).storyState);
assert.strictEqual(midRestored.if_metrics.court_stability, 80);
assert.strictEqual(midRestored.if_metrics.huang_hao_influence, 20);
assert.strictEqual(midRestored.if_metrics.supply_reserve_ratio, 0.42);
assert.strictEqual(midRestored.hasFlag('civilians_saved'), true);
assert.strictEqual(midRestored.hasFlag('jiang_wei_alive'), true);
assert.strictEqual(midRestored.hasFlag('liao_hua_alive'), true);

const ifRunnerB = TSG.StoryFlow.createRunner(midRestored, TSG.ACT4_EVENTS);
while (!ifRunnerB.stepNext().done) {}
assert.strictEqual(
  JSON.stringify(ifRunnerB.completedEvents),
  JSON.stringify(['A4_E04_JIange_YINPING_MIANZHU', 'A4_E05B_ENDING_IF_CHANGAN']),
  'IF run must execute Mianzhu -> IF Chang\'an and skip historical ending/aftermath/meta'
);
assert.strictEqual(midRestored.hasFlag('if_route_unlocked'), true);
assert.strictEqual(midRestored.hasFlag('end_if_done'), true);
assert.strictEqual(midRestored.hasFlag('act4_if_cleared'), true);
assert.strictEqual(midRestored.hasFlag('end_hist_done'), false);
assert.strictEqual(midRestored.hasFlag('meta_complete'), false);
// Attempting historical ending on IF route must fail (forbids_flags)
assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05A_ENDING_HISTORICAL', midRestored, TSG.ACT4_EVENTS).ok, false);

// 3c. Meta completion unlocks ONLY when BOTH end_hist_done & end_if_done are set
const metaSS = TSG.StoryState.deserialize(histSS.serialize());
metaSS.setFlag('end_if_done', true);
const metaRes = TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', metaSS, TSG.ACT4_EVENTS);
assert.strictEqual(metaRes.ok, true, 'Meta cheat ending must unlock after both endings completed');
assert.strictEqual(metaSS.hasFlag('meta_complete'), true);

// ═══════════════════════════════════════════════════════════════
// CHECK 4: Safe-area black_screen_white_text rendering for all 5 ACT_4 epitaphs
// ═══════════════════════════════════════════════════════════════
const act4Cards = [];
for (const evt of TSG.ACT4_EVENTS.events) {
  if (Array.isArray(evt.epitaph_cards)) act4Cards.push(...evt.epitaph_cards);
  else if (evt.epitaph_card) act4Cards.push(evt.epitaph_card);
}
assert.strictEqual(act4Cards.length, 5);
for (const vp of [
  { W: 390, H: 844, safeArea: { top: 47, bottom: 34, left: 16, right: 16 } },
  { W: 375, H: 667, safeArea: { top: 20, bottom: 16, left: 12, right: 12 } },
  { W: 960, H: 640, safeArea: { top: 24, bottom: 24, left: 32, right: 32 } },
]) {
  for (const card of act4Cards) {
    const ec = makeTracingCtx();
    assert.strictEqual(TSG.StoryFlow.renderEpitaphCard(ec, vp.W, vp.H, card, { safeArea: vp.safeArea }), true);
    const layout = TSG.StoryFlow.lastEpitaphLayout;
    assert.ok(layout && layout.withinSafeArea === true, `${card.id} exceeded safe area on ${vp.W}x${vp.H}`);
    assert.ok(ec._colors.has('#0E0D0C') && ec._colors.has('#E6DEC8'));
    for (let i = 1; i < layout.linesDrawn.length; i++) {
      assert.ok(layout.linesDrawn[i].y > layout.linesDrawn[i - 1].y, `Line overlap in ${card.id} on ${vp.W}x${vp.H}`);
    }
    assert.ok(layout.linesDrawn[layout.linesDrawn.length - 1].y <= vp.H - vp.safeArea.bottom);
  }
}

// ═══════════════════════════════════════════════════════════════
// CHECK 5: act4_city_biomes_mapped & zero fetch/getImageData
// ═══════════════════════════════════════════════════════════════
const expectedAct4Biomes = {
  xiangping: 'north_plains',
  dangu: 'north_plains',
  tazhong: 'shu_mountain',
  jianmen: 'shu_mountain',
  yinping: 'shu_mountain',
  mianzhu: 'shu_mountain',
  xiling: 'jing_river',
};
for (const [cid, exp] of Object.entries(expectedAct4Biomes)) {
  assert.strictEqual(TSG.getTownBiome({ id: cid }), exp, `City ${cid} expected ${exp}`);
}

for (const rel of ['src/data/act4_events.js', 'src/engine/story_flow.js']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
  assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
}

console.log(JSON.stringify({
  result: 'TASK 005 SUITE PASS',
  act4_story_wired: 'pass',
  if_gate_deterministic: 'pass',
  dual_ending_routing: 'pass',
  act4_city_biomes_mapped: 'pass',
  save_restore_mid_act4: 'pass',
  act4_epitaph_cards: act4Cards.length,
  cities_verified: Object.keys(expectedAct4Biomes).length,
}));
