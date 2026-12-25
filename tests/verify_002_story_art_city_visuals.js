'use strict';

/**
 * Task 002 综合无头验收脚本（零依赖 Node.js vm）
 * 覆盖：
 *  1. act1_story_wired: data/story/acts.json & act1_events.json 一致性、招募事件、挽歌卡、5阶段场景流、StoryState 存读档 flags 持久化
 *  2. core6_portraits_and_sprites: data/assets/characters_manifest.json、核心6将立绘与2帧(idle/attack)小人绘制与缺图回退
 *  3. city_biomes_4_distinct: 4套生态(north_plains/jing_river/shu_mountain/nanzhong_mist)渲染指纹两两不同、全28城池配对、未映射兜底
 *  4. boot_fallback_no_block: 缺图不抛错、不阻塞首帧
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
  const rects = [];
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
    fillRect(x, y, w, h) { rects.push(`${Math.round(x)},${Math.round(y)},${Math.round(w)},${Math.round(h)}:${this._fs}`); },
    strokeRect: noop,
    clearRect: noop,
    fillText(s) { texts.push(String(s)); },
    strokeText: noop,
    drawImage: noop,
    _colors: colors,
    _rects: rects,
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
loadInto(ctx, 'src/data/act1_events.js');
loadInto(ctx, 'src/engine/story_flow.js');
loadInto(ctx, 'src/engine/assets.js');
loadInto(ctx, 'src/engine/char_art_loader.js');
loadInto(ctx, 'src/scenes/town_walk.js');

const TSG = sandbox.TSG;

// Mock minimal Renderer for TownWalkScene / StoryFlow
TSG.Renderer = {
  drawBox: (c, x, y, w, h) => { c.fillRect(x, y, w, h); },
  drawText: (c, s, x, y, col) => { if (col) c.fillStyle = col; c.fillText(String(s)); },
  drawWrappedText: (c, s) => { c.fillText(String(s)); },
  drawTile: (c, ch, x, y) => { c.fillRect(x, y, 32, 32); },
  drawTreasure: () => {},
  drawPlayerSprite: () => {},
};
TSG.Sprites = {
  portraitCalls: [],
  battleCalls: [],
  drawPortrait(c, u) { this.portraitCalls.push(u.id); },
  drawBattle(c, u, frame, x, y, sc, flipX, flash, state) { this.battleCalls.push({ id: u.id, frame, state, flipX }); },
};
TSG.Audio = { playBGM() {}, playSFX() {} };

// ═══════════════════════════════════════════════════════════════
// CHECK 1: act1_story_wired
// ═══════════════════════════════════════════════════════════════
const actsDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/acts.json'), 'utf8'));
const act1Disk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act1_events.json'), 'utf8'));

assert.strictEqual(actsDisk.acts.length, 4, 'acts.json must have 4 acts');
assert.strictEqual(actsDisk.acts[0].id, 'ACT_1');
assert.strictEqual(actsDisk.acts[0].status, 'ready');
for (const aid of ['ACT_1', 'ACT_2', 'ACT_3', 'ACT_4']) {
  const act = actsDisk.acts.find(a => a.id === aid);
  assert.ok(act && act.status === 'ready', `${aid} must be ready`);
}
assert.strictEqual(JSON.stringify(act1Disk), JSON.stringify(TSG.ACT1_EVENTS), 'act1_events.json must match TSG.ACT1_EVENTS');
assert.strictEqual(JSON.stringify(actsDisk), JSON.stringify(TSG.ACTS_INDEX), 'acts.json must match TSG.ACTS_INDEX');

// Validate required recruit events & black_screen_white_text epitaph hook
const ids = act1Disk.events.map(e => e.id);
for (const reqId of ['A1_E02_REC_GUAN_ZHANG', 'A1_E08_THREE_VISITS_LONGZHONG', 'A1_E09_CHANGBAN_REC_ZHAO']) {
  assert.ok(ids.includes(reqId), `Missing required ACT_1 recruit event: ${reqId}`);
}
const epEvt = act1Disk.events.find(e => e.stage === 'EpitaphCard');
assert.ok(epEvt && epEvt.epitaph_card && epEvt.epitaph_card.style === 'black_screen_white_text', 'EpitaphCard must use black_screen_white_text');

// Run full StoryFlow sequence & verify all 5 stages visited + save/restore preserves all flags
const ss = TSG.StoryState.create();
const runner = TSG.StoryFlow.createRunner(ss, TSG.ACT1_EVENTS);
while (true) {
  const step = runner.stepNext();
  if (step.done) break;
  assert.strictEqual(step.ok, true, `StoryFlow step failed: ${JSON.stringify(step)}`);
}
assert.strictEqual(
  JSON.stringify(runner.visitedStages),
  JSON.stringify(['Cutscene', 'PreBattleDialogue', 'BattleSlice', 'Settlement', 'EpitaphCard']),
  'ACT_1 must traverse all 5 stages in exact order'
);
assert.ok(runner.activeEpitaph, 'Runner should expose activeEpitaph after EpitaphCard');
const epCtx = makeTracingCtx();
assert.strictEqual(TSG.StoryFlow.renderEpitaphCard(epCtx, 960, 640, runner.activeEpitaph), true);
assert.ok(epCtx._colors.has('#0E0D0C') && epCtx._colors.has('#E6DEC8'), 'Epitaph card must render black screen + white text');
// Idle epitaph card must return false (non-blocking)
runner.dismissEpitaph();
assert.strictEqual(TSG.StoryFlow.renderEpitaphCard(epCtx, 960, 640, runner.activeEpitaph), false);

// Save/restore StoryState and verify every declared flag persisted
const restoredSS = TSG.StoryState.deserialize(ss.serialize());
for (const f of act1Disk.declared_flags) {
  assert.strictEqual(restoredSS.hasFlag(f), true, `Flag ${f} must persist across save/restore`);
}
assert.strictEqual(restoredSS.epitaph_gallery.length, 1);

// ═══════════════════════════════════════════════════════════════
// CHECK 2: core6_portraits_and_sprites + boot_fallback_no_block
// ═══════════════════════════════════════════════════════════════
const charManifestDisk = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/assets/characters_manifest.json'), 'utf8'));
const expectedCore6 = ['liu_bei', 'guan_yu', 'zhang_fei', 'zhao_yun', 'cao_cao', 'zhuge_liang'];
assert.strictEqual(JSON.stringify(Object.keys(charManifestDisk.characters)), JSON.stringify(expectedCore6));
assert.strictEqual(JSON.stringify(charManifestDisk), JSON.stringify(TSG.CharArtLoader.MANIFEST));

let preloadDoneAudit = null;
TSG.CharArtLoader.preloadCore6((audit) => { preloadDoneAudit = audit; });
assert.ok(preloadDoneAudit && preloadDoneAudit.total === 6, 'preloadCore6 must complete non-blockingly even when assets fail');

const artCtx = makeTracingCtx();
for (const cid of expectedCore6) {
  const entry = TSG.CharArtLoader.getEntry(cid);
  assert.ok(entry && fs.existsSync(path.join(ROOT, entry.portrait)), `Core6 portrait missing on disk: ${cid}`);
  // Dialogue portrait fallback works cleanly without throwing
  const pRes = TSG.CharArtLoader.drawDialoguePortrait(artCtx, cid, 40, 40, 80);
  assert.strictEqual(pRes.ok, true);
  // 2-frame idle & attack mini-sprites
  const i0 = TSG.CharArtLoader.drawMiniSprite(artCtx, cid, 'idle', 100, 100, 2, { frame: 0 });
  const i1 = TSG.CharArtLoader.drawMiniSprite(artCtx, cid, 'idle', 100, 100, 2, { frame: 1 });
  const a1 = TSG.CharArtLoader.drawMiniSprite(artCtx, cid, 'attack', 100, 100, 2, { frame: 1, flipX: true });
  assert.strictEqual(i0.frameIdx, 0);
  assert.strictEqual(i1.frameIdx, 1);
  assert.strictEqual(a1.animState, 'attack');
}
assert.strictEqual(TSG.Sprites.portraitCalls.length, 6, 'Fallback pixel portraits must fire when HD image not loaded');
assert.strictEqual(TSG.Sprites.battleCalls.length, 18, '2-frame idle/attack mini-sprites must draw all 6 core chars');

// Verify all 6 external 2-frame spritesheets exist as valid 96x48 PNGs & MANIFEST.battle entries
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
assert.strictEqual(Object.keys(TSG.Assets.MANIFEST.battle || {}).length, 36, 'MANIFEST.battle must register all 36 2-frame sheets');
for (const cid of expectedCore6) {
  const entry = TSG.CharArtLoader.getEntry(cid);
  assert.ok(entry && typeof entry.spriteSheet === 'string' && entry.spriteSheet.endsWith('_2f.png'), `${cid} must declare *_2f.png spriteSheet`);
  const fullPath = path.join(ROOT, entry.spriteSheet);
  assert.ok(fs.existsSync(fullPath), `Spritesheet missing on disk: ${entry.spriteSheet}`);
  const buf = fs.readFileSync(fullPath);
  assert.ok(buf.length > 100 && buf.subarray(0, 8).equals(PNG_SIG), `${entry.spriteSheet} must be a valid PNG`);
  assert.strictEqual(buf.readUInt32BE(16), 96, `${entry.spriteSheet} width must be 96`);
  assert.strictEqual(buf.readUInt32BE(20), 48, `${entry.spriteSheet} height must be 48`);
}

// Second sandbox with onload mock Image (96x48) verifies real spritesheet slicing (sx=0 idle, sx=48 attack)
const readyDrawCalls = [];
const readySandbox = {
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
        this.complete = true;
        if (String(v).endsWith('_2f.png')) {
          this.naturalWidth = 96;
          this.naturalHeight = 48;
        } else {
          this.naturalWidth = 1024;
          this.naturalHeight = 1024;
        }
        if (typeof this.onload === 'function') this.onload();
      },
    });
  },
  document: { getElementById: () => null, createElement: () => ({ width: 40, height: 40, getContext: () => makeTracingCtx() }) },
  Date: { now: () => 0 },
  console,
};
readySandbox.window = readySandbox;
const readyCtx = vm.createContext(readySandbox);
loadInto(readyCtx, 'src/config.js');
loadInto(readyCtx, 'src/engine/assets.js');
loadInto(readyCtx, 'src/engine/sprites.js');
loadInto(readyCtx, 'src/engine/char_art_loader.js');

// Validate bespoke caocao 24x24 matrices
const caoBespoke = readySandbox.TSG.Sprites.BESPOKE_BATTLE.caocao;
assert.ok(caoBespoke, 'BESPOKE_BATTLE.caocao must exist');
for (const fIdx of [0, 1, 2]) {
  assert.strictEqual(caoBespoke[fIdx].length, 24, `caocao frame ${fIdx} must have 24 rows`);
  for (const row of caoBespoke[fIdx]) assert.strictEqual(row.length, 24, `caocao frame ${fIdx} row length must be 24`);
}

// Mark portrait pre-cached to confirm spriteSheet still loads cleanly (decoupled from portrait early-return)
readySandbox.TSG.Assets.portraits.liubei = { complete: true, naturalWidth: 1024, naturalHeight: 1024 };
let readyAudit = null;
readySandbox.TSG.CharArtLoader.preloadCore6((a) => { readyAudit = a; });
assert.ok(readyAudit && readyAudit.characters.every(c => c.sprite === 'ready'), 'All 6 core spritesheets must report ready');

const sheetCtx = makeTracingCtx();
sheetCtx.drawImage = (...args) => { readyDrawCalls.push(args); };
for (const cid of expectedCore6) {
  const rIdle = readySandbox.TSG.CharArtLoader.drawMiniSprite(sheetCtx, cid, 'idle', 10, 20, 2, { frame: 0 });
  const rAtk = readySandbox.TSG.CharArtLoader.drawMiniSprite(sheetCtx, cid, 'attack', 10, 20, 2, { frame: 1 });
  assert.strictEqual(rIdle.source, 'spritesheet', `${cid} idle must draw from spritesheet`);
  assert.strictEqual(rAtk.source, 'spritesheet', `${cid} attack must draw from spritesheet`);
}
// Check first two drawImage calls for liu_bei: sx=0 (idle) and sx=48 (attack), sw=48, sh=48
assert.strictEqual(readyDrawCalls[0][1], 0, 'idle frame must slice sx=0');
assert.strictEqual(readyDrawCalls[0][3], 48, 'idle frame sw must be 48');
assert.strictEqual(readyDrawCalls[1][1], 48, 'attack frame must slice sx=48');
assert.strictEqual(readyDrawCalls[1][3], 48, 'attack frame sw must be 48');

// Verify TSG.Sprites.drawBattle slices 2-frame external sheets via unit.id OR unit.id + '_2f'
const sbDrawCalls = [];
const sbCtx = makeTracingCtx();
sbCtx.drawImage = (...args) => { sbDrawCalls.push(args); };
const origGet = readySandbox.TSG.Assets.get;
readySandbox.TSG.Assets.get = (cat, key) => (cat === 'battle' && key === 'caocao_2f' ? { complete: true, naturalWidth: 96, naturalHeight: 48 } : origGet.call(readySandbox.TSG.Assets, cat, key));
readySandbox.TSG.Sprites.drawBattle(sbCtx, { id: 'caocao', weaponType: 'sword' }, 0, 10, 20, 2, false, false, 'idle');
readySandbox.TSG.Sprites.drawBattle(sbCtx, { id: 'caocao', weaponType: 'sword' }, 2, 10, 20, 2, false, false, 'attack');
assert.strictEqual(sbDrawCalls[0][1], 0, 'drawBattle 2-frame idle sx=0 via *_2f fallback');
assert.strictEqual(sbDrawCalls[1][1], 48, 'drawBattle 2-frame attack sx=48 via *_2f fallback');

// ═══════════════════════════════════════════════════════════════
// CHECK 3: city_biomes_4_distinct
// ═══════════════════════════════════════════════════════════════
const expectedBiomes = ['north_plains', 'jing_river', 'shu_mountain', 'nanzhong_mist'];
for (const bk of expectedBiomes) {
  assert.ok(TSG.CITY_BIOMES[bk], `Missing biome definition: ${bk}`);
}
// Every town has valid biome and landmark_id
const townIds = Object.keys(TSG.TOWNS);
assert.ok(townIds.length >= 24, `Expected >= 24 towns, got ${townIds.length}`);
for (const tid of townIds) {
  const tw = TSG.TOWNS[tid];
  assert.ok(expectedBiomes.includes(tw.biome), `Town ${tid} has invalid biome: ${tw.biome}`);
  assert.ok(typeof tw.landmark_id === 'string' && tw.landmark_id.length > 0, `Town ${tid} missing landmark_id`);
}
// Unmapped town falls back to north_plains
assert.strictEqual(TSG.getTownBiome({ id: 'unmapped_custom_city' }), 'north_plains');

// Render 4 distinct cities (one per biome) and assert visibly distinct color+rect signatures
const sampleCities = ['zhuojun', 'jingzhou', 'chengdu', 'baidi_v'];
const signatures = new Set();
const dummyState = { gold: 100, party: [{ id: 'liubei', name: '刘备', color: '#B83B2A' }], townHiddenFound: {} };
for (const tid of sampleCities) {
  const tw = TSG.TOWNS[tid];
  TSG.TownWalkScene.enter(dummyState, tw, false);
  const cCtx = makeTracingCtx();
  TSG.TownWalkScene.render(cCtx);
  const sig = `${TSG.TownWalkScene.biomeKey}|${TSG.TownWalkScene.biomeTheme.bg}|${TSG.TownWalkScene.biomeTheme.wallStyle}|${cCtx._rects.slice(0, 6).join(';')}`;
  signatures.add(sig);
}
assert.strictEqual(signatures.size, 4, '4 sample cities must render 4 visibly distinct biome signatures');

// Zero fetch() / zero getImageData() in new engine files
for (const rel of ['src/data/act1_events.js', 'src/engine/story_flow.js', 'src/engine/char_art_loader.js']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
  assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
}

console.log(JSON.stringify({
  result: 'TASK 002 SUITE PASS',
  act1_story_wired: 'pass',
  core6_portraits_and_sprites: 'pass',
  city_biomes_4_distinct: 'pass',
  boot_fallback_no_block: 'pass',
  towns_mapped: townIds.length,
  distinct_signatures: signatures.size,
}));
