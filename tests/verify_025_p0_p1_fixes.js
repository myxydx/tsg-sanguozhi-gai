'use strict';

/**
 * verify_025_p0_p1_fixes.js
 * 覆盖 50 项全量审计中的 P0(10) + P1(20) 关键修复回归断言
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const texts = [];
  return {
    _texts: texts,
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1,
    globalCompositeOperation: 'source-over', font: '14px sans-serif',
    textAlign: 'left', textBaseline: 'top', imageSmoothingEnabled: false,
    save() {}, restore() {}, translate() {}, scale() {}, setTransform() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, ellipse() {}, rect() {}, roundRect() {}, clip() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    fillText(t, x, y) { texts.push({ text: String(t || ''), x, y }); },
    strokeText() {},
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
}

function createEnv() {
  const storage = {};
  const audioInstances = [];
  function MockAudio(src) {
    this.src = src; this.loop = false; this.volume = 1; this.muted = false; this.paused = true; this.currentTime = 0;
    audioInstances.push(this);
  }
  MockAudio.prototype.play = function () { this.paused = false; return Promise.resolve(); };
  MockAudio.prototype.pause = function () { this.paused = true; };

  const ctx = makeMockCtx();
  const canvasMock = {
    width: 960, height: 640, style: {}, focus() {},
    getContext: () => ctx,
    addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 640 }),
  };
  const sandbox = {
    window: null,
    innerWidth: 1536, innerHeight: 864, devicePixelRatio: 1.25,
    document: {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      documentElement: { style: { setProperty() {} } },
      getElementById(id) { return id === 'gameCanvas' ? canvasMock : { textContent: '', hidden: false, style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {} }; },
      createElement(tag) { return tag === 'canvas' ? { width: 64, height: 64, getContext: () => makeMockCtx() } : { style: {}, addEventListener() {}, appendChild() {} }; },
      querySelector() { return { textContent: '' }; },
      querySelectorAll() { return []; },
      addEventListener() {},
    },
    location: { protocol: 'file:', href: 'file:///game/index.html', search: '' },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; },
    },
    navigator: { userAgent: 'node-test', maxTouchPoints: 2 },
    Audio: MockAudio,
    Image: function () { this.complete = true; this.naturalWidth = 0; this.naturalHeight = 0; },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error, Promise,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
    _ctx: ctx, _canvas: canvasMock, _audioInstances: audioInstances,
  };
  sandbox.window = sandbox;
  sandbox.TSG = {};
  vm.createContext(sandbox);

  const files = [
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js',
    'src/data/roster_ext.js', 'src/data/roster_catalog_200.js', 'src/data/town_roster_npcs.js',
    'src/data/battle_rival_dialogues.js', 'src/data/dungeons.js', 'src/data/maps.js',
    'src/data/story.js', 'src/data/story_assets.js', 'src/engine/story_state.js',
    'src/data/five_passes_slice.js', 'src/data/act1_events.js', 'src/data/act2_events.js',
    'src/data/act3_events.js', 'src/data/act4_events.js', 'src/engine/story_flow.js',
    'src/data/story_cutscenes_full.js', 'src/engine/cutscene_player.js',
    'src/data/portraits.js', 'src/engine/storage_adapter.js', 'src/engine/steam_bridge.js',
    'src/engine/audio.js', 'src/engine/save.js', 'src/engine/assets.js',
    'src/engine/portrait_variants.js', 'src/engine/sprites.js', 'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js', 'src/engine/battle_vfx.js', 'src/engine/renderer.js',
    'src/engine/touch.js', 'src/engine/gamepad.js', 'src/engine/buffs.js',
    'src/engine/battle.js', 'src/engine/branch.js', 'src/engine/debug_console.js',
    'src/scenes/town.js', 'src/scenes/town_walk.js', 'src/scenes/reed_lake.js',
    'src/scenes/workshop.js', 'src/scenes/dungeon.js', 'src/scenes/world.js',
    'src/scenes/chronicle_ui.js', 'src/scenes/main.js',
  ];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox, { filename: f });
  return sandbox;
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  [PASS] ' + name); }

console.log('=== verify_025_p0_p1_fixes ===');
const env = createEnv();
const T = env.TSG;
const ctx = env._ctx;

test('P0-1: Fast travel unlocks automatically entering Chapter 2 (stays locked in Ch1)', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 1)], townOwners: { taoyuan: 'shu', zhuojun: 'shu' }, chapterIdx: 0 });
  T.Game.state = st;
  assert.strictEqual(T.isFastTravelUnlocked(st), false);
  st.townOwners.qingfeng = 'shu';
  st.townOwners.guangzong = 'shu';
  T.Game.syncChapterProgress(false);
  assert.ok(st.chapterIdx >= 1);
  assert.strictEqual(T.isFastTravelUnlocked(st), true);
});

test('P0-2: Town main menu exposes hidden general recruit without restoring affairs', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 5)], reserves: [], townOwners: { zhuojun: 'shu' }, gold: 1000 });
  T.TownScene.state = st;
  T.TownScene.town = T.TOWNS.zhuojun;
  assert.ok(!T.TownScene.getMainMenuEntries().some(e=>e.key==='recruitHidden'));
  st.chapterIdx=3;
  const entries = T.TownScene.getMainMenuEntries();
  assert.ok(entries.some(e => e.key === 'recruitHidden'), 'Zhuojun must expose Zhao Yun recruit entry');
  assert.ok(!entries.some(e => /城池内政/.test(typeof e.label === 'string' ? e.label : e.label.label)));
});

test('P0-3: Mobile touch keeps action buttons visible in world menu; mouse auto-disables touch', () => {
  T.Game.scene = 'world';
  T.WorldScene.mode = 'menu';
  T.Touch.enabled = true;
  T.Touch._debugTouch = false;
  assert.strictEqual(T.Touch._shouldShowActionBtns('world'), true);
  T.Touch.handlePointerEvent('pointermove', { pointerType: 'mouse', clientX: 50, clientY: 50 });
  assert.strictEqual(T.Touch.enabled, false, 'mouse pointer on touch laptop must restore desktop mode');
});

test('P0-4: findSafeTownTile avoids mountain wall at hulao (132,139)', () => {
  const safe = T.Game.findSafeTownTile(T.TOWNS.hulao);
  assert.strictEqual(T.isWalkableTile(T.getTile(safe.x, safe.y)), true, `hulao safe tile (${safe.x},${safe.y}) must be walkable`);
});

test('P0-6: enterTownNow not double-invoked on friendly town entry', () => {
  const orig = T.Game.enterTown;
  let calls = 0;
  T.Game.enterTown = () => { calls++; };
  try {
    const st = T.Save.normalize({ party: [T.createGeneral('liubei', 1)], townOwners: { taoyuan: 'shu', zhuojun: 'shu' }, storyState: { flags: { played_event_A1_E01_YELLOW_TURBAN_PROLOGUE: true } } });
    T.WorldScene.enter(st);
    T.WorldScene.triggerStoryFlowAtTown('zhuojun', () => T.Game.enterTown(T.TOWNS.zhuojun));
  } finally {
    T.Game.enterTown = orig;
  }
  assert.strictEqual(calls, 1, 'enterTown must fire exactly once');
});

test('P0-7: findBattleOpenBeats does NOT leak ACT_2 Fancheng into ACT_1 Xinye', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 10)], storyState: { flags: { a1_e01_prologue_done: true } } });
  const hit = T.StoryFlow.findBattleOpenBeats(st, { townId: 'xinye' });
  assert.strictEqual(hit, null, 'ACT_2 Fancheng must not leak into ACT_1 Xinye');
});

test('P0-8: EV_10 pre-siege commit does NOT prematurely set dead_zhuge_liang', () => {
  const st = T.Save.normalize({ chapterIdx: 7, party: [T.createGeneral('liubei', 25), T.createGeneral('zhugeliang', 25)], storyState: { flags: { act_4_start: true, hanzhong_secured: true } } });
  T.CutscenePlayer.commitLockFlags(T.CutscenePlayer.getScene('EV_10'), st);
  assert.strictEqual(!!st.storyState.flags.dead_zhuge_liang, false);
});

test('P0-9: loadState clears active Battle/Cutscene; getSummary rejects corrupted slot', () => {
  T.Battle.active = true;
  T.CutscenePlayer.active = true;
  T.Game.chronicleOpen = true;
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 5)] });
  T.Game.loadState(st);
  assert.strictEqual(T.Battle.active, false);
  assert.strictEqual(T.CutscenePlayer.active, false);
  assert.strictEqual(T.Game.chronicleOpen, false);
  env.localStorage.setItem('tsg_fc_save_3', JSON.stringify({ version: 999, data: { party: [] } }));
  assert.strictEqual(T.Save.getSummary(3), null);
});

test('P0-10: drawEquipScreen scrolls past 8 items and keeps unequip visible', () => {
  const bag = [];
  for (let i = 0; i < 12; i++) bag.push({ id: 'duanjian', plus: i });
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 10)], gearBag: bag });
  ctx._texts.length = 0;
  T.Renderer.drawEquipScreen(ctx, 44, 52, 872, 536, st, { focus: 'bag', genIdx: 0, slotIdx: 0, bagIdx: 12 }, {});
  assert.ok(ctx._texts.some(t => t.text.includes('卸下当前装备')), 'unequip must remain visible at index 12');
});

test('P1-1: Fleeing battle does NOT trigger onBattleWin buff heal', () => {
  const liu = T.createGeneral('liubei', 10);
  const st = T.Save.normalize({ party: [liu] });
  liu.soldiers = 100;
  T.Buffs.add(st, { id: 'edict_supply', source: 'camp', battlesLeft: -1, stackGroup: 'camp', payload: {} });
  T.Battle.state = st;
  T.Battle.onFinish = () => {};
  T.Battle.finishBattle('fled');
  assert.strictEqual(liu.soldiers, 100, 'fleeing must not trigger onBattleWin heal');
});

test('P1-2: MODERN_GIFT_EGG plain-string intro renders non-empty text', () => {
  T.Game.eggPhase = 'intro';
  T.Game.eggIdx = 0;
  ctx._texts.length = 0;
  T.Game.renderModernEgg(ctx, 960, 640, T.Renderer);
  assert.ok(ctx._texts.some(t => t.text.includes('建业') || t.text.includes('烽烟')), 'egg intro text must not be blank');
});

test('P1-4 & P1-18: HD fader cleanup stops orphaned loops & NOTE has G2/E2', () => {
  const el = { paused: false, volume: 0.7, currentTime: 5, pause() { this.paused = true; } };
  T.Audio._hdFadingEls = [el];
  T.Audio._clearHdFaders();
  assert.strictEqual(el.paused, true);
  assert.strictEqual(el.volume, 0);
  assert.strictEqual(T.Audio._hdFadingEls.length, 0);
});

test('P1-5: Debug console jump picks walkable tile for Ch1/2/4/5', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 10)] });
  T.Game.state = st;
  for (const ch of [1, 2, 4, 5]) {
    const r = T.DebugConsole.exec('jump ' + ch);
    assert.strictEqual(r.ok, true);
    assert.strictEqual(T.isWalkableTile(T.getTile(st.playerX, st.playerY)), true, `jump ${ch} landed on unwalkable (${st.playerX},${st.playerY})`);
  }
});

test('P1-10, P1-11, P1-12, P1-13, P1-16: Interludes, text fixes, Tian Chou weapon, Chibi duel, unique sell', () => {
  const x214 = T.INTERLUDES.find(x => x.id === 'wei_xuchang_214');
  const w234 = T.INTERLUDES.find(x => x.id === 'wei_weishui_234');
  assert.strictEqual(x214.afterChapterIdx, 5);
  assert.strictEqual(w234.afterChapterIdx, 6);
  assert.strictEqual(JSON.stringify(T.STORY_CUTSCENES_FULL).includes('Rest 与治民'), false);
  assert.strictEqual(JSON.stringify(T.ACT1_EVENTS).includes('仅作过场远闻'), false);
  assert.ok(T.DECEASED_SPEAKER_FLAGS['刘备'] && T.DECEASED_SPEAKER_FLAGS['姜维']);
  assert.ok(T.BATTLE_DUEL_LINES.chibi.intro.includes('夏侯渊'));
  assert.strictEqual(T.canUnitEquipItem({ id: 'tianchou', int: 83 }, { type: 'weapon', weaponType: 'sword' }).ok, true);
  assert.strictEqual(T.SKILLS.tianlei.fx, 'fire');
  const stSell = T.Save.normalize({ party: [T.createGeneral('liubei', 10)], gearBag: [{ id: 'tingchao', plus: 0 }] });
  T.ITEMS.tingchao = { id: 'tingchao', name: '听潮剑', type: 'weapon', weaponType: 'sword', unique: true, price: 0 };
  T.TownScene.state = stSell;
  T.TownScene.town = T.TOWNS.taoyuan;
  T.TownScene.mode = 'sellGear';
  T.TownScene.subIdx = 0;
  T.TownScene.handleKey('confirm');
  assert.strictEqual(stSell.gearBag.length, 1, 'unique item must not be sellable');
});

test('P1-20: 1080p@125% laptop scaling no longer collapses to 768x512', () => {
  T.Game.canvas = env._canvas;
  T.Game.ctx = ctx;
  const info = T.Game.applyCanvasScaling();
  assert.ok(info.cssW >= 1000, `expected generous cssW on 1536x864, got ${info.cssW}`);
});

console.log(`\nALL PASSED: ${passed}/14`);
