'use strict';

/**
 * Task 007 综合验收脚本（零依赖 Node.js）
 * 覆盖：
 *  1. dialogue_hd_portrait_active: 对话/立绘/Cut-in/双人幕间/Banter 全走 TSG.Assets.drawHDPortrait（core-6 零回退、canonical/legacy/中文名全命中、onload 触发 requestRedraw）
 *  2. battle_2f_sprite_drawimage_active: Sprites.drawBattle & ActorAnim.drawBattleActor 对 core-6 执行 *_2f.png drawImage（idle sx=0 / attack sx=48，含 flash=true）
 *  3. storyflow_live_loop_wired: ACT_1 -> ACT_2 -> ACT_3 -> ACT_4 经 Game.checkAndTriggerStoryFlow 实时触发、IF 门控/双结局、存读档 completedEvents 持久化及旧档兼容
 *  4. xuzhou_epic_balance_fixed: 解析 balance_latest.csv，验证 xuzhou [epic/basic] 为 PASS、normal 100% PASS、0 超时、0 BOSS_PHASE_SKIP
 *  5. storage_adapter_and_gamepad_ready: StorageAdapter 自定义后端完全接管 Save & Audio 存储、Gamepad 无手柄静默空操作与有手柄按键映射、index.html v1.0.7 与红线校验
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
  const drawCalls = [];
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
    drawImage(...args) { drawCalls.push(args); },
    _drawCalls: drawCalls,
    _texts: texts,
  };
}

function createSandbox(opts) {
  opts = opts || {};
  const deferredImages = [];
  const rawLsCalls = [];
  const lsMap = new Map();
  const mockLocalStorage = {
    getItem(k) { rawLsCalls.push('get:' + k); return lsMap.has(k) ? lsMap.get(k) : null; },
    setItem(k, v) { rawLsCalls.push('set:' + k); lsMap.set(k, String(v)); },
    removeItem(k) { rawLsCalls.push('del:' + k); lsMap.delete(k); },
    get length() { return lsMap.size; },
    key(i) { return Array.from(lsMap.keys())[i] || null; },
  };
  let mockPads = [];

  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: opts.protocol || 'https:', search: '?debug=assets' },
    localStorage: mockLocalStorage,
    navigator: opts.noGamepadApi ? {} : { getGamepads: () => mockPads },
    Image: function () {
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      Object.defineProperty(this, 'src', {
        get() { return this._src || ''; },
        set(v) {
          this._src = v;
          const img = this;
          const finish = () => {
            img.complete = true;
            if (String(v).includes('_2f.png')) {
              img.naturalWidth = 96;
              img.naturalHeight = 48;
            } else {
              img.naturalWidth = 512;
              img.naturalHeight = 512;
            }
            if (typeof img.onload === 'function') img.onload();
          };
          if (opts.deferImages) deferredImages.push(finish);
          else finish();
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
    setTimeout: (fn) => { if (!opts.deferTimers && typeof fn === 'function') fn(); return 1; },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    addEventListener() {},
    removeEventListener() {},
    performance: { now: () => 100 },
    Date: Date,
    console: { log() {}, info() {}, warn() {}, error() {} },
    __rawLsCalls: rawLsCalls,
    __flushImages() { while (deferredImages.length) deferredImages.shift()(); },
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
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/sprites.js',
    'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js',
    'src/engine/renderer.js',
    'src/engine/gamepad.js',
    'src/scenes/town.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(ctx, f));
}

function main() {
  // ═══════════════════════════════════════════════════════════════
  // CHECK 1 & 2: dialogue_hd_portrait_active + battle_2f_sprite_drawimage_active
  // ═══════════════════════════════════════════════════════════════
  const env = createSandbox({ protocol: 'https:', deferImages: true, deferTimers: true });
  loadFullGame(env);
  const drawCtx = makeTracingCtx();
  env.TSG.Game.ctx = drawCtx;
  env.TSG.Game._firstPaintDone = true;
  env.TSG.Game.scene = 'title';
  env.TSG.Assets.resetDrawStats();

  // Trigger preload while images are deferred, verify onload forces redraw
  env.TSG.Assets.preloadAll();
  env.__flushImages();
  env.TSG.CharArtLoader.preloadCore6();
  env.__flushImages();
  const afterLoadStats = env.TSG.Assets.getDrawStats();
  assert.ok(afterLoadStats.onloadRedraws > 0, `Expected img.onload to trigger requestRedraw(), got ${afterLoadStats.onloadRedraws}`);
  assert.strictEqual(env.TSG.Assets.PIXEL_PORTRAIT_SIZE, 64, 'Expected crisp 64x64 pixelized portrait quantization');

  env.TSG.Assets.resetDrawStats();
  const corePairs = [
    ['liu_bei', 'liubei', '刘备'],
    ['guan_yu', 'guanyu', '关羽'],
    ['zhang_fei', 'zhangfei', '张飞'],
    ['zhao_yun', 'zhaoyun', '赵云'],
    ['cao_cao', 'caocao', '曹操'],
    ['zhuge_liang', 'zhugeliang', '诸葛亮'],
  ];

  for (const [canon, leg, cn] of corePairs) {
    // Speaker resolution across canonical, legacy, and Chinese name
    assert.strictEqual(env.TSG.Assets.resolveSpeaker(canon).id, leg, `resolveSpeaker(${canon}) -> ${leg}`);
    assert.strictEqual(env.TSG.Assets.resolveSpeaker(leg).id, leg, `resolveSpeaker(${leg}) -> ${leg}`);
    assert.strictEqual(env.TSG.Assets.resolveSpeaker(cn).id, leg, `resolveSpeaker(${cn}) -> ${leg}`);

    // Renderer.drawPortrait
    env.TSG.Renderer.drawPortrait(drawCtx, 20, 20, 92, { id: canon, name: cn, faction: 'shu' });
    env.TSG.Renderer.drawPortrait(drawCtx, 20, 20, 92, cn);

    // Renderer.drawCutInBanner
    env.TSG.Renderer.drawCutInBanner(drawCtx, { id: canon, name: cn, title: '测试', quote: '出阵', faction: 'shu', timer: 0.3, duration: 1.0 });

    // Renderer.drawDualDialog
    env.TSG.Renderer.drawDualDialog(drawCtx, { leftId: canon, rightId: leg, activeSide: 'left', speaker: cn, text: '测试对白', faction: 'shu', title: '幕间', subtitle: '' });

    // Game.renderBanterOverlay
    env.TSG.Game.banterQueue = [{ speaker: cn, text: '实机对白立绘验证' }];
    env.TSG.Game.renderBanterOverlay(drawCtx, 960, 640, env.TSG.Renderer);
    env.TSG.Game.banterQueue = null;
  }
  const pStats = env.TSG.Assets.getDrawStats();
  assert.strictEqual(pStats.portraitFallbacks, 0, `Core-6 dialogue portraits must have 0 fallbacks, got ${pStats.portraitFallbacks}`);
  assert.ok(pStats.hdPortraitDraws >= 36, `Expected >=36 HD portrait draws, got ${pStats.hdPortraitDraws}`);

  // Battle 2-frame spritesheet drawImage (idle sx=0, attack sx=48, including flash=true)
  env.TSG.Assets.resetDrawStats();
  for (const [canon, leg] of corePairs) {
    const before = drawCtx._drawCalls.length;
    env.TSG.Sprites.drawBattle(drawCtx, { id: canon, weaponType: 'sword' }, 0, 10, 20, 2, false, false, 'idle');
    env.TSG.Sprites.drawBattle(drawCtx, { id: leg, weaponType: 'sword' }, 2, 10, 20, 2, false, true, 'attack');
    env.TSG.ActorAnim.drawBattleActor(drawCtx, 100, 100, { id: leg, soldiers: 500, maxSoldiers: 500 }, 'ally', { attacking: false, slot: 0, timeMs: 0 });
    env.TSG.ActorAnim.drawBattleActor(drawCtx, 200, 100, { id: canon, soldiers: 500, maxSoldiers: 500 }, 'enemy', { attacking: true, slot: 0, timeMs: 0 });
    assert.strictEqual(drawCtx._drawCalls[before][1], 0, `${canon} drawBattle idle must slice sx=0`);
    assert.strictEqual(drawCtx._drawCalls[before + 1][1], 48, `${leg} drawBattle attack (flash=true) must slice sx=48`);
    assert.strictEqual(drawCtx._drawCalls[before + 2][1], 0, `${leg} ActorAnim idle must slice sx=0`);
    assert.strictEqual(drawCtx._drawCalls[before + 3][1], 48, `${canon} ActorAnim attack must slice sx=48`);
  }
  const bStats = env.TSG.Assets.getDrawStats();
  assert.strictEqual(bStats.battleFallbacks, 0, `Core-6 battle sprites must have 0 fallbacks, got ${bStats.battleFallbacks}`);
  assert.strictEqual(bStats.battle2fDraws, 24, `Expected 24 *_2f drawImage calls, got ${bStats.battle2fDraws}`);
  assert.ok(env.TSG.Assets.getLiveAssetSummary().includes('v1.0.16'), 'Live asset summary must show v1.0.16');
  assert.ok(env.TSG.Assets.getLiveAssetSummary().includes('2F:24'), 'Live asset summary must show 2F draw telemetry');

  // ═══════════════════════════════════════════════════════════════
  // CHECK 3: storyflow_live_loop_wired
  // ═══════════════════════════════════════════════════════════════
  env.TSG.Game.startNewGame();
  const state = env.TSG.Game.state;
  // 1226-Debug Item 5: A1_E02_REC_GUAN_ZHANG now strictly requires recruiting Zhang Fei & Guan Yu first
  state.recruitedBrothers = { zhangfei: true, guanyu: true, oathDone: false };
  assert.ok(state.storyState && Array.isArray(state.storyState.completedEvents), 'New game must initialize storyState.completedEvents');

  // Step through ACT_1 -> ACT_2 -> ACT_3 -> ACT_4 historical path
  let totalFired = 0;
  let guard = 0;
  while (guard++ < 40) {
    // Make sure historical path runs first by keeping IF conditions unmet
    const fired = env.TSG.Game.checkAndTriggerStoryFlow({ trigger: 'manual' });
    if (!fired) break;
    // TASK-19.3-WIRE: 5 events open strategicChoice; select option 1 (unmet historical path)
    if (env.TSG.Game.scene === 'strategicChoice' && env.TSG.Game.choiceInfo) {
      env.TSG.Game.applyStrategicChoice(1);
    }
    totalFired++;
    while (env.TSG.Game.banterQueue && env.TSG.Game.banterQueue.length > 0) env.TSG.Game.advanceBanterOverlay();
    while (env.TSG.Game.storyEpitaphQueue && env.TSG.Game.storyEpitaphQueue.length > 0) env.TSG.Game.dismissStoryEpitaph();
  }
  assert.ok(totalFired >= 28, `Expected full live ACT_1..ACT_4 historical chain (>=28 events), got ${totalFired}`);
  assert.strictEqual(state.storyState.flags.end_hist_done, true, 'Historical ending flag must be set via live loop');
  assert.strictEqual(state.storyState.flags.aftermath_b_unlocked, true, 'Lu Kang aftermath must unlock via live loop');
  assert.ok(state.storyState.epitaph_gallery.length >= 10, 'Epitaph gallery must record unlocked cards');

  // Save/restore persistence check
  assert.strictEqual(env.TSG.Save.save(1, state), true, 'Save slot 1 must succeed');
  const loaded = env.TSG.Save.load(1);
  assert.strictEqual(loaded.storyState.completedEvents.length, state.storyState.completedEvents.length, 'completedEvents must persist across save/load');
  assert.strictEqual(loaded.storyState.flags.end_hist_done, true, 'storyState flags must persist across save/load');

  // Backward compatibility: legacy save without completedEvents
  const migrated = env.TSG.Save.normalize({ chapterIdx: 2, gold: 500, party: [], storyState: { flags: { act1_cleared: true } } });
  assert.deepStrictEqual(JSON.stringify(migrated.storyState.completedEvents), '[]', 'Legacy save without completedEvents must migrate to []');

  // IF gate + meta_complete check
  env.TSG.StoryState.normalize(state.storyState);
  state.storyState.flags.if_route_unlocked = true;
  const ifHit = env.TSG.StoryFlow.findLiveEventForContext(state, { trigger: 'manual' });
  assert.ok(ifHit && ifHit.event.id === 'A4_E05B_ENDING_IF_CHANGAN', 'IF ending should become reachable when if_route_unlocked=true');
  env.TSG.StoryFlow.executeLiveEvent(state, ifHit.event.id, ifHit.actData);
  const metaHit = env.TSG.StoryFlow.findLiveEventForContext(state, { trigger: 'manual' });
  assert.ok(metaHit && metaHit.event.id === 'A4_E06B_AFTERMATH_META_CHEAT', 'Meta aftermath should trigger after dual endings');
  env.TSG.StoryFlow.executeLiveEvent(state, metaHit.event.id, metaHit.actData);
  assert.strictEqual(state.storyState.flags.meta_complete, true, 'meta_complete must be set');

  // Check town.js affairs & chronicle_ui.js story tab
  env.TSG.TownScene.enter(env.TSG.Save.normalize({ chapterIdx: 0, gold: 500, party: state.party, townOwners: state.townOwners }), env.TSG.TOWNS.taoyuan, false);
  const afItems = env.TSG.TownScene.getAffairsItems();
  assert.ok(!afItems.some((it) => it.kind === 'storyFlow'), 'TownScene affairs menu must NOT include [史传] storyFlow entry (removed in v1.0.20 Item 20)');
  env.TSG.ChronicleUI.tab = 'story';
  env.TSG.ChronicleUI.render(drawCtx, 960, 640, env.TSG.Renderer, state);
  assert.strictEqual(env.TSG.ChronicleUI.tab, 'chronicle', 'ChronicleUI story tab must normalize to chronicle (removed in v1.0.20 Item 20)');
  assert.ok(!drawCtx._texts.some((t) => t.includes('［史传］')), 'ChronicleUI must NOT render [史传] tab');

  // ═══════════════════════════════════════════════════════════════
  // CHECK 4: xuzhou_epic_balance_fixed
  // ═══════════════════════════════════════════════════════════════
  const csvPath = path.join(ROOT, 'tests/reports/balance_latest.csv');
  const csvLines = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
  const headers = csvLines[0].split(',');
  const rows = csvLines.slice(1).map((line) => {
    const cols = line.split(',');
    const o = {};
    headers.forEach((h, i) => { o[h] = cols[i]; });
    return o;
  });
  assert.strictEqual(rows.length, 54, `Expected 54 balance rows, got ${rows.length}`);
  const xuzhouEpic = rows.find((r) => r.townId === 'xuzhou' && r.difficulty === 'epic');
  assert.ok(xuzhouEpic, 'xuzhou epic row must exist');
  assert.strictEqual(xuzhouEpic.status, 'PASS', `Expected xuzhou [epic/basic] PASS, got ${xuzhouEpic.status} (win=${xuzhouEpic.winRatePct}%)`);
  const normalRows = rows.filter((r) => r.difficulty === 'normal');
  assert.ok(normalRows.every((r) => r.status === 'PASS' && Number(r.winRatePct) === 100), 'All normal rows must remain 100% PASS');
  const timeouts = rows.reduce((s, r) => s + Number(r.timeoutCount || 0), 0);
  assert.strictEqual(timeouts, 0, `Expected 0 timeouts, got ${timeouts}`);
  const bossSkips = rows.filter((r) => r.isBoss === 'true' && r.bossPhaseShiftRatePct !== 'N/A' && Number(r.bossPhaseShiftRatePct) < 60);
  assert.strictEqual(bossSkips.length, 0, `Expected 0 BOSS_PHASE_SKIP rows, got ${bossSkips.length}`);

  // ═══════════════════════════════════════════════════════════════
  // CHECK 5: storage_adapter_and_gamepad_ready
  // ═══════════════════════════════════════════════════════════════
  const customMap = new Map();
  const customOps = [];
  env.TSG.StorageAdapter.setBackend({
    getItem: (k) => { customOps.push('get:' + k); return customMap.has(k) ? customMap.get(k) : null; },
    setItem: (k, v) => { customOps.push('set:' + k); customMap.set(k, String(v)); },
    removeItem: (k) => { customOps.push('del:' + k); customMap.delete(k); },
    keys: () => Array.from(customMap.keys()),
  }, 'steam_cloud_mock');
  env.__rawLsCalls.length = 0;
  env.TSG.Save.save(2, state);
  assert.ok(env.TSG.Save.load(2), 'Save.load must work via StorageAdapter custom backend');
  env.TSG.Save.saveSettings({ bgmVol: 0.5, sfxVol: 0.6, sfxMuted: false, audioMode: 'synth', battleSpeed: 2, difficulty: 'epic', commandMode: 'squad' });
  assert.strictEqual(env.TSG.Save.loadSettings().battleSpeed, 2, 'Save.loadSettings must read via StorageAdapter');
  env.TSG.Save.markCleared();
  assert.strictEqual(env.TSG.Save.isCleared(), true, 'Save.isCleared must read via StorageAdapter');
  env.TSG.Audio.savePrefs();
  env.TSG.Audio.loadPrefs();
  env.TSG.Save.remove(2);
  assert.strictEqual(env.__rawLsCalls.length, 0, `Custom StorageAdapter must intercept 100% of calls, leaked ${env.__rawLsCalls.join(',')}`);
  assert.ok(customOps.length >= 8, 'Custom backend should record save/settings/cleared/audio calls');
  env.TSG.StorageAdapter.resetBackend();

  // Gamepad silent no-op + connected dispatch
  const dispatched = [];
  env.TSG.Game.handleKey = (a) => dispatched.push(a);
  env.TSG.Game.scene = 'title';
  env.__setPads([]);
  assert.strictEqual(env.TSG.Gamepad.poll(), false, 'No gamepad must be silent no-op');
  assert.strictEqual(env.TSG.Gamepad.isConnected(), false);
  env.__setPads([{
    id: 'MockDeckPad',
    connected: true,
    axes: [0, -0.9],
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 })),
  }]);
  assert.strictEqual(env.TSG.Gamepad.poll(), true);
  assert.strictEqual(env.TSG.Gamepad.getVirtualKeys().up, true);
  assert.ok(dispatched.includes('up') && dispatched.includes('confirm'), `Gamepad should dispatch up+confirm, got ${dispatched}`);
  // Holding same frame must NOT re-fire edge-triggered confirm
  env.TSG.Gamepad.poll();
  assert.strictEqual(dispatched.filter((a) => a === 'confirm').length, 1, 'Gamepad confirm must edge-trigger once');

  // Repo hygiene & index.html
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes("window.TSG_ASSET_VERSION = '1.0.16'"), 'index.html must bump TSG_ASSET_VERSION to 1.0.16');
  assert.ok(html.includes('src/engine/storage_adapter.js'), 'index.html must load storage_adapter.js');
  assert.ok(html.includes('src/engine/gamepad.js'), 'index.html must load gamepad.js');
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false, 'No Electron/NW.js package.json allowed');
  for (const rel of [
    'src/engine/assets.js',
    'src/engine/sprites.js',
    'src/engine/renderer.js',
    'src/engine/story_state.js',
    'src/engine/story_flow.js',
    'src/engine/storage_adapter.js',
    'src/engine/gamepad.js',
    'src/engine/save.js',
  ]) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
    assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
  }

  console.log(JSON.stringify({
    result: 'TASK 007 SUITE PASS',
    dialogue_hd_portrait_active: `pass (${pStats.hdPortraitDraws} HD draws, 0 fallbacks, onloadRedraws=${afterLoadStats.onloadRedraws}, 64x64)`,
    battle_2f_sprite_drawimage_active: `pass (${bStats.battle2fDraws} *_2f drawImage calls, 0 fallbacks, flash-safe)`,
    storyflow_live_loop_wired: `pass (${totalFired} live events ACT_1..ACT_4 + IF/meta_complete + save/restore)`,
    xuzhou_epic_balance_fixed: `pass (win=${xuzhouEpic.winRatePct}%, turns=${xuzhouEpic.avgTurns}, status=${xuzhouEpic.status}, 0 timeout, 0 skip)`,
    storage_adapter_and_gamepad_ready: `pass (${customOps.length} StorageAdapter ops, 0 leaked localStorage, Gamepad edge-trigger ok, v1.0.7)`,
  }));
}

main();
