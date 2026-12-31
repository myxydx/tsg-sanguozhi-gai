'use strict';

/**
 * verify_026_p2_fixes.js
 * 覆盖 50 项全量审计中的 P2（20 项）关键修复回归断言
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
  const ctx = makeMockCtx();
  const canvasMock = {
    width: 960, height: 640, style: {}, focus() {},
    getContext: () => ctx, addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 640 }),
  };
  const sandbox = {
    window: null, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    document: {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      documentElement: { style: { setProperty() {} } },
      getElementById(id) { return id === 'gameCanvas' ? canvasMock : { textContent: '', hidden: false, style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {} }; },
      createElement(tag) { return tag === 'canvas' ? { width: 64, height: 64, getContext: () => makeMockCtx() } : { style: {}, addEventListener() {}, appendChild() {} }; },
      querySelector() { return { textContent: '' }; }, querySelectorAll() { return []; }, addEventListener() {},
    },
    location: { protocol: 'file:', href: 'file:///game/index.html', search: '' },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; },
    },
    navigator: { userAgent: 'node-test', maxTouchPoints: 0 },
    Audio: function () { this.paused = true; this.play = () => Promise.resolve(); this.pause = () => { this.paused = true; }; },
    Image: function () { this.complete = true; this.naturalWidth = 0; this.naturalHeight = 0; },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error, Promise,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
    _ctx: ctx, _canvas: canvasMock,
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

console.log('=== verify_026_p2_fixes ===');
const env = createEnv();
const T = env.TSG;
const ctx = env._ctx;

test('P2-1: EV_08 does not skip Guandu prelude while EV_05 preserves skipPrelude:true', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 10)], storyState: { flags: { act_3_start: true, xuzhou_dispersed: true } } });
  let opts08 = null;
  assert.strictEqual(T.CutscenePlayer.playScene('EV_08', st, { force: true, onBattleHandoff(o) { opts08 = o; } }), true);
  while (T.CutscenePlayer.isActive()) T.CutscenePlayer.advance();
  assert.strictEqual(opts08.skipPrelude, false);

  let opts05 = null;
  assert.strictEqual(T.CutscenePlayer.playScene('EV_05', st, { force: true, onBattleHandoff(o) { opts05 = o; } }), true);
  while (T.CutscenePlayer.isActive()) T.CutscenePlayer.advance();
  assert.strictEqual(opts05.skipPrelude, true);
});

test('P2-2: Dead Zhuge Liang invalidates Bagua formation during active battle', () => {
  const zgl = T.createGeneral('zhugeliang', 20);
  const party = [T.createGeneral('liubei', 20), T.createGeneral('guanyu', 20), T.createGeneral('zhangfei', 20), T.createGeneral('zhaoyun', 20), zgl];
  const st = T.Save.normalize({ party, strategistId: 'zhugeliang', formation: 'bagua' });
  T.Battle.active = true;
  assert.strictEqual(T.canUseFormation(st, 'bagua').ok, true);
  zgl.soldiers = 0;
  assert.strictEqual(T.canUseFormation(st, 'bagua').ok, false);
  T.Battle.active = false;
});

test('P2-3 & P2-6: manualCommands has [6]=敌情 and [7]=阵型; fengshi preview shows ranges', () => {
  assert.strictEqual(T.Battle.manualCommands[6], '敌情');
  assert.strictEqual(T.Battle.manualCommands[7], '阵型');
  const txt = T.formatFormationPreview(T.FORMATIONS.fengshi);
  assert.ok(txt.includes('0.90~1.45'), `expected range in fengshi preview, got: ${txt}`);
  assert.ok(txt.includes('0.80~1.20'), `expected def range in fengshi preview, got: ${txt}`);
});

test('P2-4: drawLocalTaskMinimap expands window and draws offscreen direction label', () => {
  const st = T.Save.normalize({ party: [T.createGeneral('liubei', 1)], playerX: 220, playerY: 40, chapterIdx: 0 });
  ctx._texts.length = 0;
  T.Renderer.drawLocalTaskMinimap(ctx, 802, 54, 146, 88, st);
  assert.strictEqual(T.getFieldTargets(st)[0],'taoyuan');
  assert.ok(!ctx._texts.some(t => t.text.includes('清风寨')));
  st.recruitedBrothers.zhangfei = true;
  assert.strictEqual(T.getFieldTargets(st)[0],'zhuojun');
  st.recruitedBrothers.guanyu = st.recruitedBrothers.oathDone = true;
  ctx._texts.length = 0;
  T.Renderer.drawLocalTaskMinimap(ctx, 802, 54, 146, 88, st);
  assert.ok(ctx._texts.some(t => t.text.includes('→') && t.text.includes('清风寨')));
});

test('P2-5 & P2-16: Hangu Pass east road carved; Changan/Xuchang zones match late-game tiers', () => {
  for (let x = 114; x <= 140; x++) {
    assert.strictEqual(T.isWalkableTile(T.getTile(x, 81)), true, `Hangu Pass blocked at (${x}, 81)`);
  }
  assert.ok(T.getZoneAt(114, 81).lvRange[0] >= 20, 'Changan zone must be >= Lv.20');
  assert.ok(T.getZoneAt(270, 156).lvRange[0] >= 25, 'Xuchang zone must be >= Lv.25');
});

test('P2-10: All 8 BGM mp3 exist on disk; muted persists across savePrefs/loadPrefs; epitaph BGM fires', () => {
  const cat = T.Assets.CATALOG.audio;
  assert.strictEqual(Object.keys(cat).length, 8);
  assert.ok(Object.values(cat).every(a => fs.existsSync(path.join(ROOT, a.path))));
  T.Audio.muted = true;
  T.Audio.savePrefs();
  T.Audio.muted = false;
  T.Audio.loadPrefs();
  assert.strictEqual(T.Audio.muted, true);
  T.Audio.muted = false;
  T.Audio.savePrefs();
  T.Game.showStoryEpitaphCards([{ id: 't', name: '测试', style: 'black_screen_white_text' }]);
  assert.strictEqual(T.Audio.bgmName, 'epitaph');
  T.Game.dismissStoryEpitaph();
});

test('P2-13 & P2-14: Late-game consumables exist; Jiang Wei can wield bow/fan/spear including Shenbinu', () => {
  assert.ok(T.ITEMS.dachixindan && T.ITEMS.dachixindan.power === 1600);
  assert.ok(T.ITEMS.ningshendan && T.ITEMS.ningshendan.power === 55);
  assert.ok(T.SHOPS[3].includes('dachixindan') && T.SHOPS[3].includes('ningshendan'));
  const jw = T.createGeneral('jiangwei', 25);
  assert.strictEqual(T.canUnitEquipItem(jw, T.ITEMS.shenbinu).ok, true);
  assert.strictEqual(T.canUnitEquipItem(T.createGeneral('guanyu', 25), T.ITEMS.shenbinu).ok, false);
});

test('P2-17: Dungeon faster step & cancel opens field menu before exit confirmation', () => {
  assert.ok(T.DungeonScene.moveDuration <= 0.17);
  T.DungeonScene.mode = 'explore';
  T.DungeonScene.handleKey('cancel');
  assert.strictEqual(T.DungeonScene.mode, 'menu');
  T.DungeonScene.handleKey('up');
  T.DungeonScene.handleKey('confirm');
  assert.strictEqual(T.DungeonScene.mode, 'exitConfirm');
  T.DungeonScene.handleKey('cancel');
  assert.strictEqual(T.DungeonScene.mode, 'explore');
});

test('P2-20: maps.js cleansed of Dragon Seal/Black Fog; forge_5 achievable via wins', () => {
  const mapsTxt = fs.readFileSync(path.join(ROOT, 'src/data/maps.js'), 'utf8');
  assert.strictEqual(/龙玺|黑雾|灵脉/.test(mapsTxt), false, 'maps.js must not retain fantasy Dragon Seal terms');
  const f5 = T.ACHIEVEMENTS.find(a => a.id === 'forge_5');
  assert.strictEqual(f5.check({ stats: { battlesWon: 8 } }), true);
});

console.log(`\nALL PASSED: ${passed}/9`);
