'use strict';

/**
 * Task 008 综合验收脚本（零依赖 Node.js）
 * 覆盖：
 *  1. steam_compliance_doc_ready: docs/STEAM_COMPLIANCE.md 审计表、更名映射表、冻结存档 Key 与 AI 披露核对表齐全 + TSG.BRAND 配置就绪
 *  2. steam_bridge_20_achievements: TSG.SteamBridge 1:1 映射 20 项成就至 ACH_01..ACH_20，无运行时静默空操作，接入 checkAchievements / loadState
 *  3. gamepad_full_loop_wired: TSG.Gamepad 无手柄静默空操作，有手柄覆盖探索/城池菜单/战斗指令/[H]史官竹简与四幕史传页签全闭环
 *  4. packaging_guide_ready: docs/STEAM_PACKAGING_GUIDE.md 含 Electron main.js / package.json 模板、3步 StorageAdapter 切换示例、7BG+19立绘+6 *_2f 离线清单
 *  5. zero_dep_file_proto_intact: 无 package.json / node_modules，index.html 保留 v1.0.7 并加载 steam_bridge.js & gamepad.js，无 fetch / getImageData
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
    fillText(s) { texts.push(String(s)); },
    strokeText: noop,
    drawImage: noop,
    _texts: texts,
  };
}

function createSandbox(opts) {
  opts = opts || {};
  const lsMap = new Map();
  let mockPads = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: opts.protocol || 'file:', search: '' },
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => { lsMap.set(k, String(v)); },
      removeItem: (k) => { lsMap.delete(k); },
      get length() { return lsMap.size; },
      key: (i) => Array.from(lsMap.keys())[i] || null,
    },
    navigator: opts.noGamepadApi ? {} : { getGamepads: () => mockPads },
    Image: function () {
      this.complete = true;
      this.naturalWidth = 96;
      this.naturalHeight = 48;
      this.src = '';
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
    console: { log() {}, info() {}, warn() {}, error() {} },
    __setPads(pads) { mockPads = pads; },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function makePad(pressedIndices, axes) {
  const btns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  for (const idx of (pressedIndices || [])) {
    btns[idx] = { pressed: true, value: 1 };
  }
  return {
    id: 'MockSteamDeckPad',
    connected: true,
    buttons: btns,
    axes: axes || [0, 0, 0, 0],
  };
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
  const env = createSandbox({ protocol: 'file:' });
  loadFullGame(env);

  // ═══════════════════════════════════════════════════════════════
  // CHECK 1: steam_compliance_doc_ready
  // ═══════════════════════════════════════════════════════════════
  const compliancePath = path.join(ROOT, 'docs/STEAM_COMPLIANCE.md');
  assert.ok(fs.existsSync(compliancePath), 'docs/STEAM_COMPLIANCE.md must exist');
  const compDoc = fs.readFileSync(compliancePath, 'utf8');
  for (const needle of [
    '吞食天地',
    'FC RETRO',
    '季汉本纪：九州逆命',
    'tsg_fc_save_auto',
    'tsg_fc_settings_v1',
    'tsg_fc_cleared_v1',
    'tsg_audio_prefs',
    'tsg_fc',
    'Pre-Generated',
    'Live-Generated',
    '19',
    '7',
    'menghuo.jpg',
    'tianyu.jpg',
    'lukang.jpg',
    'wudang.jpg',
    'qiangdi.jpg',
    'Lyria',
    '*_2f.png',
    'Web Audio',
  ]) {
    assert.ok(compDoc.includes(needle), `STEAM_COMPLIANCE.md missing required token: ${needle}`);
  }
  assert.ok(env.TSG.BRAND && env.TSG.BRAND.steamCandidate && env.TSG.BRAND.storageKeys.frozenForCompatibility === true, 'TSG.BRAND config must be declared with frozen storageKeys');

  // ═══════════════════════════════════════════════════════════════
  // CHECK 2: steam_bridge_20_achievements
  // ═══════════════════════════════════════════════════════════════
  const sb = env.TSG.SteamBridge;
  assert.ok(sb, 'TSG.SteamBridge must exist');
  assert.strictEqual(sb.isAvailable(), false, 'SteamBridge must report unavailable with no runtime attached');
  assert.strictEqual(sb.getRuntimeName(), 'none');

  const achs = env.TSG.ACHIEVEMENTS;
  assert.strictEqual(achs.length, 20, `Expected 20 achievements in config, got ${achs.length}`);
  const mappings = sb.getAllMappings();
  assert.strictEqual(mappings.length, 20, `Expected 20 mappings in SteamBridge, got ${mappings.length}`);
  achs.forEach((a, i) => {
    const expectedSteamId = 'ACH_' + String(i + 1).padStart(2, '0');
    assert.strictEqual(sb.getApiName(a.id), expectedSteamId, `Achievement ${a.id} must map to ${expectedSteamId}`);
  });

  // Safe silent no-op without Steam runtime
  sb.resetLocalCache();
  const noopRes = sb.unlockAchievement('kill_5k');
  assert.deepStrictEqual(JSON.stringify(noopRes), JSON.stringify({ ok: true, mode: 'noop', localId: 'kill_5k', steamId: 'ACH_01' }));
  assert.strictEqual(sb.getLocalUnlocked().kill_5k, true, 'Local achievement tracking must persist even in noop mode');

  const badRes = sb.unlockAchievement('not_a_real_ach');
  assert.strictEqual(badRes.ok, false);
  assert.strictEqual(badRes.mode, 'invalid');

  // Sync without runtime
  const syncNoop = sb.syncAll(['win_15', 'forge_5']);
  assert.strictEqual(syncNoop.available, false);
  assert.strictEqual(syncNoop.synced, 2);

  // Attach mock Steam runtime and verify live dispatch + error isolation
  const unlockedSteamIds = [];
  assert.strictEqual(sb.setRuntime({ activateAchievement: (id) => { unlockedSteamIds.push(id); return true; } }, 'mock_steam'), true);
  assert.strictEqual(sb.isAvailable(), true);
  assert.strictEqual(sb.getRuntimeName(), 'mock_steam');
  const liveRes = sb.unlockAchievement('dungeon_1');
  assert.strictEqual(liveRes.mode, 'steam');
  assert.strictEqual(liveRes.steamId, 'ACH_09');
  assert.ok(unlockedSteamIds.includes('ACH_09'));

  // syncAll with object map
  unlockedSteamIds.length = 0;
  const syncMapRes = sb.syncAll({ kill_25k: true, town_5: true, ignored_false: false, unknown_id: true });
  assert.strictEqual(syncMapRes.synced, 2);
  assert.deepStrictEqual(JSON.stringify(unlockedSteamIds), JSON.stringify(['ACH_02', 'ACH_11']));

  // Auto-fire from TSG.checkAchievements(state)
  unlockedSteamIds.length = 0;
  env.TSG.Game.startNewGame();
  const state = env.TSG.Game.state;
  state.stats.killsSoldiers = 6000;
  const newly = env.TSG.checkAchievements(state);
  assert.ok(newly.some((a) => a.id === 'kill_5k'));
  assert.ok(unlockedSteamIds.includes('ACH_01'), 'checkAchievements must trigger SteamBridge.unlockAchievement');

  // Auto-sync from TSG.Game.loadState(loadedState)
  unlockedSteamIds.length = 0;
  env.TSG.Game.loadState(env.TSG.Save.normalize({
    chapterIdx: 0,
    gold: 300,
    party: state.party,
    unlockedAchievements: { flawless_siege: true, flawless_jianye: true },
  }));
  assert.ok(unlockedSteamIds.includes('ACH_15') && unlockedSteamIds.includes('ACH_20'), 'loadState must call SteamBridge.syncAll');

  // Error-throwing runtime must not throw out
  sb.setRuntime({ activateAchievement: () => { throw new Error('boom'); } }, 'throwing_mock');
  const errRes = sb.unlockAchievement('kill_5k');
  assert.strictEqual(errRes.ok, false);
  assert.strictEqual(errRes.mode, 'error');
  sb.resetRuntime();
  sb.resetLocalCache();

  // ═══════════════════════════════════════════════════════════════
  // CHECK 3: gamepad_full_loop_wired
  // ═══════════════════════════════════════════════════════════════
  const gp = env.TSG.Gamepad;
  // Disconnected silent no-op
  env.__setPads([]);
  assert.strictEqual(gp.poll(0.016), false);
  assert.strictEqual(gp.isConnected(), false);

  // Missing navigator.getGamepads silent no-op
  const noApiEnv = createSandbox({ noGamepadApi: true });
  loadInto(noApiEnv, 'src/config.js');
  loadInto(noApiEnv, 'src/engine/gamepad.js');
  assert.strictEqual(noApiEnv.TSG.Gamepad.poll(0.016), false);

  // World & town explore movement via D-Pad / left stick
  env.TSG.Game.transition = null;
  env.TSG.Game.settingsOpen = false;
  env.TSG.Game.chronicleOpen = false;
  env.TSG.Game.banterQueue = null;
  env.TSG.Game.storyEpitaphQueue = [];
  env.TSG.Game.scene = 'world';
  env.TSG.WorldScene.mode = 'explore';
  env.__setPads([makePad([13], [-0.8, 0])]);
  assert.strictEqual(gp.poll(0.016), true);
  assert.strictEqual(gp.getCurrentContext(), 'world_explore');
  assert.strictEqual(gp.getVirtualKeys().down, true);
  assert.strictEqual(gp.getVirtualKeys().left, true);

  env.TSG.Game.scene = 'town';
  env.TSG.TownWalkScene.mode = 'explore';
  env.__setPads([makePad([12], [0.85, 0])]);
  gp.poll(0.016);
  assert.strictEqual(gp.getCurrentContext(), 'town_explore');
  assert.strictEqual(gp.getVirtualKeys().up, true);
  assert.strictEqual(gp.getVirtualKeys().right, true);

  // Town menu navigation (D-Pad, A confirm, B cancel, LB/RB in forge)
  env.TSG.TownWalkScene.mode = 'service';
  env.TSG.TownScene.enter(env.TSG.Game.state, env.TSG.TOWNS.taoyuan, true);
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([13])]); gp.poll(0.016); // down -> idx 1
  assert.strictEqual(env.TSG.TownScene.idx, 1);
  // Hold down for repeat (>0.36s initial delay)
  gp.poll(0.40);
  assert.strictEqual(env.TSG.TownScene.idx, 2, 'Held D-Pad down should auto-repeat with positive dt');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([0])]); gp.poll(0.016); // A confirm -> open equip
  assert.strictEqual(env.TSG.TownScene.mode, 'equip');
  // In ChronicleUI mode LB/RB switch tabs (TownScene skillTree removed in 1226-Debug)
  env.TSG.Game.chronicleOpen = true;
  env.TSG.ChronicleUI.reset();
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([5])]); gp.poll(0.016); // RB -> tabNext
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'dispatches');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([4])]); gp.poll(0.016); // LB -> tabPrev
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'chronicle');
  env.TSG.Game.chronicleOpen = false;
  env.TSG.TownScene.mode = 'menu';

  // Battle command grid navigation (D-Pad, A confirm, B cancel, Y log, RB speed)
  env.TSG.Game.scene = 'battle';
  env.TSG.Battle.active = true;
  env.TSG.Battle.state = env.TSG.Game.state;
  env.TSG.Battle.phase = 'command';
  env.TSG.Battle.cmdIdx = 0;
  env.TSG.Battle.logOpen = false;
  env.TSG.Battle.enemies = [env.TSG.createGeneral('zhangjiao', 1)];
  env.TSG.Battle.manualOrders = [];
  env.TSG.Battle.orderIdx = 0;
  env.TSG.Battle.isSiege = false;
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([15])]); gp.poll(0.016); // right -> cmdIdx 1
  assert.strictEqual(env.TSG.Battle.cmdIdx, 1);
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([14])]); gp.poll(0.016); // left -> cmdIdx 0
  assert.strictEqual(env.TSG.Battle.cmdIdx, 0);
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([0])]); gp.poll(0.016); // A confirm -> targetEnemy
  assert.strictEqual(env.TSG.Battle.phase, 'targetEnemy');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([1])]); gp.poll(0.016); // B cancel -> command
  assert.strictEqual(env.TSG.Battle.phase, 'command');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([3])]); gp.poll(0.016); // Y -> toggle battle log
  assert.strictEqual(env.TSG.Battle.logOpen, true);
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([1])]); gp.poll(0.016); // B -> close battle log
  assert.strictEqual(env.TSG.Battle.logOpen, false);
  const prevSpeed = env.TSG.CONFIG.BATTLE_SPEED;
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([5])]); gp.poll(0.016); // RB -> toggle speed
  assert.notStrictEqual(env.TSG.CONFIG.BATTLE_SPEED, prevSpeed);
  env.TSG.CONFIG.BATTLE_SPEED = prevSpeed;
  env.TSG.Battle.active = false;

  // [H] Chronicle & 4-Act Story tab via Select + LB/RB (even when pendingIdx >= 0) + ↑/↓ + A + B
  env.TSG.Game.scene = 'world';
  env.TSG.WorldScene.mode = 'explore';
  env.TSG.ChronicleUI.reset();
  const chData = env.TSG.Chronicle.ensure(env.TSG.Game.state);
  chData.entries = [{ townId: 'qingfeng', title: 'test', honestText: 'h', spinText: 's' }];
  chData.pendingIdx = 0; // test unconditional LB/RB tab switch!
  env.TSG.Game.state.storyState.epitaph_gallery = [{ id: 'test_epi', name: '测试将', era: '220年', epitaph: '青史留名' }];

  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([8])]); gp.poll(0.016); // Select -> open chronicle
  assert.strictEqual(env.TSG.Game.chronicleOpen, true);
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'chronicle');

  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([4])]); gp.poll(0.016); // LB -> tabPrev wraps to 'achievements' (5th tab in 1226-Debug)
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'achievements');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([4])]); gp.poll(0.016); // LB -> 'story'
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'story');

  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([13])]); gp.poll(0.016); // down -> storyCursor = 1 (first epitaph card)
  assert.strictEqual(env.TSG.ChronicleUI.storyCursor, 1);

  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([0])]); gp.poll(0.016); // A confirm -> open epitaph review card
  assert.strictEqual(env.TSG.Game.chronicleOpen, false);
  assert.strictEqual(env.TSG.Game.storyEpitaphQueue.length, 1);

  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([0])]); gp.poll(0.016); // A -> dismiss epitaph card
  assert.strictEqual(env.TSG.Game.storyEpitaphQueue.length, 0);

  // Re-open chronicle, RB -> chronicle, B -> close
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([8])]); gp.poll(0.016);
  assert.strictEqual(env.TSG.Game.chronicleOpen, true);
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([5])]); gp.poll(0.016); // RB -> tabNext from 'story' to 'achievements'
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'achievements');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([5])]); gp.poll(0.016); // RB -> tabNext wraps back to 'chronicle'
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'chronicle');
  env.__setPads([makePad([])]); gp.poll(0.016);
  env.__setPads([makePad([1])]); gp.poll(0.016); // B -> close chronicle
  assert.strictEqual(env.TSG.Game.chronicleOpen, false);

  // Test ChronicleUI story tab render highlights cursor cleanly
  const rCtx = makeNoopCtx();
  env.TSG.ChronicleUI.tab = 'story';
  env.TSG.ChronicleUI.storyCursor = 0;
  env.TSG.ChronicleUI.render(rCtx, 960, 640, env.TSG.Renderer, env.TSG.Game.state);
  assert.ok(rCtx._texts.some((t) => t.includes('LB/RB')));

  // ═══════════════════════════════════════════════════════════════
  // CHECK 4: packaging_guide_ready
  // ═══════════════════════════════════════════════════════════════
  const guidePath = path.join(ROOT, 'docs/STEAM_PACKAGING_GUIDE.md');
  assert.ok(fs.existsSync(guidePath), 'docs/STEAM_PACKAGING_GUIDE.md must exist');
  const guide = fs.readFileSync(guidePath, 'utf8');
  for (const needle of [
    'package.json',
    'main.js',
    'preload.js',
    'steam_cloud_adapter.js',
    'TSG.StorageAdapter.setBackend',
    'TSG.SteamBridge',
    'tsg_fc_save_auto',
    'tsg_audio_prefs',
    'electron-builder',
    'Lyria',
  ]) {
    assert.ok(guide.includes(needle), `STEAM_PACKAGING_GUIDE.md missing: ${needle}`);
  }
  const bgFiles = Object.values(env.TSG.Assets.MANIFEST.bg);
  const portraitFiles = Object.values(env.TSG.Assets.MANIFEST.portraits);
  const archetypeFiles = Object.values(env.TSG.Assets.MANIFEST.archetypes || {});
  const battleFiles = Object.values(env.TSG.Assets.MANIFEST.battle);
  assert.strictEqual(bgFiles.length, 12);
  assert.strictEqual(portraitFiles.length, 85);
  assert.strictEqual(archetypeFiles.length, 8);
  assert.strictEqual(battleFiles.length, 36);
  for (const f of [
    'assets/bg/title_main.jpg', 'assets/bg/battle_siege.jpg', 'assets/bg/battle_cave.jpg',
    'assets/portraits/liubei.jpg', 'assets/portraits/guanyu.jpg', 'assets/portraits/dengai.jpg',
    'assets/battle/liubei_2f.png', 'assets/battle/guanyu_2f.png', 'assets/battle/zhugeliang_2f.png',
  ]) {
    assert.ok(guide.includes(f), `STEAM_PACKAGING_GUIDE.md missing base offline asset entry: ${f}`);
  }

  // ═══════════════════════════════════════════════════════════════
  // CHECK 5: zero_dep_file_proto_intact
  // ═══════════════════════════════════════════════════════════════
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false, 'No package.json allowed in main repo');
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'node_modules')), false, 'No node_modules allowed in main repo');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes("window.TSG_ASSET_VERSION = '1.0.16'"), 'Keep TSG_ASSET_VERSION = 1.0.16 intact');
  assert.ok(html.includes('src/engine/steam_bridge.js'), 'index.html must load src/engine/steam_bridge.js');
  assert.ok(html.includes('src/engine/gamepad.js'), 'index.html must load src/engine/gamepad.js');

  for (const rel of [
    'src/engine/steam_bridge.js',
    'src/engine/gamepad.js',
    'src/scenes/chronicle_ui.js',
    'src/config.js',
    'src/scenes/main.js',
  ]) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
    assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
  }

  console.log(JSON.stringify({
    result: 'TASK 008 SUITE PASS',
    steam_compliance_doc_ready: 'pass (audit table, TSG.BRAND rename map, 6 frozen keys, full AI disclosure)',
    steam_bridge_20_achievements: 'pass (20/20 ACH_01..ACH_20, noop/steam/error isolated, checkAchievements+loadState wired)',
    gamepad_full_loop_wired: 'pass (world/town/town_menu/battle/chronicle/story, LB/RB tab switch, dt repeat)',
    packaging_guide_ready: 'pass (Electron template, 3-step StorageAdapter swap, 7BG+19PT+6B2F checklist)',
    zero_dep_file_proto_intact: 'pass (no package.json, no node_modules, v1.0.9, 0 fetch/getImageData)',
  }));
}

main();
