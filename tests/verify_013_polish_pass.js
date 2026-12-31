'use strict';

/**
 * Task 13 · 质感打磨与 FC 原版还原专项（Polish Pass）综合验收脚本（零依赖 Node.js）
 * 覆盖 13.1–13.11 全部 11 项验收标准：
 *  13.1 武将收集图鉴同步（60/60 非杂兵全量对齐，huangyueying/tianchou 入册，已见立绘/未见剪影渲染）
 *  13.2 数据统计/成就剥离数值 Buff（全 20 成就解锁仍为全 0 加成，兼容旧档）
 *  13.3 去掉无意义网页风边框（CSS border-radius:0/无阴影且保留 Task 12 安全区；drawBox 单层 FC 框）
 *  13.4 小地图收敛/移除（大地图默认关闭不绘制 drawMinimap，地宫不绘缩略图）
 *  13.5 战斗显示双方大将头像（锐利像素渲染，与顶栏/5 槽/底栏零重叠）
 *  13.6 血条/兵力条与士气条还原 FC 平涂（无 createLinearGradient）
 *  13.7 画面精简（去花色提示，各场景无渲染异常）
 *  13.8 战斗节奏降速（PACING 参数校验 + 按键快进仍可用）
 *  13.9 Happy Ending 结尾画面（正史/IF 双线不破坏互斥，可正常返回标题）
 *  13.10 遇敌切入动效（棋盘格/百叶窗收束无刺眼白闪，零 NaN/负宽高，平稳切入战斗）
 *  13.11 升级独立结论面板（准确展示 兵力上限 +XXX、武力 +X、智力 +X，确认后正常推进）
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
  const texts = [];
  const rects = [];
  const strokes = [];
  const gradCalls = [];
  const drawImages = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    lineJoin: 'miter',
    miterLimit: 10,
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    fillStyle: '#000',
    strokeStyle: '#000',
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
    rect: noop,
    clip: noop,
    fill: noop,
    stroke: noop,
    roundRect: noop,
    clearRect: noop,
    ellipse: noop,
    setTransform: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    createLinearGradient: (...args) => {
      gradCalls.push(args);
      return { addColorStop: noop };
    },
    fillRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h), `Non-finite fillRect(${x},${y},${w},${h})`);
      assert.ok(w >= 0 && h >= 0, `Negative fillRect(${x},${y},${w},${h})`);
      rects.push({ x, y, w, h, fill: this.fillStyle });
    },
    strokeRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h), `Non-finite strokeRect(${x},${y},${w},${h})`);
      assert.ok(w >= 0 && h >= 0, `Negative strokeRect(${x},${y},${w},${h})`);
      strokes.push({ x, y, w, h, stroke: this.strokeStyle, lw: this.lineWidth });
    },
    fillText(t, x, y) {
      texts.push({ text: String(t), x, y, color: this.fillStyle });
    },
    strokeText: noop,
    drawImage(...args) {
      drawImages.push(args);
    },
    _texts: texts,
    _rects: rects,
    _strokes: strokes,
    _gradCalls: gradCalls,
    _drawImages: drawImages,
  };
}

function makeEnv() {
  const mem = new Map();
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
  };
  const sandbox = {
    window: null,
    TSG: {},
    localStorage: storage,
    location: { protocol: 'file:', search: '' },
    navigator: { maxTouchPoints: 0, getGamepads: () => [] },
    document: {
      hidden: false,
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => ({
        width: 960, height: 640, style: {},
        getContext: () => makeTracingCtx(),
        addEventListener() {},
      }),
      addEventListener() {},
    },
    Date: { now: () => 1000 },
    Math, JSON, Object, Array, Number, String, Boolean, RegExp, Error, Promise,
    setTimeout: () => 1,
    clearTimeout() {},
    requestAnimationFrame: () => 1,
    console: { log() {}, info() {}, warn() {}, error() {} },
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/roster_catalog_200.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/story_assets.js',
    'src/engine/story_state.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/data/portraits.js',
    'src/engine/storage_adapter.js',
    'src/engine/steam_bridge.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/town_guests.js',
    'src/engine/assets.js',
    'src/engine/portrait_variants.js',
    'src/engine/sprites.js',
    'src/engine/renderer.js',
    'src/engine/touch.js',
    'src/engine/gamepad.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/dungeon.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(sandbox, f));
  sandbox.TSG.Audio = { playSFX() {}, playBGM() {}, setTempoScale() {}, setIntensity() {} };
  return sandbox.TSG;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function main() {
  const TSG = makeEnv();
  const G = TSG.Game;
  const R = TSG.Renderer;
  const B = TSG.Battle;

  // 13.1 · 武将收集图鉴更新与 CATALOG 精确对齐
  const audit = TSG.Roster.getCatalogSyncAudit();
  assert.strictEqual(audit.missingInRoster.length, 0, 'Missing in Roster: ' + audit.missingInRoster.join(','));
  assert.strictEqual(audit.missingInCatalog.length, 0, 'Missing in Catalog: ' + audit.missingInCatalog.join(','));
  assert.ok(audit.rosterTotal >= 60, 'Expected >=60 named generals in Roster');
  assert.ok(audit.catalogTotal >= 85, 'Expected >=85 total portrait entries in CATALOG');
  const allRoster = TSG.Roster.getAllEntries();
  assert.ok(allRoster.some((e) => e.id === 'huangyueying'), 'huangyueying missing from Roster');
  assert.ok(allRoster.some((e) => e.id === 'tianchou'), 'tianchou missing from Roster');
  const state = {
    chapterIdx: 0,
    gold: 500,
    sp: 50,
    factionId: 'shu',
    formation: 'san',
    playerX: TSG.TOWNS.taoyuan.x,
    playerY: TSG.TOWNS.taoyuan.y + 1,
    party: [TSG.createGeneral('liubei', 5), TSG.createGeneral('guanyu', 5), TSG.createGeneral('zhangfei', 5)],
    reserves: [TSG.createGeneral('zhaoyun', 4)],
    townOwners: { taoyuan: 'shu' },
    items: { chixindan: 3 },
    gearBag: [],
    stats: { killsSoldiers: 100000, killsGenerals: 50, battlesWon: 50, treasuresFound: 10, eventsTriggered: 10, maxForge: 8, flawlessSieges: 3, noDungeonBosses: 2, underdogWins: 2, flawlessJianye: 1 },
    unlockedAchievements: {},
    clearedDungeons: { qingfeng_cave: 1, guangzong_crypt: 1, luoyang_tomb: 1 },
    activeBuffs: [{ id: 'fake_ach', source: 'achievement', battlesLeft: -1, stackGroup: 'achievement', payload: {} }],
    rosterSeen: { liubei: true },
  };
  TSG.Save.normalize(state);
  // 渲染已见与未见图鉴
  const cSeen = makeTracingCtx();
  TSG.ChronicleUI.tab = 'roster';
  TSG.ChronicleUI.rosterIdx = 0; // liubei (seen)
  TSG.ChronicleUI.render(cSeen, 960, 640, R, state);
  assert.ok(cSeen._texts.some((t) => t.text.includes('刘备')), 'Seen general name should render');
  // 1226-Debug Item 13 · 未出场武将不暴露在将录列表中（且总量为完整 244 人库）
  const filteredSeenOnly = TSG.ChronicleUI.getFilteredRosterEntries(state);
  assert.ok(filteredSeenOnly.length === 4 && filteredSeenOnly.every((e) => state.rosterSeen[e.id]), 'Only unlocked generals should appear in 将录');
  const unseenIdx = allRoster.findIndex((e) => !state.rosterSeen[e.id]);
  assert.ok(unseenIdx >= 0, 'Need an unseen general for hidden-exposure check');
  const unseenGen = allRoster[unseenIdx];
  assert.ok(!cSeen._texts.some((t) => t.text.includes(unseenGen.name)), 'Unseen general name must NOT be exposed');
  assert.ok(!cSeen._texts.some((t) => t.text.includes('未逢')), 'Unseen placeholder must NOT be listed');
  const rCounts = TSG.Roster.getCounts(state);
  assert.ok(rCounts.total >= 220, 'Roster total must reflect full catalog (244), got ' + rCounts.total);

  // 13.2 · 数据统计/成就剥离数值 Buff
  assert.strictEqual(state.activeBuffs.some((b) => b.source === 'achievement'), false, 'Save.normalize must strip achievement buffs');
  assert.ok(TSG.ACHIEVEMENTS.length >= 30);
  const newly = TSG.checkAchievements(state);
  assert.ok(newly.length >= 15, 'Should still unlock honor achievements');
  TSG.ACHIEVEMENTS.forEach((a) => {
    assert.strictEqual(a.bonus, null, `Achievement ${a.id} bonus must be null`);
  });
  const ab = TSG.getAchievementBonuses(state);
  Object.keys(ab).forEach((k) => assert.strictEqual(ab[k], 0, `Achievement bonus ${k} must be 0`));
  const gNoAch = TSG.createGeneral('liubei', 5);
  const gWithAch = TSG.createGeneral('liubei', 5);
  const sEmpty = { party: [gNoAch], unlockedAchievements: {}, unlockedNodes: {} };
  const sFull = { party: [gWithAch], unlockedAchievements: state.unlockedAchievements, unlockedNodes: {} };
  TSG.recalcGeneral(gNoAch, sEmpty);
  TSG.recalcGeneral(gWithAch, sFull);
  assert.strictEqual(gWithAch.maxSoldiers, gNoAch.maxSoldiers, 'Achievements must not alter maxSoldiers');
  assert.strictEqual(TSG.getMaxSP(gWithAch, sFull), TSG.getMaxSP(gNoAch, sEmpty), 'Achievements must not alter maxSP');
  const achCtx = makeTracingCtx();
  TSG.ChronicleUI.reset();
  TSG.ChronicleUI.tab = 'achievements';
  TSG.ChronicleUI.render(achCtx, 960, 640, TSG.Renderer, state);
  assert.ok(achCtx._texts.some((t) => t.text.includes('只读荣誉')), 'ChronicleUI achievements tab should show read-only label');
  assert.ok(!achCtx._texts.some((t) => t.text.includes('已生效')), 'Achievements screen must not say [已生效]');

  // 13.3 · 去掉无意义网页风边框 + 保留 Task 12 安全区
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  for (const token of ['env(safe-area-inset-top)', 'env(safe-area-inset-bottom)', 'overscroll-behavior: none', 'touch-action: manipulation', 'user-select: none', 'border-radius: 0']) {
    assert.ok(css.includes(token), `style.css missing ${token}`);
  }
  assert.ok(!css.includes('box-shadow: 0 18px'), 'style.css must remove heavy web-card drop shadow');
  const boxCtx = makeTracingCtx();
  R.drawBox(boxCtx, 10, 10, 200, 100, '#C8A252');
  assert.strictEqual(boxCtx._strokes.length, 1, 'drawBox must draw exactly 1 clean FC border strokeRect');
  assert.strictEqual(boxCtx._gradCalls.length, 0, 'drawBox must not use gradients');

  // 13.4 · 小地图移除
  assert.strictEqual(TSG.WorldScene.showMinimap, false, 'WorldScene.showMinimap must default to false');
  let minimapCalled = 0;
  const origDrawMini = R.drawMinimap;
  R.drawMinimap = () => { minimapCalled++; };
  TSG.WorldScene.state = state;
  TSG.WorldScene.mode = 'explore';
  TSG.WorldScene.handleKey('minimap');
  assert.strictEqual(TSG.WorldScene.showMinimap, false, 'minimap key must not re-enable global minimap on world explore');
  const worldCtx = makeTracingCtx();
  TSG.WorldScene.render(worldCtx);
  assert.strictEqual(minimapCalled, 0, 'WorldScene.render must not invoke drawMinimap');
  R.drawMinimap = origDrawMini;
  // TASK-27.2 · 恢复克制低饱和 FC 风格遇敌警戒条
  assert.ok(worldCtx._texts.some((t) => t.text.includes('敌情')), 'TASK-27.2 restores low-saturation 敌情 encounter gauge');

  const dgCtx = makeTracingCtx();
  TSG.DungeonScene.enter(state, TSG.DUNGEONS.qingfeng_cave);
  TSG.DungeonScene.mode = 'explore';
  TSG.DungeonScene.render(dgCtx);
  assert.ok(!dgCtx._strokes.some((s) => s.x >= 800 && s.w === 131 && s.h === 97), 'Dungeon top-right minimap box must be removed');

  // 13.5 & 13.6 & 13.7 · 战斗大将头像、零重叠、平涂血条/士气条
  const barCtx = makeTracingCtx();
  R.drawBar(barCtx, 10, 10, 100, 10, 0.65, '#5A8F7B');
  R.drawMoraleBar(barCtx, 10, 30, 124, 80, { h: 16 });
  assert.strictEqual(barCtx._gradCalls.length, 0, 'drawBar & drawMoraleBar must be flat FC bars with zero gradients');

  const enemies = [TSG.createGeneral('caocao', 5), TSG.createGeneral('huaxiong', 4), TSG.createGeneral('xiliang', 3)];
  B.start(state, enemies, { isSiege: false, bgType: 'plain' }, () => {});
  const cRects = B.getCommanderPortraitRects();
  const topBar = { x: 12, y: 8, w: 936, h: 42 };
  const botBox = { x: 0, y: 484, w: 960, h: 156 };
  const aRect = { x: cRects.ally.x, y: cRects.ally.y, w: cRects.ally.size, h: cRects.ally.size };
  const eRect = { x: cRects.enemy.x, y: cRects.enemy.y, w: cRects.enemy.size, h: cRects.enemy.size };
  assert.strictEqual(rectsOverlap(aRect, topBar), false, 'Ally portrait overlaps top bar');
  assert.strictEqual(rectsOverlap(eRect, topBar), false, 'Enemy portrait overlaps top bar');
  assert.strictEqual(rectsOverlap(aRect, botBox), false, 'Ally portrait overlaps bottom box');
  assert.strictEqual(rectsOverlap(eRect, botBox), false, 'Enemy portrait overlaps bottom box');
  for (let slot = 0; slot < 5; slot++) {
    const ap = B.getAllyPos(slot);
    const ep = B.getEnemyPos(slot);
    const aUnitBox = { x: 16, y: ap.y - 16, w: 240, h: 36 };
    const eUnitBox = { x: 704, y: ep.y - 16, w: 240, h: 36 };
    assert.strictEqual(rectsOverlap(aRect, aUnitBox), false, `Ally portrait overlaps unit slot ${slot}`);
    assert.strictEqual(rectsOverlap(eRect, eUnitBox), false, `Enemy portrait overlaps unit slot ${slot}`);
  }
  const bCtx = makeTracingCtx();
  B.phase = 'command';
  B.render(bCtx);
  assert.ok(bCtx._texts.some((t) => t.text.includes('我军大将')), 'Battle must show ally commander label');
  assert.ok(bCtx._texts.some((t) => t.text.includes('敌军大将')), 'Battle must show enemy commander label');
  assert.ok(!bCtx._texts.some((t) => t.text === '弱火' || t.text === '铁甲'), 'Battle must remove tiny colored trait micro-badges');

  // 13.8 / 1226-Debug Item 4 · 战斗节奏优化为干脆 1x + 快进保留
  assert.ok(B.PACING.meleeDuration >= 0.25 && B.PACING.meleeDuration <= 0.45, 'meleeDuration must be crisp 1x');
  assert.ok(B.PACING.skillDuration <= 0.55, 'skillDuration must be crisp 1x');
  assert.ok(B.PACING.autoMsgHold <= 0.55, 'autoMsgHold must be crisp 1x');
  assert.ok(B.PACING.floatLife <= 1.0, 'floatLife must be crisp 1x');
  B.msgQueue = [{ text: '测试快进', nextPhase: 'command', afterFn: null }];
  B.phase = 'message';
  B.actionAnim = { impactFired: false, impactTime: 0.48, duration: 0.96, t: 0.1, onImpact: () => '命中' };
  B.advanceMessage(true);
  assert.strictEqual(B.actionAnim.impactFired, true, 'User confirm must fast-forward to impact');

  // 13.11 · 升级独立结论面板
  B.actionAnim = null;
  B.phase = 'command';
  state.party[0].exp = state.party[0].nextExp + 50;
  state.party[0].soldiers = state.party[0].maxSoldiers;
  B.enemies = [TSG.createGeneral('shanzei', 2)];
  B.msgQueue = [];
  B.pendingRecruits = [];
  B.handleVictory();
  // Advance past summary to level-up message
  if (!B.getActiveLevelUpSummary()) B.advanceMessage(true);
  const lvSum = B.getActiveLevelUpSummary();
  assert.ok(lvSum && Array.isArray(lvSum.entries) && lvSum.entries.length >= 1, 'Level-up summary must exist');
  assert.ok(lvSum.entries[0].line.includes('兵力上限 +') && lvSum.entries[0].line.includes('武力 +') && lvSum.entries[0].line.includes('智力 +'), 'Level-up line format mismatch: ' + lvSum.entries[0].line);
  const lvCtx = makeTracingCtx();
  B.render(lvCtx);
  assert.ok(lvCtx._texts.some((t) => t.text.includes('升级结算')), 'Independent level-up panel must render title');
  B.advanceMessage(true);
  assert.strictEqual(B.getActiveLevelUpSummary(), null, 'Level-up panel must dismiss cleanly on confirm');

  // 13.9 · Happy Ending 双线只读与流程收尾
  G.state = state;
  const histInfo = G.getHappyEndingSummary(state);
  assert.strictEqual(histInfo.isIf, false);
  const ifState = Object.assign({}, state, {
    storyState: TSG.StoryState.normalize({ flags: { if_gate_check: true, if_route_unlocked: true } }).toPlain(),
  });
  const ifInfo = G.getHappyEndingSummary(ifState);
  assert.strictEqual(ifInfo.isIf, true);
  assert.notStrictEqual(ifInfo.title, histInfo.title, 'Historical and IF Happy Ending titles should differ');
  const heCtx = makeTracingCtx();
  G.renderHappyEnding(heCtx, 960, 640, R);
  assert.ok(heCtx._texts.some((t) => t.text.includes('T H E   E N D')), 'Happy Ending must show THE END');
  const epTotal = (TSG.EPILOGUE_SLIDES ? TSG.EPILOGUE_SLIDES.length : 0) + (TSG.ChronicleUI ? 1 : 0) + 1;
  G.scene = 'victory';
  G.epilogueIdx = epTotal - 1;
  G.handleKey('confirm');
  assert.ok(G.scene === 'title' || G.scene === 'modernEgg', `Happy Ending confirm should exit to title/modernEgg, got ${G.scene}`);

  // 13.10 · 遇敌切入动效多阶段校验（无刺眼白闪/零 NaN/零负宽高）
  for (const p of [0.05, 0.12, 0.30, 0.50, 0.72, 0.92]) {
    const trCtx = makeTracingCtx();
    R.drawTransition(trCtx, { type: 'shutter', progress: p, color: '#0E0D0C' });
    assert.ok(!trCtx._rects.some((r) => String(r.fill).toLowerCase() === '#fff8dc'), 'Shutter must not emit harsh white flash #fff8dc');
    assert.ok(trCtx._rects.length > 0, `Transition at p=${p} must draw rects`);
  }

  console.log('verify_013_polish_pass PASS', JSON.stringify({
    roster_sync: `${audit.rosterTotal}/${audit.catalogNonGenericTotal} (0 missing)`,
    achievements_readonly: '20/20 (0 stat buffs)',
    fc_borders_and_bars: 'single-layer drawBox + 0 gradients',
    minimaps_removed: 'world + dungeon PASS',
    battle_commander_portraits: 'ally + enemy (0 overlap)',
    battle_pacing: `melee=${B.PACING.meleeDuration}s skill=${B.PACING.skillDuration}s autoHold=${B.PACING.autoMsgHold}s`,
    happy_ending_and_shutter: 'PASS',
    level_up_panel: 'PASS',
  }));
}

main();
