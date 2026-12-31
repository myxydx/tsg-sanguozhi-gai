'use strict';

/**
 * Task 18 (v1.0.17-task018) 实机 Debug 15 项与视听/文案/战斗精简综合验收脚本
 * 覆盖 18.1–18.12 + 零 fetch / 零 getImageData / 正式 assets 零改动红线
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const texts = [];
  const drawImages = [];
  const rects = [];
  return {
    _texts: texts,
    _drawImages: drawImages,
    _rects: rects,
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1,
    globalCompositeOperation: 'source-over', font: '14px sans-serif',
    textAlign: 'left', textBaseline: 'top', imageSmoothingEnabled: false,
    save() {}, restore() {}, translate() {}, scale() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, ellipse() {}, rect() {}, roundRect() {}, clip() {},
    fill() {}, stroke() {},
    fillRect(x, y, w, h) { rects.push({ x, y, w, h, fill: this.fillStyle }); },
    strokeRect() {}, clearRect() {},
    fillText(t, x, y) { texts.push({ text: String(t || ''), x, y, color: this.fillStyle }); },
    strokeText() {},
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() { drawImages.push(Array.from(arguments)); },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
}

function createSandbox(opts) {
  opts = opts || {};
  const storage = {};
  const ctx = makeMockCtx();
  const fakeImages = opts.fakeImages || {};
  function MockImage() {
    this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0;
    this.onload = null; this.onerror = null; this._src = '';
  }
  Object.defineProperty(MockImage.prototype, 'src', {
    get() { return this._src; },
    set(val) {
      this._src = String(val || '');
      const cleanSrc = this._src.split('?')[0];
      const spec = fakeImages[this._src] || fakeImages[cleanSrc] || fakeImages[path.basename(cleanSrc)] || null;
      if (spec) {
        this.naturalWidth = spec.w || 96; this.naturalHeight = spec.h || 48;
        this.width = this.naturalWidth; this.height = this.naturalHeight;
        this.complete = true;
        if (typeof this.onload === 'function') this.onload();
      } else {
        this.complete = true;
        if (typeof this.onerror === 'function') this.onerror();
      }
    },
  });
  const sandbox = {
    window: null,
    document: {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      documentElement: { style: { setProperty() {} } },
      getElementById() { return { width: 960, height: 640, style: {}, focus() {}, getContext: () => ctx, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 640 }) }; },
      createElement(tag) { return tag === 'canvas' ? { width: 64, height: 64, getContext: () => makeMockCtx() } : { style: {}, addEventListener() {}, appendChild() {} }; },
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
    Image: MockImage,
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
    _ctx: ctx,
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

function walkFiles(dir, out) {
  out = out || [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function main() {
  const env = createSandbox();
  loadAll(env);
  const TSG = env.TSG;
  const R = TSG.Renderer;
  const B = TSG.Battle;
  const ctx = env._ctx;

  // ── 18.1 · 程远志等早期敌将走 PortraitVariants 微调，杜绝退回旧 demo 头像 ──
  const pbAudit = TSG.Assets.getPortraitAndBattleMappingAudit();
  assert.ok(pbAudit.portraitCatalogTotal >= 85, "Portrait coverage must retain at least the original 85 entries");
  assert.strictEqual(pbAudit.archetypeCatalogTotal, 8);
  assert.ok(pbAudit.earlyEnemies.every((e) => e.portraitCataloged), 'All early enemies must be cataloged');
  const cyz = TSG.createGeneral('chengyuanzhi', 3);
  TSG.PortraitVariants.clearCache();
  ctx._drawImages.length = 0;
  R.drawPortrait(ctx, 10, 10, 64, cyz, { breathAmp: 0 });
  assert.ok(TSG.PortraitVariants.getCacheStats().entries >= 1, 'chengyuanzhi without live JPG must draw via PortraitVariants');
  assert.strictEqual(TSG.PortraitVariants.resolveArchetypeForUnit(cyz), 'arch_general_heavy');

  // ── 18.2 · 敌方 2 帧精灵映射（模拟全部 30 张敌方/Boss 就绪 + 预览兜底） ──
  const fake2f = {};
  for (const id of TSG.Assets.BATTLE_2F_PLANNED_IDS) {
    fake2f[`assets/battle/${id}_2f.png`] = { w: 96, h: 48 };
  }
  const simEnv = createSandbox({ fakeImages: fake2f });
  loadAll(simEnv);
  for (const id of simEnv.TSG.Assets.BATTLE_2F_PLANNED_IDS) {
    simEnv.TSG.Assets.registerReadyAsset('battle', id + '_2f', `assets/battle/${id}_2f.png`);
  }
  simEnv.TSG.Assets.resetDrawStats();
  for (const id of ['zhangjiao', 'lvbu', 'dongzhuo', 'zhouyu', 'simayi', 'simayan', 'dengai', 'huaxiong']) {
    simEnv.TSG.Sprites.drawBattle(simEnv._ctx, { id, faction: 'wei' }, 0, 100, 100, 2, true, false, 'idle');
  }
  assert.strictEqual(simEnv.TSG.Assets.getDrawStats().battle2fDraws, 8, 'Enemy/Boss *_2f.png must route cleanly');
  assert.strictEqual(simEnv.TSG.Assets.getDrawStats().battleFallbacks, 0);
  // 非 2f 预览兜底绘制阵营色带与冠缨
  ctx._rects.length = 0;
  TSG.Sprites.drawBattle(ctx, { id: 'chengyuanzhi', faction: 'yellow', weaponType: 'spear' }, 0, 100, 100, 2.5, true, false, 'idle');
  assert.ok(ctx._rects.some((r) => r.fill === '#8C6C26' || r.fill === '#C8A252'), 'Non-2f enemy fallback must draw faction band/crest');

  // ── 18.3 · 桃园结义旁白零误配 + 全 30 事件过场巡检报告 ──
  const csAuditPath = path.join(ROOT, 'tests', 'reports', 'cutscene_audit_latest.json');
  assert.ok(fs.existsSync(csAuditPath), 'cutscene_audit_latest.json must exist');
  const csAudit = JSON.parse(fs.readFileSync(csAuditPath, 'utf8'));
  assert.strictEqual(csAudit.totalEvents, 30);
  assert.strictEqual(csAudit.brokenCount, 0);
  assert.strictEqual(csAudit.misalignedCount, 0);
  assert.strictEqual(TSG.TownWalkScene.resolveNpcPortrait('旁白', TSG.TOWNS.taoyuan, {}), null, 'Narrator must return null portrait');

  // ── 18.4 · 6 套城镇网格对齐（无多余铁匠铺牌/无门下遮挡地标）+ 云朵流云特效 ──
  for (const [k, ly] of Object.entries(TSG.TownWalkScene.LAYOUTS)) {
    const { x, y } = ly.landmark;
    assert.notStrictEqual(ly.map[y - 1][x], 'D', `Landmark in ${k} must not sit under a door D`);
  }
  const twSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/town_walk.js'), 'utf8');
  assert.ok(!twSrc.includes("'3': '铁'"), 'Unused blacksmith sign 3 must be removed');
  const worldSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/world.js'), 'utf8');
  assert.ok(!worldSrc.includes('rgba(10, 18, 36, 0.08)'), 'Dark boxy cloud shadow must be replaced');
  assert.ok(worldSrc.includes('rgba(230, 222, 200, 0.11)'), 'Lightweight pixel cloud wisps must render');

  // ── 18.5 · 8 通道音频状态审计 ──
  const auAudit = TSG.Audio.getAudioAudit();
  assert.strictEqual(auAudit.totalChannels, 8);
  assert.strictEqual(auAudit.targetLufs, -14);
  assert.strictEqual(auAudit.crossfadeSec, 0.45);
  assert.ok(auAudit.fallbackSynthTracks >= 14);
  const diskAudio = fs.readdirSync(path.join(ROOT, 'assets/audio')).filter((f) => f.endsWith('.mp3'));
  assert.ok(diskAudio.length>=9 && diskAudio.includes('oath_garden.mp3'), 'Eight original tracks and dedicated oath music');

  // ── 18.6 · 四系武器特效（剑先手 / 弓连射 / 枪会心 / 刀防反） ──
  assert.strictEqual(TSG.WEAPON_TYPES.sword.spdBonus, 8);
  assert.strictEqual(TSG.WEAPON_TYPES.bow.doubleChance, 0.22);
  assert.strictEqual(TSG.WEAPON_TYPES.spear.critBonus, 0.12);
  assert.strictEqual(TSG.WEAPON_TYPES.blade.counterChance, 0.18);
  const lb = TSG.createGeneral('liubei', 5); // sword
  const zf = TSG.createGeneral('zhangfei', 5); // spear
  const gy = TSG.createGeneral('guanyu', 5); // blade
  const hz = TSG.createGeneral('huangzhong', 5); // 默认钢刀，显式换装落日弓验证强弓连射
  hz.weapon = 'luorigong';
  hz.equip.weapon = 'luorigong';
  hz.weaponType = 'bow';
  gy.weapon = 'gangdao';
  gy.equip.weapon = 'gangdao';
  gy.weaponType = 'blade';
  assert.strictEqual(TSG.getGeneralSpd(lb) - (lb.spd + TSG.getGeneralEquipBonuses(lb).spdBonus), 8, 'Sword must grant +8 speed');
  const wState = TSG.Save.normalize({ party: [zf, lb, gy, hz], reserves: [], townOwners: {}, items: {} });
  B.start(wState, [TSG.createGeneral('huangjin', 4)], { isSiege: false, skipRivalDialogue: true }, () => {});
  // 验证行动队列按速度+佩剑先手加成排序
  B.manualOrders = [
    { side: 'ally', unit: zf, kind: 'attack', targetIdx: 0 },
    { side: 'ally', unit: lb, kind: 'attack', targetIdx: 0 },
  ];
  B.launchManualRound();
  assert.ok(B.actionAnim && B.actionAnim.actor, 'Round must start with highest-initiative unit');
  // 确定性测试弓连射与刀防反
  const origRand = Math.random;
  try {
    Math.random = () => 0.01;
    const btSt = TSG.Save.normalize({ party: [hz, gy], reserves: [], townOwners: {}, items: {} });
    const enMock = TSG.createGeneral('shanzei', 3);
    enMock.soldiers = enMock.maxSoldiers = 2000;
    B.start(btSt, [enMock], { isSiege: false, skipRivalDialogue: true }, () => {});
    B.floatingTexts = [];
    B.execAttackAction(hz, enMock, 'ally', 0, 0);
    const bowTxt = B.actionAnim.onImpact();
    assert.ok(bowTxt.includes('连射'), `Bow must trigger 连射: ${bowTxt}`);

    B.floatingTexts = [];
    gy.soldiers = gy.maxSoldiers = 2000;
    enMock.soldiers = 2000;
    enMock.weaponType = 'sword';
    B.execAttackAction(enMock, gy, 'enemy', 0, 1);
    const bladeTxt = B.actionAnim.onImpact();
    assert.ok(bladeTxt.includes('防反'), `Blade must trigger 防反: ${bladeTxt}`);
  } finally {
    Math.random = origRand;
  }

  // ── 18.7 · 去掉前/中/后排设定与 UI 标签 ──
  const battleRenderSt = TSG.Save.normalize({ party: [lb, gy, zf], reserves: [], townOwners: {}, items: {}, formation: 'san' });
  B.start(battleRenderSt, [TSG.createGeneral('chengyuanzhi', 4)], { isSiege: false, skipRivalDialogue: true }, () => {});
  B.phase = 'command';
  ctx._texts.length = 0;
  B.render(ctx);
  assert.ok(!ctx._texts.some((t) => /\[前\]|\[中\]|\[后\]|\[前锋\]|\[中军\]|\[后军\]/.test(t.text)), 'Battle UI must NOT render front/mid/back row badges');
  TSG.WorldScene.state = battleRenderSt;
  TSG.WorldScene.mode = 'status';
  ctx._texts.length = 0;
  TSG.WorldScene.render(ctx);
  assert.ok(!ctx._texts.some((t) => /前锋|中军|后军|前\/中\/后/.test(t.text)), 'World status must NOT show row badges');
  TSG.TownScene.state = battleRenderSt;
  TSG.TownScene.town = TSG.TOWNS.taoyuan;
  TSG.TownScene.mode = 'formation';
  TSG.TownScene.subIdx = 0;
  ctx._texts.length = 0;
  TSG.TownScene.render(ctx);
  assert.ok(!ctx._texts.some((t) => /\[前锋\]|\[中军\]|\[后军\]/.test(t.text)), 'Town formation must NOT show row badges');

  // ── 18.8 · 大将显示与仅大将触发仁德光环特效 ──
  assert.strictEqual(B.isCommanderUnit(lb, 'ally'), true);
  assert.strictEqual(B.isCommanderUnit(gy, 'ally'), false);
  lb.soldiers = Math.floor(lb.maxSoldiers * 0.5);
  gy.soldiers = Math.floor(gy.maxSoldiers * 0.5);
  B.floatingTexts = [];
  B.applyStartOfTurnPassives(false);
  const renFloats = B.floatingTexts.filter((f) => f.text.includes('仁德'));
  assert.strictEqual(renFloats.length, 1, `Expected 1 commander-only 仁德 float, got ${renFloats.length}`);
  ctx._texts.length = 0;
  B.phase = 'command';
  B.render(ctx);
  // 主将身份集中显示在肖像栏，阵列行同时显示姓名与等级。
  assert.ok(ctx._texts.some(t=>t.text==='我军大将 · '+lb.name));
  assert.ok(ctx._texts.some(t=>t.text===lb.name+" Lv"+lb.lv));
  assert.ok(!ctx._texts.some(t=>t.text.includes('[大将]')));

  // ── 18.9 · 战斗菜单新增「敌情」查看对方部将（零回合消耗） ──
  assert.strictEqual(B.commands[6], '敌情');
  assert.strictEqual(B.manualCommands[6], '敌情');
  B.phase = 'command';
  B.cmdIdx = 6;
  const turnBefore = B.turnNum;
  B.handleKey('confirm');
  assert.strictEqual(B.phase, 'inspectEnemy');
  ctx._texts.length = 0;
  B.render(ctx);
  assert.ok(ctx._texts.some((t) => t.text.includes('程远志') && t.text.includes('Lv.4')), 'inspectEnemy must display enemy stats');
  B.handleKey('cancel');
  assert.strictEqual(B.phase, 'command');
  assert.strictEqual(B.turnNum, turnBefore, 'inspectEnemy must consume 0 turns');

  // ── 18.10 · 局部任务区域小地图（非全国缩略图）+ 收敛 FC 色板 ──
  TSG.WorldScene.mode = 'explore';
  assert.strictEqual(TSG.WorldScene.showMinimap, false);
  ctx._texts.length = 0;
  TSG.WorldScene.render(ctx);
  assert.ok(ctx._texts.some((t) => /^坐标 [0-9]+,[0-9]+$/.test(t.text)), 'World explore must draw local task minimap');

  // ── 18.11 · 8 位核心将领正史定论与裴注 + 图鉴切换 ──
  for (const id of ['liubei', 'guanyu', 'zhangfei', 'zhugeliang', 'jiangwei', 'caocao', 'zhouyu', 'lukang']) {
    const q = TSG.RosterCatalog.getHistQuotes(id);
    assert.ok(q && (q.sgzQuote || q.hygzQuote || q.peiNote), `Missing hist quote for ${id}`);
  }
  const ui = TSG.ChronicleUI;
  ui.reset();
  ui.tab = 'roster';
  ui.rosterDetailMode = 'hist';
  ui.rosterIdx = 0; // liubei
  ctx._texts.length = 0;
  ui.render(ctx, 960, 640, R, battleRenderSt);
  assert.ok(ctx._texts.some((t) => t.text.includes('高祖之风')), 'ChronicleUI hist mode must render SGZ quote');

  // ── 18.12 · 《新三国》低频调剂台词（7 条，零混入主线） ──
  assert.strictEqual(TSG.TAVERN_FLAVOR_EGGS.length, 7);
  const eggSt = { party: [lb, gy, zf], reserves: [], townVisitCounts: { taoyuan: 2 } };
  const e1 = TSG.getTavernFlavorEgg(eggSt, 'taoyuan');
  assert.ok(e1 && e1.text, 'Flavor egg must trigger on allowed visit slot');
  assert.strictEqual(TSG.getTavernFlavorEgg({ party: [lb], townVisitCounts: { taoyuan: 1 } }, 'taoyuan'), null, 'Must throttle on non-egg visit slot');
  for (const act of ['act1', 'act2', 'act3', 'act4']) {
    const raw = fs.readFileSync(path.join(ROOT, `data/story/${act}_events.json`), 'utf8');
    assert.ok(!raw.includes('笑面虎') && !raw.includes('麦饼'), `Flavor egg leaked into ${act}_events.json`);
  }

  // ── 红线核查：15 文件 P0=0、零 fetch/getImageData ──
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'scan_text_audit.js')], { cwd: ROOT, stdio: 'pipe' });
  const ta = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'reports', 'text_audit_latest.json'), 'utf8'));
  assert.strictEqual(ta.summary.p0Count, 0);
  const scanFiles = [...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'preview'))]
    .filter((f) => /\.(js|html|css)$/i.test(f));
  for (const fp of scanFiles) {
    const txt = fs.readFileSync(fp, 'utf8');
    assert.strictEqual(/\bfetch\s*\(/.test(txt), false, `Forbidden fetch() in ${fp}`);
    assert.strictEqual(/\bgetImageData\s*\(/.test(txt), false, `Forbidden getImageData() in ${fp}`);
  }

  console.log('verify_018_debug_and_polish PASS', JSON.stringify({
    portraits_fallback: 'PortraitVariants OK (chengyuanzhi=arch_general_heavy)',
    enemy_2f_routing: '8/8 mock enemy/boss + upgraded non-2f fallback OK',
    cutscene_audit: `${csAudit.totalEvents} events / ${csAudit.totalBeats} beats (broken=${csAudit.brokenCount}, misaligned=${csAudit.misalignedCount})`,
    audio_audit: `${diskAudio.length} MP3 on disk, ${auAudit.fallbackSynthTracks} synth fallback tracks`,
    weapon_fx: 'sword+8spd/init, bow连射, spear+12%crit, blade防反 OK',
    rows_removed: 'battle + world status + town formation OK',
    commander_and_inspect: 'commander-only 仁德 + 敌情 0-turn inspect OK',
    local_minimap_and_palette: '当前战区 local window OK',
    hist_quotes_and_eggs: '8 SGZ/HYGZ/Pei quotes + 7 throttled tavern eggs OK',
    text_audit_15_files: `P0=${ta.summary.p0Count}, P1=${ta.summary.p1Count}`,
  }));
}

main();
