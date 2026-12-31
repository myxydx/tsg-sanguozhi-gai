'use strict';

/**
 * Task 001 综合无头验收脚本（零依赖 Node.js vm）
 * 覆盖：
 *  1. schema_and_flags: StoryState, DeathProtocolValidator, A1_E06_FIVE_PASSES_SLICE, 贴图零404配对审计
 *  2. mobile_390x844_boot: 390x844 & 375x667 首帧解耦 <= 2000ms、error/unhandledrejection 兜底入口、RAF 不中断、竖屏非阻断
 *  3. pointer_hit_offset_px: PointerEvent + getBoundingClientRect() / DPR 对齐误差、>=44px 最小命中热区
 *  4. save_restore_turn3: A1_E06_FIVE_PASSES_SLICE Win / Loss / Turn 3 存读档恢复闭环（wuchao cutscene_only）
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

function makeNoopCtx() {
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    font: '12px sans-serif',
    textAlign: 'left',
    textBaseline: 'top',
    setTransform: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    clip: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    strokeRect: noop,
    clearRect: noop,
    fillText: noop,
    strokeText: noop,
    drawImage: noop,
    measureText: () => ({ width: 40 }),
    createLinearGradient: () => ({ addColorStop: noop }),
  };
}

function createBootEnv(vw, vh, dpr) {
  const canvasListeners = {};
  const winListeners = {};
  const docListeners = {};
  const scheduledTimeouts = [];
  const requestedImages = [];
  let rafQueue = [];

  const fallbackOverlay = {
    hidden: true,
    _classes: new Set(),
    classList: {
      add(c) { fallbackOverlay._classes.add(c); },
      remove(c) { fallbackOverlay._classes.delete(c); },
      contains(c) { return fallbackOverlay._classes.has(c); },
    },
  };
  const fallbackMsg = { textContent: '' };
  const fallbackBtnListeners = {};
  const fallbackStartBtn = {
    addEventListener(t, fn) {
      fallbackBtnListeners[t] = fallbackBtnListeners[t] || [];
      fallbackBtnListeners[t].push(fn);
    },
    _click() { (fallbackBtnListeners.click || []).forEach(fn => fn()); },
  };

  // Simulate 3:2 canvas fitted inside mobile viewport (vw x vh)
  const targetRatio = 1.5;
  let cW = vw;
  let cH = vw / targetRatio;
  if (cH > vh - 56) {
    cH = vh - 56;
    cW = cH * targetRatio;
  }
  const rect = {
    left: (vw - cW) * 0.5,
    top: 48,
    width: cW,
    height: cH,
  };

  const canvas = {
    width: 960,
    height: 640,
    style: {},
    getBoundingClientRect() { return rect; },
    getContext() { return makeNoopCtx(); },
    setPointerCapture() {},
    releasePointerCapture() {},
    addEventListener(t, fn) {
      canvasListeners[t] = canvasListeners[t] || [];
      canvasListeners[t].push(fn);
    },
    _emit(t, ev) { (canvasListeners[t] || []).forEach(fn => fn(ev)); },
    _listeners: canvasListeners,
  };

  function MockImage() {
    this.complete = false;
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this.onload = null;
    this.onerror = null;
    Object.defineProperty(this, 'src', {
      get() { return this._src || ''; },
      set(val) {
        this._src = val;
        requestedImages.push(val);
      },
    });
  }

  const doc = {
    hidden: false,
    fullscreenElement: null,
    webkitFullscreenElement: null,
    getElementById(id) {
      if (id === 'gameCanvas') return canvas;
      if (id === 'fallbackEntryOverlay') return fallbackOverlay;
      if (id === 'fallbackEntryMsg') return fallbackMsg;
      if (id === 'fallbackStartBtn') return fallbackStartBtn;
      return null;
    },
    querySelector() { return null; },
    createElement() { return { width: 40, height: 40, getContext: () => makeNoopCtx() }; },
    addEventListener(t, fn) {
      docListeners[t] = docListeners[t] || [];
      docListeners[t].push(fn);
    },
  };

  const localStore = {};
  const win = {
    TSG: {},
    innerWidth: vw,
    innerHeight: vh,
    devicePixelRatio: dpr,
    location: { search: '?touch=1' },
    navigator: { maxTouchPoints: 5 },
    PointerEvent: function PointerEvent(type, init) { Object.assign(this, { type }, init); },
    Image: MockImage,
    document: doc,
    localStorage: {
      getItem: (k) => (k in localStore ? localStore[k] : null),
      setItem: (k, v) => { localStore[k] = String(v); },
      removeItem: (k) => { delete localStore[k]; },
    },
    visualViewport: { addEventListener() {} },
    addEventListener(t, fn) {
      winListeners[t] = winListeners[t] || [];
      winListeners[t].push(fn);
    },
    _emit(t, ev) { (winListeners[t] || []).forEach(fn => fn(ev)); },
    setTimeout(fn, ms) { scheduledTimeouts.push({ fn, ms }); return scheduledTimeouts.length; },
    clearTimeout() {},
    requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length; },
    performance: { now: () => Date.now() },
    Date,
    console,
  };
  win.window = win;

  const ctx = vm.createContext(win);
  loadInto(ctx, 'src/config.js');
  loadInto(ctx, 'src/data/generals.js');
  loadInto(ctx, 'src/data/roster_ext.js');
loadInto(ctx, 'src/data/roster_catalog_200.js');
  loadInto(ctx, 'src/data/story_assets.js');
  loadInto(ctx, 'src/engine/story_state.js');
  loadInto(ctx, 'src/data/five_passes_slice.js');
  loadInto(ctx, 'src/engine/town_guests.js');
  loadInto(ctx, 'src/engine/assets.js');
  loadInto(ctx, 'src/engine/save.js');
  loadInto(ctx, 'src/engine/renderer.js');
  loadInto(ctx, 'src/engine/touch.js');
  loadInto(ctx, 'src/scenes/main.js');

  // Minimal Audio & scene stubs so main.init/render/update run cleanly
  win.TSG.Audio = {
    unlock() { return true; },
    playBGM() {},
    playSFX() {},
    loadPrefs() { return null; },
    setBGMVolume() {},
    setSFXVolume() {},
    getBGMVolume() { return 0.7; },
    getSFXVolume() { return 0.8; },
    setAudioMode() {},
    _applyGainTargets() {},
  };
  win.TSG.TOWNS = { taoyuan: { id: 'taoyuan', name: '桃园村', x: 10, y: 10, defaultOwner: 'shu' } };
  win.TSG.MAP_WIDTH = 420;
  win.TSG.MAP_HEIGHT = 300;
  win.TSG.CHAPTERS = [{ num: 1, year: '184', title: '黄巾起事', targets: ['taoyuan'] }];
  win.TSG.PROTAGONIST = { startTown: 'taoyuan', startParty: ['liubei'], startLv: 1, startGold: 100, startStrategist: 'liubei', startItems: [] };
  win.TSG.createGeneral = (id, lv) => ({ id, name: id, lv, soldiers: 100, maxSoldiers: 100, equip: {}, equipPlus: {} });
  win.TSG.getMaxSP = () => 20;
  win.TSG.WorldScene = { mode: 'explore', enter() {}, update() {}, render() {}, handleKey() {} };

  return { win, canvas, rect, fallbackOverlay, fallbackMsg, fallbackStartBtn, scheduledTimeouts, requestedImages, rafQueue };
}

// ═══════════════════════════════════════════════════════════════
// CHECK 1: schema_and_flags + asset pairing (zero-404, 0 orphans)
// ═══════════════════════════════════════════════════════════════
const env = createBootEnv(390, 844, 3);
const TSG = env.win.TSG;

// 1a. StoryState API & round-trip
const ss = TSG.StoryState.create({ debt_to_cao: 100 });
ss.setFlag('pass_dongling_cleared', true);
ss.addMetric('renown', 12);
ss.addMetric('loyalty', 7);
ss.adjustDebtToCao(-25);
ss.unlockEpitaph({
  id: 'ep_test',
  generalId: 'guanyu',
  name: '关羽',
  era: '建安五年',
  premonition: '雾重关险',
  farewell: '兄长珍重',
  epitaph: '挂印辞曹',
  basis: 'romance',
  unlockedAt: 3,
});
const ssRaw = ss.serialize();
const ss2 = TSG.StoryState.deserialize(ssRaw);
assert.strictEqual(ss2.hasFlag('pass_dongling_cleared'), true);
assert.strictEqual(ss2.if_metrics.renown, 12);
assert.strictEqual(ss2.if_metrics.loyalty, 7);
assert.strictEqual(ss2.debt_to_cao, 75);
assert.strictEqual(ss2.epitaph_gallery.length, 1);
// Corrupt JSON safe fallback
const ssBad = TSG.StoryState.deserialize('{bad json');
assert.strictEqual(ssBad.debt_to_cao, 100);
assert.strictEqual(ssBad.epitaph_gallery.length, 0);

// 1b. DeathProtocolValidator positive + negative
const schemaRes = TSG.FivePassesSlice.validateSchema();
assert.strictEqual(schemaRes.ok, true, `FivePassesSlice schema failed: ${JSON.stringify(schemaRes.errors)}`);
assert.strictEqual(schemaRes.checkedCount, 3);
assert.ok(schemaRes.checkedFlagLinks >= 4);

const badVal = TSG.DeathProtocolValidator.validate([
  { id: 'broken', premonition: 'ok', farewell: '', epitaph: 'ok', flagLinks: ['nonexistent_flag'] },
], TSG.FivePassesSlice.DECLARED_FLAGS);
assert.strictEqual(badVal.ok, false, 'Validator must fail on missing farewell and broken flag link');
assert.ok(badVal.errors.some(e => e.includes('farewell')), 'Must report missing farewell');
assert.ok(badVal.errors.some(e => e.includes('broken flag link')), 'Must report broken flag link');

// 1c. Wuchao stays cutscene_only & romance basis tag
assert.strictEqual(TSG.FivePassesSlice.SLICE_ID, 'A1_E06_FIVE_PASSES_SLICE');
assert.strictEqual(TSG.FivePassesSlice.BASIS, 'romance');
assert.strictEqual(TSG.FivePassesSlice.WUCHAO_EVENT.mode, 'cutscene_only');
assert.strictEqual(TSG.FivePassesSlice.WUCHAO_EVENT.playable, false);

// 1d. Asset pairing & zero-404 manifest audit against actual disk
const pairingAudit = TSG.Assets.getAssetPairingAudit();
assert.strictEqual(pairingAudit.bgTotal, 12, 'All 12 backgrounds must be in MANIFEST');
assert.strictEqual(pairingAudit.portraitManifestCount, 284, 'All 284 live portrait JPGs must be in MANIFEST');
assert.strictEqual(pairingAudit.portraitPendingCount, 0, '0 pending portraits after --apply');
assert.strictEqual(pairingAudit.orphanedPortraits.length, 0, `Orphaned portraits found: ${pairingAudit.orphanedPortraits}`);
assert.strictEqual(pairingAudit.zero404ManifestDriven, true);
assert.ok(TSG.Assets.resolveSpeaker('庞统'), 'pangtong must resolve via resolveSpeaker');
assert.ok(TSG.Assets.resolveSpeaker('诸葛瑾'), 'zhugejin must resolve via resolveSpeaker');
assert.ok(TSG.Assets.resolveSpeaker('陆逊'), 'luxun must resolve via resolveSpeaker');
assert.ok(TSG.Assets.resolveSpeaker('吕蒙'), 'lumeng must resolve via resolveSpeaker');

// Verify every file in MANIFEST actually exists on disk
for (const [k, rel] of Object.entries(TSG.Assets.MANIFEST.bg)) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing bg file on disk: ${rel}`);
}
for (const [k, rel] of Object.entries(TSG.Assets.MANIFEST.portraits)) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing portrait file on disk: ${rel}`);
}
for (const [k, rel] of Object.entries(TSG.Assets.MANIFEST.archetypes || {})) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing archetype file on disk: ${rel}`);
}
for (const [k, rel] of Object.entries(TSG.Assets.MANIFEST.battle || {})) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing battle file on disk: ${rel}`);
}
// Unregistered battle/tile must NOT trigger speculative network/file request
assert.strictEqual(TSG.Assets.get('battle', 'nonexistent_unit'), null);
assert.strictEqual(TSG.Assets.get('tiles', 'nonexistent_tile'), null);
assert.strictEqual(env.requestedImages.length, 0, 'Unregistered get() must not create speculative Image requests');

// Check zero fetch() / zero getImageData() in new/edited engine files
for (const rel of ['src/engine/story_state.js', 'src/data/five_passes_slice.js', 'src/engine/assets.js', 'src/engine/touch.js']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
  assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
}

// ═══════════════════════════════════════════════════════════════
// CHECK 2: mobile_390x844_boot & 375x667 decoupled <= 2s + fallback
// ═══════════════════════════════════════════════════════════════
for (const vp of [{ w: 390, h: 844, dpr: 3 }, { w: 375, h: 667, dpr: 2 }]) {
  const bEnv = createBootEnv(vp.w, vp.h, vp.dpr);
  const t0 = Date.now();
  bEnv.win.TSG.Game.init();
  const elapsed = Date.now() - t0;

  assert.strictEqual(bEnv.win.TSG.Game._firstPaintDone, true, `${vp.w}x${vp.h} must finish first paint synchronously`);
  assert.ok(bEnv.win.TSG.Game._firstPaintMs <= 2000 && elapsed <= 2000, `${vp.w}x${vp.h} boot exceeded 2000ms: ${elapsed}ms`);
  assert.strictEqual(bEnv.win.TSG.Assets._started, false, 'Asset preload must be decoupled from init/RAF start');
  assert.strictEqual(bEnv.requestedImages.length, 0, 'No image load before async batch fires');
  assert.ok(bEnv.rafQueue.length >= 1, 'RAF loop must be scheduled immediately');
  assert.strictEqual(bEnv.fallbackOverlay.hidden, true, 'Fallback overlay must stay hidden when healthy');

  // Verify portrait orientation does NOT block touch/pointer or update
  assert.strictEqual(bEnv.win.TSG.Touch.isPortrait, true);
  assert.strictEqual(bEnv.win.TSG.Touch.usesPointerEvents, true, 'Must unify on PointerEvent');
  assert.ok(bEnv.canvas._listeners.pointerdown && bEnv.canvas._listeners.pointerup, 'Must bind pointerdown/pointerup');
  assert.ok(!bEnv.canvas._listeners.click, 'Must not double-bind click when PointerEvent is active');

  // Flush async asset batch 0 -> verify ONLY title_main loads first, NO pending 404 probes
  const assetTimer = bEnv.scheduledTimeouts.find(t => t.ms === 0);
  assert.ok(assetTimer, 'Must schedule async preloadAll');
  assetTimer.fn();
  assert.strictEqual(JSON.stringify(bEnv.requestedImages), JSON.stringify(['assets/bg/title_main.jpg']), 'First batch must prioritize title_main only');

  // Trigger unhandledrejection -> fallback entry button must reveal and be clickable
  bEnv.win._emit('unhandledrejection', { reason: new Error('test async rejection') });
  assert.strictEqual(bEnv.fallbackOverlay.hidden, false, 'unhandledrejection must reveal fallback entry overlay');
  bEnv.fallbackStartBtn._click();
  assert.strictEqual(bEnv.fallbackOverlay.hidden, true, 'Clicking fallback entry button must clear overlay');
  assert.ok(['prologueBrief', 'chapterCard'].includes(bEnv.win.TSG.Game.scene), 'Fallback start button should enter game cleanly');

  // Verify prologueBrief update(dt) does NOT throw ReferenceError and RAF stays alive
  const rafBefore = bEnv.rafQueue.length;
  bEnv.rafQueue.pop()(Date.now() + 16);
  assert.strictEqual(bEnv.win.TSG.Game._lastRuntimeError, null, 'prologueBrief RAF tick must have zero runtime error');
  assert.ok(bEnv.rafQueue.length >= rafBefore, 'RAF loop must reschedule itself');

  // Verify per-frame render exception does NOT kill RAF loop
  const origRender = bEnv.win.TSG.Game.render;
  bEnv.win.TSG.Game.render = () => { throw new Error('boom'); };
  bEnv.rafQueue.pop()(Date.now() + 32);
  assert.ok(bEnv.win.TSG.Game._lastRuntimeError.includes('boom'), 'Must capture frame render error');
  assert.strictEqual(bEnv.fallbackOverlay.hidden, false, 'Render error must show fallback overlay');
  assert.ok(bEnv.rafQueue.length >= 1, 'RAF loop must continue after caught render exception');
  bEnv.win.TSG.Game.render = origRender;
}

// ═══════════════════════════════════════════════════════════════
// CHECK 3: pointer_hit_offset_px & >=44px hit targets
// ═══════════════════════════════════════════════════════════════
let maxOffsetPx = 0;
for (const vp of [
  { w: 390, h: 844, dpr: 3 },
  { w: 375, h: 667, dpr: 2 },
  { w: 844, h: 390, dpr: 3 },
  { w: 1920, h: 1080, dpr: 2 },
]) {
  const pEnv = createBootEnv(vp.w, vp.h, vp.dpr);
  pEnv.win.TSG.Game.init();
  const m = pEnv.win.TSG.Game.getCanvasMetrics();
  assert.ok(m && m.dpr >= 1 && m.dpr <= 2, 'DPR must clamp cleanly to 1..2');
  for (const target of [{ x: 96, y: 544 }, { x: 876, y: 546 }, { x: 930, y: 70 }, { x: 480, y: 320 }]) {
    const clientX = m.rect.left + m.offsetX + target.x / m.scaleX;
    const clientY = m.rect.top + m.offsetY + target.y / m.scaleY;
    const mapped = pEnv.win.TSG.Game.canvasEventToLogical({ clientX, clientY });
    const err = Math.hypot(mapped.x - target.x, mapped.y - target.y);
    if (err > maxOffsetPx) maxOffsetPx = err;
  }
}
assert.ok(maxOffsetPx < 0.01, `Pointer hit offset too large: ${maxOffsetPx}px`);

// Verify >= 44px touch targets
const L = env.win.TSG.Touch.LAYOUT;
assert.ok(L.CAPSULE.hitW >= 44 && L.CAPSULE.hitH >= 44, 'Capsule hit target must be >= 44x44');
assert.ok(L.BTN_CONFIRM.r * 2 >= 44 && L.BTN_CANCEL.r * 2 >= 44, 'Action buttons must be >= 44px');
for (const sc of L.SHORTCUTS) {
  assert.ok(sc.w >= 44 && sc.h >= 44, `Shortcut ${sc.id} must be >= 44x44`);
}
env.win.TSG.Touch.setEnabled(true);
env.win.TSG.UIHitbox.beginFrame();
env.win.TSG.UIHitbox.register('tiny_44', 300, 300, 24, 24, () => {});
// 24x24 padded to 44x44 => x:290..334, y:290..334
assert.strictEqual(env.win.TSG.UIHitbox.hitTest(291, 291)?.id, 'tiny_44', 'UIHitbox mobile pad must be >= 44px');
assert.strictEqual(env.win.TSG.UIHitbox.hitTest(288, 288), null, 'Outside 44px pad must miss');

// Unified PointerEvent dispatch test (touchstart via pointerdown -> capsule expand works even in portrait)
env.win.TSG.Touch.init(env.canvas);
env.win.TSG.Game.canvas = env.canvas;
env.win.TSG.Game.scene = 'world';
env.win.TSG.Touch.isPortrait = true;
env.win.TSG.Touch.capsuleExpanded = false;
const capX = env.rect.left + 930 * (env.rect.width / 960);
const capY = env.rect.top + 70 * (env.rect.height / 640);
env.win.TSG.Touch.handlePointerEvent('pointerdown', { pointerId: 7, pointerType: 'touch', clientX: capX, clientY: capY, preventDefault() {} });
env.win.TSG.Touch.handlePointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', clientX: capX, clientY: capY, preventDefault() {} });
assert.strictEqual(env.win.TSG.Touch.capsuleExpanded, true, 'Portrait PointerEvent tap on capsule must work (non-blocking)');

// ═══════════════════════════════════════════════════════════════
// CHECK 4: save_restore_turn3 (Win + Loss + Turn 3 save/restore)
// ═══════════════════════════════════════════════════════════════
// 4a. Loss path -> death_protocol unlocks epitaph_gallery
const lossRun = TSG.FivePassesSlice.createRun({ guanYuHp: 20, carriageHp: 80 });
const lossRes = TSG.FivePassesSlice.step(lossRun, 'escort_move', { forceEnemyDmg: 30 });
assert.strictEqual(lossRes.status, 'lost');
assert.strictEqual(lossRun.storyState.hasFlag('a1_e06_five_passes_failed'), true);
assert.strictEqual(lossRun.storyState.epitaph_gallery.length, 1);
assert.strictEqual(lossRun.storyState.epitaph_gallery[0].id, 'guanyu_escort_fallen');
assert.ok(lossRun.storyState.epitaph_gallery[0].premonition && lossRun.storyState.epitaph_gallery[0].farewell && lossRun.storyState.epitaph_gallery[0].epitaph);

// 4b. Win path with Turn 3 save/restore (also tested via TSG.Save.normalize)
const run = TSG.FivePassesSlice.createRun();
assert.strictEqual(run.basis, 'romance');
// Turn 1: cleave pass 0 (dongling)
assert.strictEqual(TSG.FivePassesSlice.step(run, 'cleave').event, 'pass_cleared');
// Turn 2: move to pass 1 (luoyang)
assert.strictEqual(TSG.FivePassesSlice.step(run, 'escort_move').event, 'moved');
// Turn 3: cleave pass 1 (luoyang)
assert.strictEqual(TSG.FivePassesSlice.step(run, 'cleave').event, 'pass_cleared');
assert.strictEqual(run.turn, 3);

// Save at Turn 3 (both slice JSON & full game Save.normalize compatibility)
const snapJson = TSG.FivePassesSlice.serializeRun(run);
const legacySave = { chapterIdx: 3, gold: 500, party: [], storyState: run.storyState.toPlain() };
const normSave = TSG.Save.normalize(legacySave);
assert.strictEqual(normSave.storyState.debt_to_cao, run.storyState.debt_to_cao);
assert.strictEqual(normSave.storyState.flags.pass_dongling_cleared, true);
assert.strictEqual(normSave.storyState.flags.pass_luoyang_cleared, true);

// Legacy old save without storyState migrates cleanly
const oldSave = TSG.Save.normalize({ chapterIdx: 0, gold: 100, party: [] });
assert.strictEqual(oldSave.storyState.debt_to_cao, 100);
assert.strictEqual(JSON.stringify(oldSave.storyState.epitaph_gallery), '[]');

// Restore Turn 3 & verify exact field parity
const restored = TSG.FivePassesSlice.deserializeRun(snapJson);
assert.strictEqual(restored.turn, 3);
assert.strictEqual(restored.pos, 1);
assert.strictEqual(restored.passes[0].cleared, true);
assert.strictEqual(restored.passes[1].cleared, true);
assert.strictEqual(restored.passes[2].cleared, false);
assert.strictEqual(restored.storyState.debt_to_cao, 70);

// Continue restored run to Victory (passes 2, 3, 4 + extract_zone)
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'escort_move').event, 'moved');   // pos 2
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'cleave').event, 'pass_cleared'); // sishui
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'escort_move').event, 'moved');   // pos 3
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'cleave').event, 'pass_cleared'); // xingyang
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'escort_move').event, 'moved');   // pos 4
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'cleave').event, 'pass_cleared'); // huanghe
assert.strictEqual(TSG.FivePassesSlice.step(restored, 'escort_move').event, 'extract_ready'); // pos 5
const winRes = TSG.FivePassesSlice.step(restored, 'extract_zone');
assert.strictEqual(winRes.status, 'won');
assert.strictEqual(restored.storyState.hasFlag('a1_e06_five_passes_cleared'), true);
assert.strictEqual(restored.storyState.hasFlag('a1_e06_wuchao_seen'), true);
assert.strictEqual(restored.storyState.debt_to_cao, 0);
assert.strictEqual(restored.wuchaoCutscene.mode, 'cutscene_only');
assert.strictEqual(restored.wuchaoCutscene.playable, false);

console.log(JSON.stringify({
  result: 'TASK 001 SUITE PASS',
  schema_and_flags: 'pass',
  mobile_390x844_boot: 'pass',
  pointer_hit_offset_px: Number(maxOffsetPx.toFixed(4)),
  save_restore_turn3: 'pass',
  assets: {
    bg: `${pairingAudit.bgReadyCount}/${pairingAudit.bgTotal} (manifest)`,
    portraits: `${pairingAudit.portraitManifestCount}/24 (+${pairingAudit.portraitPendingCount} pending)`,
    orphans: pairingAudit.orphanedPortraits.length,
  },
}));
