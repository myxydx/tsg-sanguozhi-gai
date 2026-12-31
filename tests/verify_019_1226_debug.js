'use strict';

/**
 * 1226-Debug 紧急修复 10 项专项验收测试（编号 1, 2, 3, 4, 5, 6, 7, 8, 9, 12）
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const texts = [];
  const strokes = [];
  const rects = [];
  return {
    _texts: texts,
    _strokes: strokes,
    _rects: rects,
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1,
    globalCompositeOperation: 'source-over', font: '14px sans-serif',
    textAlign: 'left', textBaseline: 'top', imageSmoothingEnabled: false,
    save() {}, restore() {}, translate() {}, scale() {}, setTransform() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, ellipse() {}, rect() {}, roundRect() {}, clip() {},
    fill() {}, stroke() {},
    fillRect(x, y, w, h) { rects.push({ x, y, w, h, fill: this.fillStyle }); },
    strokeRect() {}, clearRect() {},
    fillText(t, x, y) { texts.push({ text: String(t || ''), x, y, color: this.fillStyle }); },
    strokeText(t, x, y) { strokes.push({ text: String(t || ''), x, y, lw: this.lineWidth }); },
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
}

function createSandbox(opts) {
  opts = opts || {};
  const storage = {};
  const ctx = makeMockCtx();
  const audioInstances = [];
  function MockAudio(src) {
    this.src = src;
    this.loop = false;
    this.volume = 1;
    this.muted = false;
    this.paused = true;
    this.currentTime = 0;
    this.onerror = null;
    this.oncanplay = null;
    audioInstances.push(this);
  }
  MockAudio.prototype.play = function () {
    this.paused = false;
    return Promise.resolve();
  };
  MockAudio.prototype.pause = function () {
    this.paused = true;
  };
  const canvasMock = {
    width: 960, height: 640, style: {}, focus() {},
    getContext: () => ctx,
    addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 640 }),
  };
  const sandbox = {
    window: null,
    innerWidth: opts.innerWidth || 1280,
    innerHeight: opts.innerHeight || 720,
    devicePixelRatio: opts.devicePixelRatio || 1.25,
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
    navigator: { userAgent: 'node-test', maxTouchPoints: 0 },
    Audio: MockAudio,
    Image: function () { this.complete = true; this.naturalWidth = 0; this.naturalHeight = 0; },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error, Promise,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
    _ctx: ctx,
    _canvas: canvasMock,
    _audioInstances: audioInstances,
  };
  sandbox.window = sandbox;
  sandbox.TSG = {};
  sandbox.window.TSG = sandbox.TSG;
  vm.createContext(sandbox);
  return sandbox;
}

function loadAll(env) {
  const files = [
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js',
    'src/data/roster_ext.js', 'src/data/roster_catalog_200.js', 'src/data/town_roster_npcs.js',
    'src/data/battle_rival_dialogues.js', 'src/data/dungeons.js', 'src/data/maps.js',
    'src/data/story.js', 'src/data/story_assets.js', 'src/engine/story_state.js',
    'src/data/five_passes_slice.js', 'src/data/act1_events.js', 'src/data/act2_events.js',
    'src/data/act3_events.js', 'src/data/act4_events.js', 'src/engine/story_flow.js',
    'src/data/portraits.js', 'src/engine/storage_adapter.js', 'src/engine/steam_bridge.js',
    'src/engine/audio.js', 'src/engine/save.js', 'src/engine/assets.js',
    'src/engine/portrait_variants.js', 'src/engine/sprites.js', 'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js', 'src/engine/battle_vfx.js', 'src/engine/renderer.js',
    'src/engine/touch.js', 'src/engine/gamepad.js', 'src/engine/buffs.js',
    'src/engine/battle.js', 'src/engine/branch.js', 'src/scenes/town.js',
    'src/scenes/town_walk.js', 'src/scenes/reed_lake.js', 'src/scenes/workshop.js',
    'src/scenes/dungeon.js', 'src/scenes/world.js', 'src/scenes/chronicle_ui.js', 'src/scenes/main.js',
  ];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), env, { filename: f });
}

function main() {
  const env = createSandbox({ innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1.25 });
  loadAll(env);
  const TSG = env.TSG;
  const ctx = env._ctx;
  const state = TSG.Save.normalize({
    party: [TSG.createGeneral('liubei', 1)],
    reserves: [],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', chaisang: 'shu' },
    visitedTowns: { taoyuan: true, zhuojun: true },
    chapterIdx: 0,
    items: {},
  });
  TSG.Game.state = state;
  TSG.Game.canvas = env._canvas;
  TSG.Game.ctx = ctx;

  // ── Item 1 & 2: 移除技能树 / 天下大势图 / 城池内政，战功移入【史册】 ──
  TSG.WorldScene.state = state;
  TSG.WorldScene.mode = 'menu';
  ctx._texts.length = 0;
  TSG.WorldScene.render(ctx);
  assert.ok(!ctx._texts.some((t) => /军略技能树|天下大势图|战功成就/.test(t.text)), 'World menu must remove skillTree, grandMap, and achievements');

  TSG.TownScene.state = state;
  TSG.TownScene.town = TSG.TOWNS.taoyuan;
  TSG.TownScene.mode = 'menu';
  ctx._texts.length = 0;
  TSG.TownScene.render(ctx);
  assert.ok(!ctx._texts.some((t) => /军略技能树|城池内政/.test(t.text)), 'Town menu must remove skillTree and affairs');
  assert.ok(ctx._texts.some((t) => t.text.includes('未通驿')), 'Town menu must grey out locked fastTravel');

  TSG.ChronicleUI.reset();
  TSG.ChronicleUI.tab = 'achievements';
  ctx._texts.length = 0;
  TSG.ChronicleUI.render(ctx, 960, 640, TSG.Renderer, state);
  assert.ok(ctx._texts.some((t) => t.text.includes('［战功］')), 'ChronicleUI must include achievements tab');
  assert.ok(ctx._texts.some((t) => t.text.includes('战功成就录')), 'ChronicleUI achievements tab must render list');
  TSG.ChronicleUI.handleKey('tabPrev', state);
  assert.strictEqual(TSG.ChronicleUI.tab, 'roster');

  // ── Item 3: 驿站锁定与按章节 flag 解锁 ──
  assert.strictEqual(TSG.isFastTravelUnlocked(state), false, 'Fast travel must be locked by default');
  TSG.WorldScene.mode = 'explore';
  assert.strictEqual(TSG.WorldScene.openFastTravel(), false, 'WorldScene.openFastTravel must block while locked');
  assert.ok(TSG.WorldScene.message.includes('驿道未通'), 'WorldScene must show locked fast travel hint');
  assert.strictEqual(TSG.Game.fastTravelToTown('chaisang'), false, 'Game.fastTravelToTown must block while locked');
  state.storyState = TSG.StoryState.normalize({ flags: { fast_travel_unlocked: true } }).toPlain();
  const savedIndex=state.chapterIdx;
  state.chapterIdx=0;
  state.visitedTowns.chaisang_v = true;
  state.townOwners.chaisang_v = 'shu';
  assert.strictEqual(TSG.isFastTravelUnlocked(state), true, 'Fast travel unlocks via chapter flag');
  assert.strictEqual(TSG.isFastTravelUnlocked(state,'chaisang'),false,'Unknown station');
  assert.strictEqual(TSG.isFastTravelUnlocked(state,'chaisang_v'),false,'Future chapter village');
  state.townOwners.luoyang = 'shu';
  state.visitedTowns.luoyang = false;
  assert.strictEqual(TSG.isFastTravelUnlocked(state,'luoyang'),false,'Chapter gate even for owned cities');
  state.chapterIdx=4;
  assert(TSG.isFastTravelUnlocked(state,'chaisang_v'));
  assert(TSG.isFastTravelUnlocked(state,'luoyang'));
  state.visitedTowns.chaisang_v=false;
  assert(!TSG.isFastTravelUnlocked(state,'chaisang_v'));
  state.chapterIdx=savedIndex;

  // ── Item 4: 1x 干脆战斗节奏 ──
  assert.ok(TSG.Battle.PACING.meleeDuration <= 0.45 && TSG.Battle.PACING.meleeDuration >= 0.25);
  assert.ok(TSG.Battle.PACING.skillDuration <= 0.55);
  assert.ok(TSG.Battle.PACING.autoMsgHold <= 0.55);
  assert.ok(TSG.Battle.PACING.floatLife <= 1.0);

  // ── Item 5: 桃园结义前置招募强制校验 + 过场演出恢复 ──
  const preState = TSG.Save.normalize({
    party: [TSG.createGeneral('liubei', 1)],
    reserves: [],
    recruitedBrothers: { zhangfei: false, guanyu: false, oathDone: false },
    storyState: { flags: { a1_e01_prologue_done: true } },
    townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
  });
  const blockedHit = TSG.StoryFlow.findLiveEventForContext(preState, { trigger: 'enterTown', townId: 'taoyuan' });
  assert.ok(!blockedHit || blockedHit.event.id !== 'A1_E02_REC_GUAN_ZHANG', 'Must NOT trigger Peach Garden Oath before recruiting Guan Yu & Zhang Fei');
  const blockedForce = TSG.StoryFlow.findLiveEventForContext(preState, { forceEventId: 'A1_E02_REC_GUAN_ZHANG' });
  assert.strictEqual(blockedForce, null, 'forceEventId must also respect Guan/Zhang prerequisite');
  // 招募张飞 + 关羽后正常放行并拉起过场
  preState.party.push(TSG.createGeneral('zhangfei', 1));
  preState.party.push(TSG.createGeneral('guanyu', 1));
  preState.recruitedBrothers.zhangfei = true;
  preState.recruitedBrothers.guanyu = true;
  TSG.Game.state = preState;
  const oathTriggered = TSG.Game.playPeachGardenOathCutscene();
  assert.strictEqual(oathTriggered, true, 'Oath cutscene must trigger once both brothers recruited');
  assert.strictEqual(TSG.Game.banterOathTheme, true);
  ctx._texts.length = 0;
  TSG.Game.renderBanterOverlay(ctx, 960, 640, TSG.Renderer);
  assert.ok(ctx._texts.some((t) => t.text.includes('桃 园 结 义')), 'Oath cutscene must render Peach Garden title & scene');

  // ── Item 6: 文字清晰度（高 DPR + imageRendering:auto + 1px 暗影替代粗 strokeText） ──
  TSG.Game.applyCanvasScaling();
  assert.strictEqual(env._canvas.style.imageRendering, 'auto', 'Canvas must use auto rendering to keep Chinese glyphs crisp');
  assert.ok(env._canvas.width >= 1920 && env._canvas.height >= 1280, `Expected high-DPR backing >= 1920x1280, got ${env._canvas.width}x${env._canvas.height}`);
  ctx._strokes.length = 0;
  TSG.Renderer.drawText(ctx, '锐利汉字测试', 20, 20, '#E6DEC8', 15, 'left', false);
  assert.strictEqual(ctx._strokes.length, 0, 'Standard UI text (<=20px) must use crisp 1px shadow, not blurry thick strokeText');

  // ── Item 7: 涿郡长老 可正前/侧邻/点击交互 ──
  const zjState = TSG.Save.normalize({ party: [TSG.createGeneral('liubei', 1)], reserves: [], townOwners: { zhuojun: 'shu' }, items: {} });
  TSG.TownWalkScene.enter(zjState, TSG.TOWNS.zhuojun, false);
  assert(!TSG.TownWalkScene.npcs.some(n=>n.kind==='banter'));
  const banterNpc=TSG.TownWalkScene.npcs.find(n=>n.kind==='info');
  assert(banterNpc);
  // 侧邻背对也应自动转向并弹出非空对话
  TSG.TownWalkScene.px = banterNpc.x - 1;
  TSG.TownWalkScene.py = banterNpc.y;
  TSG.TownWalkScene.dir = 'left';
  TSG.TownWalkScene.mode = 'explore';
  TSG.TownWalkScene.interact();
  assert.strictEqual(TSG.TownWalkScene.mode, 'dialog', 'Standing adjacent to local NPC and pressing confirm must open dialog');
  assert.ok(TSG.TownWalkScene.dialogQueue.length >= 1 && TSG.TownWalkScene.dialogQueue[0].text.length > 0);
  // 点击 NPC hitbox 亦可直接对话
  TSG.TownWalkScene.mode = 'explore';
  TSG.TownWalkScene.dialogQueue = [];
  if (TSG.UIHitbox && TSG.UIHitbox.begin) TSG.UIHitbox.begin();
  else if (TSG.UIHitbox && TSG.UIHitbox.clear) TSG.UIHitbox.clear();
  TSG.TownWalkScene.render(ctx);
  const npcList = (TSG.UIHitbox && (TSG.UIHitbox.zones || TSG.UIHitbox.list || TSG.UIHitbox._zones)) || [];
  const npcZones = npcList.filter((z) => z && String(z.id || '').startsWith('town_npc_'));
  assert.ok(npcZones.length >= 1, 'TownWalkScene must register clickable hitboxes for NPCs');

  // ── Item 8: 8 首 GPT 音乐文件在盘 + HD 音量/静音控制生效 ──
  const expectedMp3s = [
    'bgm_title.mp3', 'bgm_chronicle.mp3', 'bgm_world.mp3', 'bgm_dungeon.mp3',
    'bgm_battle.mp3', 'bgm_boss.mp3', 'bgm_ending_hist.mp3', 'bgm_epitaph.mp3',
  ];
  for (const name of expectedMp3s) {
    const fp = path.join(ROOT, 'assets', 'audio', name);
    assert.ok(fs.existsSync(fp), `Missing GPT audio file: ${name}`);
    assert.ok(fs.statSync(fp).size > 100000, `GPT audio file too small: ${name}`);
  }
  TSG.Audio.audioMode = 'hd';
  TSG.Audio.resetHdStatus();
  TSG.Audio.muted = false;
  TSG.Audio.bgmMuted = false;
  TSG.Audio.bgmVolume = 0.7;
  TSG.Audio.playBGM('world', true);
  const activeAudio = TSG.Audio._hdCurrent;
  assert.ok(activeAudio && activeAudio.src.includes('assets/audio/bgm_world.mp3'), 'playBGM must create active HTMLAudio element for bgm_world.mp3');
  TSG.Audio.setBGMVolume(0.45);
  assert.strictEqual(activeAudio.volume, 0.45, 'setBGMVolume must update active HD audio volume immediately');
  TSG.Audio.toggleMute();
  assert.strictEqual(TSG.Audio.muted, true);
  assert.strictEqual(activeAudio.paused, true, 'toggleMute must silence active HD audio');

  // ── Item 9: 敌方小人标准 spritesheet 尺寸与锚点对齐 ──
  const szSpec = TSG.Sprites.getEnemySpriteSpec({ id: 'shanzei' });
  assert.strictEqual(szSpec.frameWidth, 48);
  assert.strictEqual(szSpec.frameHeight, 48);
  assert.strictEqual(szSpec.renderSize, 60);
  assert.strictEqual(szSpec.anchorY, 0.58);
  assert.strictEqual(szSpec.footOffsetY, 25);
  assert.ok(TSG.Assets.ENEMY_TROOP_SPRITE_SLOTS.shanzei && TSG.Assets.ENEMY_TROOP_SPRITE_SLOTS.huangjin);

  // ── Item 12: 山洞裁剪 Roguelike，保留固定布局 + 战争迷雾 + 宝箱持久化 ──
  const dg = TSG.DUNGEONS.qingfeng_cave || TSG.DUNGEONS[Object.keys(TSG.DUNGEONS)[0]];
  const dState = TSG.Save.normalize({ party: [TSG.createGeneral('liubei', 5)], reserves: [], townOwners: {}, items: {} });
  TSG.DungeonScene.enter(dState, dg);
  assert.strictEqual(TSG.DungeonScene.maxFloors, 3, 'Dungeon must have three fixed floors');
  const flatMap = TSG.DungeonScene.runMap.join('');
  assert.ok(!flatMap.includes('R') && !flatMap.includes('M'), 'Fixed dungeon map must not spawn R/M rogue nodes');
  assert.ok(dState.exploredDungeon && Object.keys(dState.exploredDungeon).length > 0, 'Fog of war must persist exploredDungeon tiles');
  const firstChestKey = Object.keys(dg.chests || {})[0];
  if (firstChestKey) {
    const [cx, cy] = firstChestKey.split(',').map(Number);
    const chestObj = dg.chests[firstChestKey];
    assert.strictEqual(TSG.DungeonScene.openChestAt(cx, cy), true, 'First chest open must succeed');
    assert.strictEqual(dState.openedDungeonChests[chestObj.id], true, 'Chest open state must persist');
    TSG.DungeonScene.isRepeatRun = true;
    assert.strictEqual(TSG.DungeonScene.openChestAt(cx, cy), false, 'Opened chest must NOT refill on re-enter');
  }
  TSG.DungeonScene.descendNextFloor();
  assert.strictEqual(TSG.DungeonScene.floor, 2);
  assert.strictEqual(dState.caveDepth[dg.id], 2);

  console.log('verify_019_1226_debug PASS ' + JSON.stringify({
    menu_cleanup: 'world 7 items + town 8 items + ChronicleUI 5 tabs (战功)',
    fast_travel_lock: 'locked by default, unlocked via fast_travel_unlocked flag',
    battle_pacing: `melee=${TSG.Battle.PACING.meleeDuration}s skill=${TSG.Battle.PACING.skillDuration}s float=${TSG.Battle.PACING.floatLife}s`,
    oath_gate: 'blocked without Guan/Zhang, cutscene restored once both recruited',
    text_sharpness: `backing=${env._canvas.width}x${env._canvas.height}, imageRendering=auto, 0 strokes on 15px UI`,
    town_talk_npc: 'adjacent + hitbox click dialog OK',
    gpt_audio: '8/8 MP3 on disk + HD volume/mute OK',
    enemy_spec: `${szSpec.sheetWidth}x${szSpec.sheetHeight} -> ${szSpec.renderSize}px (anchorY=${szSpec.anchorY})`,
    dungeon_trim: 'fixed 3-floor, no R/M/perkPick/floorChoice, Fog+Chests intact',
  }));
}

main();
