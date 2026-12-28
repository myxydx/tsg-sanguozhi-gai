'use strict';

/**
 * Task 14 · 220+ 正史名册扩充、名人立绘目录登记与非名人原型微调渲染器 综合验收脚本
 * 覆盖：
 *  14.1 TSG.RosterCatalog 总数 >=220、ID/姓名 100% 唯一、11 项 Schema 校验、histSource 限 SGZ/PEIZHU/HYGZ、
 *       bioShort <= 40、L1 60/60 与既有 TSG.Roster 零漂移、TSG.GENERALS 战斗数值完全隔离
 *  14.2 20 名正史名人立绘登记（chen_gong -> chengong 别名，tianyu pending_p1，18 新 planned）+ 8 原型底图登记 +
 *       零 404 盲探 + docs/ASSET_PRODUCTION_MATRIX.csv 校验
 *  14.3 零 getImageData() / 零 fetch()、file:// 安全、TSG.PortraitVariants 确定性渲染/缓存复用/
 *       程序化兜底与 Mock 底图 globalCompositeOperation 合成、跨阵营视觉配方区分
 *  14.4 ChronicleUI 分级(L1..L4)与势力筛选/点击热区/渲染、TownWalkScene NPC 原型立绘解析、
 *       scan_text_audit.js 全 7 文件 P0 = 0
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
  const drawImages = [];
  const opsUsed = [];
  let gco = 'source-over';
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    fillStyle: '#000',
    strokeStyle: '#000',
    get globalCompositeOperation() { return gco; },
    set globalCompositeOperation(v) { gco = v; opsUsed.push(v); },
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
    clearRect: noop,
    setTransform: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    fillRect(x, y, w, h) {
      rects.push({ x, y, w, h, fill: this.fillStyle, op: gco });
    },
    strokeRect: noop,
    fillText(t, x, y) {
      texts.push({ text: String(t), x, y, color: this.fillStyle });
    },
    strokeText: noop,
    drawImage(...args) {
      drawImages.push({ args, op: gco });
    },
    _texts: texts,
    _rects: rects,
    _drawImages: drawImages,
    _opsUsed: opsUsed,
  };
}

function makeEnv(protocol) {
  const requested = [];
  const createdCanvases = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: protocol || 'file:', search: '' },
    navigator: { maxTouchPoints: 0, getGamepads: () => [] },
    Image: function () {
      const self = this;
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
      Object.defineProperty(this, 'src', {
        get() { return self._src; },
        set(v) { self._src = String(v); requested.push(self._src); },
      });
    },
    document: {
      hidden: false,
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => {
        const ctx = makeTracingCtx();
        const cv = { width: 64, height: 64, style: {}, _ctx: ctx, getContext: () => ctx, addEventListener() {} };
        createdCanvases.push(cv);
        return cv;
      },
      addEventListener() {},
    },
    Date: { now: () => 1000 },
    Math, JSON, Object, Array, Number, String, Boolean, RegExp, Error, Promise,
    setTimeout: () => 1,
    clearTimeout() {},
    console: { log() {}, info() {}, warn() {}, error() {} },
    __requested: requested,
    __createdCanvases: createdCanvases,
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
    'src/engine/audio.js',
    'src/engine/assets.js',
    'src/engine/portrait_variants.js',
    'src/engine/sprites.js',
    'src/engine/renderer.js',
    'src/scenes/town_walk.js',
    'src/scenes/chronicle_ui.js',
  ].forEach((f) => loadInto(sandbox, f));
  return sandbox;
}

function walkJsFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJsFiles(p, out);
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.html')) out.push(p);
  }
}

function main() {
  const env = makeEnv('file:');
  const TSG = env.TSG;
  const RC = TSG.RosterCatalog;
  const PV = TSG.PortraitVariants;
  const A = TSG.Assets;

  // ── 14.1 · 220+ 正史名册数据层与数值隔离 ──
  const all = RC.getAll();
  const stats = RC.getStats();
  assert.ok(all.length >= 220, `Expected >=220 entries, got ${all.length}`);
  assert.strictEqual(stats.total, all.length);
  assert.strictEqual(stats.byTier.L1, 60, `Expected exactly 60 L1 entries, got ${stats.byTier.L1}`);
  assert.ok(stats.byTier.L2 >= 50 && stats.byTier.L3 >= 50 && stats.byTier.L4 >= 35, 'L2/L3/L4 tiers must be richly populated');

  const ids = new Set();
  const names = new Set();
  const requiredFields = ['id', 'name', 'courtesy', 'faction', 'roleTier', 'histSource', 'chapterSpan', 'origin', 'bioShort', 'archetype', 'variantSeed'];
  const bannedFictional = ['貂蝉', '周仓', '关索', '鲍三娘', '潘凤', '邢道荣', '兀突骨', '祝融夫人'];
  for (const e of all) {
    for (const f of requiredFields) {
      assert.ok(e[f] !== undefined && e[f] !== null && e[f] !== '', `Entry ${e.id} missing required field ${f}`);
    }
    assert.strictEqual(ids.has(e.id), false, `Duplicate id: ${e.id}`);
    ids.add(e.id);
    assert.strictEqual(names.has(e.name), false, `Duplicate name: ${e.name}`);
    names.add(e.name);
    assert.ok(['L1', 'L2', 'L3', 'L4'].includes(e.roleTier), `Invalid roleTier on ${e.id}: ${e.roleTier}`);
    assert.ok(['SGZ', 'PEIZHU', 'HYGZ'].includes(e.histSource), `Invalid histSource on ${e.id}: ${e.histSource}`);
    assert.ok(e.bioShort.length <= 40, `bioShort > 40 chars on ${e.id}: ${e.bioShort.length}`);
    assert.ok(RC.ARCHETYPE_KEYS.includes(e.archetype), `Invalid archetype on ${e.id}: ${e.archetype}`);
    assert.ok(Number.isInteger(e.variantSeed) && e.variantSeed >= 0, `Invalid variantSeed on ${e.id}: ${e.variantSeed}`);
    assert.strictEqual(bannedFictional.includes(e.name), false, `Purely fictional character excluded: ${e.name}`);
  }

  // L1 60/60 既有映射零改动
  const l1Roster = TSG.Roster.getAllEntries();
  assert.strictEqual(l1Roster.length, 60);
  for (let i = 0; i < 60; i++) {
    assert.strictEqual(all[i].id, l1Roster[i].id, `L1 order/id drift at ${i}`);
    assert.strictEqual(all[i].name, l1Roster[i].name, `L1 name drift at ${i}`);
    assert.strictEqual(all[i].faction, l1Roster[i].faction, `L1 faction drift at ${i}`);
    assert.strictEqual(all[i].roleTier, 'L1');
  }
  assert.strictEqual(RC.getById('chen_gong').id, 'chengong', 'chen_gong alias must resolve to chengong');

  // 数值隔离校验：TSG.GENERALS 核心数值未被污染
  assert.strictEqual(TSG.GENERALS.liubei.str, 76);
  assert.strictEqual(TSG.GENERALS.liubei.int, 78);
  assert.strictEqual(TSG.GENERALS.guanyu.str, 97);
  assert.strictEqual(TSG.GENERALS.zhugeliang.int, 100);

  // ── 14.2 · 20 名正史名人 + 8 原型底图登记与零 404 ──
  const required20 = [
    'xunyou', 'zhongyao', 'cuiyan', 'manchong', 'duji',
    'chengyu', 'tianyu', 'mazhong', 'zhangyi_ni', 'luoxian',
    'qiaozhou', 'lvkai', 'zhangzhao', 'guyong', 'buzhi',
    'heqi', 'zhuhuan', 'chen_gong', 'zhanglu', 'kebineng',
  ];
  const required8Arch = [
    'arch_general_heavy', 'arch_general_light', 'arch_general_old', 'arch_strategist',
    'arch_civil_official', 'arch_scribe', 'arch_frontier', 'arch_commoner',
  ];
  env.__requested.length = 0;
  for (const tid of required20) {
    const entry = A.getCatalogEntry('portraits', tid);
    assert.ok(entry, `CATALOG.portraits must register ${tid}`);
    assert.strictEqual(entry.status, 'ready', `Promoted portrait ${tid} must be ready after --apply`);
    assert.ok(RC.getById(tid), `RosterCatalog must contain ${tid}`);
  }
  assert.strictEqual(A.getCatalogEntry('portraits', 'tianyu').status, 'ready');
  assert.strictEqual(A.getCatalogEntry('portraits', 'chen_gong').key, 'chengong');
  for (const ak of required8Arch) {
    const ae = A.getCatalogEntry('archetypes', ak);
    assert.ok(ae, `CATALOG.archetypes must register ${ak}`);
    assert.strictEqual(ae.status, 'ready', `Promoted archetype ${ak} must be ready after --apply`);
    assert.ok(ae.path.startsWith('assets/portraits/archetypes/'), `Unexpected path ${ae.path}`);
  }
  assert.strictEqual(A.get('portraits', '__unregistered_portrait__'), null);
  assert.strictEqual(A.getArchetypeImage('__unregistered_arch__'), null);
  assert.strictEqual(env.__requested.length, 0, 'Unregistered portraits & archetypes must trigger 0 Image requests');

  const csvText = fs.readFileSync(path.join(ROOT, 'docs', 'ASSET_PRODUCTION_MATRIX.csv'), 'utf8');
  const csvLines = csvText.trim().split(/\r?\n/);
  assert.strictEqual(csvLines.length, 1 + 85 + 8 + 12 + 8, `CSV line count mismatch: ${csvLines.length}`);
  assert.ok(csvText.includes('Task14核对(别名chen_gong)'), 'CSV must note chen_gong alias on chengong');
  for (const ak of required8Arch) {
    assert.ok(csvText.includes(`archetype_base,T2,${ak},`), `CSV missing archetype row ${ak}`);
  }

  // ── 14.3 · 零 getImageData/fetch 与原型微调合成渲染器 ──
  const scanFiles = [];
  walkJsFiles(path.join(ROOT, 'src'), scanFiles);
  walkJsFiles(path.join(ROOT, 'preview'), scanFiles);
  for (const fp of scanFiles) {
    const txt = fs.readFileSync(fp, 'utf8');
    assert.strictEqual(/\bgetImageData\s*\(/.test(txt), false, `Forbidden getImageData() in ${fp}`);
    assert.strictEqual(/\bfetch\s*\(/.test(txt), false, `Forbidden fetch() in ${fp}`);
  }

  PV.clearCache();
  const xunyou = RC.getById('xunyou');
  const qiaozhou = RC.getById('qiaozhou');
  const r1 = PV.getVariantRecipe(xunyou);
  const r2 = PV.getVariantRecipe(xunyou);
  const r3 = PV.getVariantRecipe(qiaozhou);
  assert.deepStrictEqual(r1, r2, 'Recipe must be deterministic for same ID');
  assert.notStrictEqual(r1.palette.band, r3.palette.band, 'Different factions must use distinct band palettes');

  const drawCtx = makeTracingCtx();
  assert.strictEqual(PV.drawVariantPortrait(drawCtx, xunyou, 10, 10, 80, 80), true);
  assert.strictEqual(PV.drawVariantPortrait(drawCtx, xunyou, 10, 10, 80, 80), true);
  const cStats = PV.getCacheStats();
  assert.strictEqual(cStats.entries, 1, 'Same ID/size must reuse single cached offscreen canvas');
  assert.strictEqual(cStats.hits, 1, 'Second draw of same ID must hit cache');
  assert.strictEqual(drawCtx._drawImages.length, 2);

  // Mock base Image synthesis path: must use drawImage() + globalCompositeOperation (zero getImageData)
  const mockImg = { complete: true, naturalWidth: 64, naturalHeight: 64, width: 64, height: 64 };
  const mockCanvas = PV.getVariantCanvas(Object.assign({}, RC.getById('manchong'), { _baseImage: mockImg }), 64);
  assert.ok(mockCanvas, 'Mock base image variant canvas must succeed');
  assert.ok(mockCanvas._ctx._drawImages.length >= 1, 'Base image path must use drawImage()');
  assert.ok(mockCanvas._ctx._opsUsed.includes('source-atop'), 'Base image path must use globalCompositeOperation source-atop');

  // file:// URL check
  assert.strictEqual(A.withVersion('assets/portraits/archetypes/arch_strategist.jpg'), 'assets/portraits/archetypes/arch_strategist.jpg');

  // ── 14.4 · ChronicleUI 分级/势力筛选、TownWalkScene NPC 原型立绘、7 文件文案审计 ──
  const ui = TSG.ChronicleUI;
  ui.reset();
  ui.tab = 'roster';
  const mockState = { chapterIdx: 0, gold: 300, party: [TSG.createGeneral('liubei', 1)], rosterSeen: { liubei: true } };

  // 1226-Debug Item 13 · 将录默认过滤未出场人物；传入 includeUnseen 或显式解锁后可查看完整 L2/L3/L4 目录
  assert.strictEqual(ui.getFilteredRosterEntries().length, all.length);
  assert.strictEqual(ui.getFilteredRosterEntries(mockState).length, 1, 'Only liubei is unlocked initially');
  ui.setRosterFilter('L2', 'ALL');
  assert.strictEqual(ui.getFilteredRosterEntries().length, stats.byTier.L2);
  ui.setRosterFilter('L3', 'wei');
  const weiL3 = ui.getFilteredRosterEntries();
  assert.ok(weiL3.length >= 10 && weiL3.every((e) => e.roleTier === 'L3' && e.faction === 'wei'));
  ui.setRosterFilter('L4', 'qun');
  const qunL4 = ui.getFilteredRosterEntries();
  assert.ok(qunL4.length >= 25 && qunL4.every((e) => e.roleTier === 'L4'));

  // 解锁一名 L3 魏将后再校验 L3 卡片与状态徽章渲染
  TSG.Roster.markStatus(mockState, weiL3[0].id, 'appeared');
  // Hitbox registration + rendering of L3/L4 card
  const registered = [];
  TSG.UIHitbox = {
    register(id) { registered.push(id); },
    setWheel() {},
  };
  ui.setRosterFilter('L3', 'ALL');
  const uiCtx = makeTracingCtx();
  ui.render(uiCtx, 960, 640, TSG.Renderer, mockState);
  for (const tid of ['ALL', 'L1', 'L2', 'L3', 'L4']) {
    assert.ok(!registered.includes('chronicle_tier_' + tid), `TASK-26.2 removed UI tier pill chronicle_tier_${tid}`);
  }
  for (const fid of ['ALL', 'shu', 'wei', 'wu', 'jin', 'qun', 'yuan', 'dong', 'yellow']) {
    assert.ok(registered.includes('chronicle_fac_' + fid), `Missing hitbox chronicle_fac_${fid}`);
  }
  assert.ok(uiCtx._texts.some((t) => t.text.includes('正史简传')), 'Unlocked L3 card must render historical brief label');
  assert.ok(uiCtx._texts.some((t) => t.text.includes('已登场')), 'Unlocked L3 card must render appeared badge');
  assert.ok(uiCtx._drawImages.length >= 1, 'L3 card must draw variant portrait via drawImage');

  // TownWalkScene NPC archetype portrait fallback
  const npcPortrait = TSG.TownWalkScene.resolveNpcPortrait('村中老者', TSG.TOWNS.taoyuan, mockState);
  assert.ok(npcPortrait && npcPortrait._useVariant && npcPortrait.archetype === 'arch_commoner');
  const guardPortrait = TSG.TownWalkScene.resolveNpcPortrait('守关校尉', TSG.TOWNS.hulao, mockState);
  assert.ok(guardPortrait && guardPortrait.archetype === 'arch_general_light');
  assert.strictEqual(TSG.TownWalkScene.resolveNpcPortrait('调查', TSG.TOWNS.taoyuan, mockState), null);

  // 7-file text audit check (P0 = 0)
  const { scanAll } = require('../tools/scan_text_audit.js');
  const ta = scanAll();
  assert.strictEqual(ta.filesScanned.length, 17);
  assert.strictEqual(ta.summary.byFile['src/data/roster_catalog_200.js'].p0, 0, 'roster_catalog_200.js must have 0 P0 findings');
  assert.strictEqual(ta.summary.p0Count, 0, 'All 7 files must have 0 P0 findings');

  console.log('verify_014_roster220_and_variants PASS', JSON.stringify({
    total: stats.total,
    byTier: stats.byTier,
    byHistSource: stats.byHistSource,
    catalog_portraits: A.getCatalogSummary().portraits.total,
    catalog_archetypes: A.getCatalogSummary().archetypes.total,
    csv_rows: csvLines.length - 1,
    variant_cache: PV.getCacheStats(),
    text_audit_7_files: `P0=${ta.summary.p0Count}, P1=${ta.summary.p1Count}`,
  }));
}

main();
