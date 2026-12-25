'use strict';

/**
 * Task 16 综合验收测试：
 *  16.1 109 项预览资产全量像素质检报表 preview_asset_qa.json 与 contact_sheet.html
 *  16.2 244 人正史名册全量入戏（184 位 L2-L4 城池群像挂载、安全坐标、对话与微调头像）
 *  16.3 阵前旧识 / 宿敌 on_battle_open 羁绊对白池（9 组覆盖全部 7 对、双向门控、仅触发一次）
 *  16.4 18 条 P1 收口至 2 条正史原话 + 4 幕底层/平民视角补强 + A4_E05A/B 互斥完好
 *  16.5 36 将 *_2f.png 与 5 大标志性战役/结局背景全场景接线（模拟就绪 & 缺图零 404 回退）
 *  红线：src/ 与 preview/ 零 fetch / 零 getImageData；正式 assets/ 零覆盖
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const ops = [];
  const ctx = {
    _ops: ops,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '14px sans-serif',
    textAlign: 'left',
    textBaseline: 'top',
    imageSmoothingEnabled: false,
    save() { ops.push({ type: 'save' }); },
    restore() { ops.push({ type: 'restore' }); },
    translate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    rect() {},
    roundRect() {},
    clip() {},
    fill() {},
    stroke() {},
    fillRect(x, y, w, h) { ops.push({ type: 'fillRect', x, y, w, h }); },
    strokeRect() {},
    clearRect() {},
    fillText(t, x, y) { ops.push({ type: 'fillText', t: String(t || ''), x, y }); },
    strokeText() {},
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() { ops.push({ type: 'drawImage', args: Array.from(arguments) }); },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
  return ctx;
}

function createSandbox(opts) {
  opts = opts || {};
  const storage = {};
  const requestedSrcs = [];
  const fakeImages = opts.fakeImages || {};
  const ctx = makeMockCtx();
  const canvas = {
    width: 960,
    height: 640,
    style: {},
    focus() {},
    getContext() { return ctx; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 640 }; },
    addEventListener() {},
  };
  const doc = {
    body: { classList: { add() {}, remove() {} }, appendChild() {} },
    documentElement: { style: { setProperty() {} } },
    getElementById(id) {
      if (id === 'gameCanvas') return canvas;
      return { addEventListener() {}, setAttribute() {}, style: {}, hidden: true, classList: { add() {}, remove() {} }, textContent: '' };
    },
    createElement(tag) {
      if (tag === 'canvas') {
        const oc = {
          width: 64,
          height: 64,
          getContext() { return makeMockCtx(); },
        };
        return oc;
      }
      return { style: {}, addEventListener() {}, appendChild() {} };
    },
    querySelectorAll() { return []; },
    addEventListener() {},
  };

  function MockImage() {
    this.complete = false;
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this.onload = null;
    this.onerror = null;
    this._src = '';
  }
  Object.defineProperty(MockImage.prototype, 'src', {
    get() { return this._src; },
    set(val) {
      this._src = String(val || '');
      requestedSrcs.push(this._src);
      const spec = fakeImages[this._src] || fakeImages[path.basename(this._src)] || null;
      if (spec) {
        this.naturalWidth = spec.w || 169;
        this.naturalHeight = spec.h || 169;
        this.width = this.naturalWidth;
        this.height = this.naturalHeight;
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
    document: doc,
    location: { protocol: 'file:', href: 'file:///game/index.html', search: '' },
    localStorage: {
      getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
      setItem(k, v) { storage[k] = String(v); },
      removeItem(k) { delete storage[k]; },
    },
    navigator: { userAgent: 'node-test', maxTouchPoints: 0 },
    Image: MockImage,
    console,
    Math,
    Date,
    Object,
    Array,
    Number,
    String,
    Boolean,
    JSON,
    RegExp,
    Error,
    setTimeout() { return 0; },
    clearTimeout() {},
    setInterval() { return 0; },
    clearInterval() {},
    requestAnimationFrame() { return 0; },
    cancelAnimationFrame() {},
    addEventListener() {},
    removeEventListener() {},
    _ctx: ctx,
    _requestedSrcs: requestedSrcs,
  };
  sandbox.window = sandbox;
  sandbox.TSG = {};
  sandbox.window.TSG = sandbox.TSG;
  vm.createContext(sandbox);
  return sandbox;
}

function loadFullGame(env) {
  const files = [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/roster_catalog_200.js',
    'src/data/town_roster_npcs.js',
    'src/data/battle_rival_dialogues.js',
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
    'src/data/portraits.js',
    'src/engine/storage_adapter.js',
    'src/engine/steam_bridge.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/portrait_variants.js',
    'src/engine/sprites.js',
    'src/engine/char_art_loader.js',
    'src/engine/actor_anim.js',
    'src/engine/battle_vfx.js',
    'src/engine/renderer.js',
    'src/engine/touch.js',
    'src/engine/gamepad.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/engine/branch.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/reed_lake.js',
    'src/scenes/workshop.js',
    'src/scenes/dungeon.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/main.js',
  ];
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), env, { filename: f });
  }
}

function walkFiles(dir, out) {
  out = out || [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function main() {
  // ── 16.1 · 109 项预览资产质检报表与 Contact Sheet ──
  const qaPath = path.join(ROOT, 'tests', 'reports', 'preview_asset_qa.json');
  const csHtmlPath = path.join(ROOT, 'preview', 'contact_sheet.html');
  const csDataPath = path.join(ROOT, 'preview', 'contact_sheet_data.js');
  assert.ok(fs.existsSync(qaPath), 'preview_asset_qa.json must exist');
  assert.ok(fs.existsSync(csHtmlPath), 'preview/contact_sheet.html must exist');
  assert.ok(fs.existsSync(csDataPath), 'preview/contact_sheet_data.js must exist');
  const qa = JSON.parse(fs.readFileSync(qaPath, 'utf8'));
  assert.strictEqual(qa.totalChecked, 109, 'QA must inspect all 109 preview assets');
  assert.strictEqual(qa.errorCount, 0, 'QA must report 0 errors');
  assert.strictEqual(JSON.stringify(qa.counts), JSON.stringify({ portraits: 66, archetypes: 8, battle2f: 30, bg: 5 }));
  const csHtml = fs.readFileSync(csHtmlPath, 'utf8');
  assert.ok(csHtml.includes('contact_sheet_data.js'), 'contact_sheet.html must load contact_sheet_data.js');

  // ── 加载完整游戏环境（缺图态） ──
  const env = createSandbox();
  loadFullGame(env);
  const TSG = env.TSG;
  TSG.Game.startNewGame();
  const state = TSG.Game.state;

  // ── 16.2 · 244 人名册 L2–L4 全量 184 人入戏挂载 ──
  const extEntries = TSG.RosterCatalog.getAll().filter((e) => e.roleTier !== 'L1');
  assert.strictEqual(extEntries.length, 184, 'Expected 184 L2-L4 catalog entries');
  const tr = TSG.TownRosterNPCs;
  assert.ok(tr, 'TSG.TownRosterNPCs must exist');
  const trStats = tr.getCoverageStats();
  assert.strictEqual(trStats.totalMounted, 184, 'All 184 L2-L4 entries must be mounted');
  assert.strictEqual(JSON.stringify(trStats.byTier), JSON.stringify({ L2: 76, L3: 64, L4: 44 }));
  for (const e of extEntries) {
    const spec = tr.getById(e.id);
    assert.ok(spec, `Missing town NPC mount for ${e.id}`);
    assert.ok(TSG.TOWNS[spec.townId], `Invalid townId "${spec.townId}" for ${e.id}`);
    assert.ok(spec.line.length >= 6 && spec.line.length <= 30, `Line length out of range for ${e.id}: ${spec.line.length}`);
  }
  // 进入每座有挂载人物的城池，校验安全可行走坐标、无重叠、对话与微调头像渲染
  let spawnedTownNpcTotal = 0;
  let sampleDialogTested = false;
  for (const tid of Object.keys(TSG.TOWNS)) {
    const town = TSG.TOWNS[tid];
    TSG.TownWalkScene.enter(state, town, false);
    const localNpcs = TSG.TownWalkScene.npcs.filter((n) => n.kind === 'roster_local');
    const seenPos = new Set();
    for (const n of TSG.TownWalkScene.npcs) {
      const k = n.x + ',' + n.y;
      assert.ok(!seenPos.has(k), `Overlapping NPC coordinate in ${tid} at ${k}`);
      seenPos.add(k);
    }
    spawnedTownNpcTotal += localNpcs.length;
    if (localNpcs.length > 0) {
      const first = localNpcs[0];
      assert.ok(TSG.TownWalkScene.layout.rosterSlots.some((s) => s.x === first.x && s.y === first.y), `NPC must sit on safe rosterSlot in ${tid}`);
      const pObj = TSG.TownWalkScene.resolveNpcPortrait(first.rosterId, town, state);
      assert.ok(pObj && pObj._useVariant && pObj.archetype, `roster_local must resolve variant portrait for ${first.rosterId}`);
      if (!sampleDialogTested) {
        TSG.TownWalkScene.px = first.x;
        TSG.TownWalkScene.py = first.y + 1;
        TSG.TownWalkScene.dir = 'up';
        TSG.TownWalkScene.interact();
        assert.strictEqual(TSG.TownWalkScene.mode, 'dialog', 'Interacting with roster_local must open dialog');
        assert.strictEqual(TSG.TownWalkScene.dialogQueue[0].speaker, first.name);
        assert.strictEqual(TSG.TownWalkScene.dialogQueue[0].portraitId, first.rosterId);
        TSG.TownWalkScene.render(env._ctx);
        assert.ok(state.rosterSeen && state.rosterSeen[first.rosterId], 'Interacting with roster_local must markSeen');
        sampleDialogTested = true;
      }
    }
  }
  assert.ok(spawnedTownNpcTotal >= 40 && sampleDialogTested, 'Town roster NPCs must spawn and be interactable across towns');

  // ── 16.3 · 阵前旧识 / 宿敌 on_battle_open 羁绊对白池 ──
  const rivals = TSG.BATTLE_RIVAL_DIALOGUES;
  assert.ok(Array.isArray(rivals) && rivals.length === 9, 'Expected 9 rival dialogue entries covering all 7 pairings');
  const requiredPairKeys = [
    'zhangliao:guanyu', 'zhaoyun:jiangwei', 'weiyan:huangzhong',
    'pangtong:zhouyu', 'pangtong:lusu', 'simayi:zhugeliang',
    'simayi:jiangwei', 'dengai:jiangwei', 'lukang:yanghu',
  ];
  const pairSet = new Set(rivals.map((r) => r.pair.join(':')));
  for (const pk of requiredPairKeys) assert.ok(pairSet.has(pk), `Missing rival pair ${pk}`);
  for (const r of rivals) {
    assert.ok(r.beats.length >= 1 && r.beats.length <= 2, `${r.id} must have <= 2 beats`);
    for (const b of r.beats) {
      assert.strictEqual(b.stage, 'on_battle_open');
      assert.ok(b.text.length <= 40, `${r.id} beat exceeds 40 chars`);
    }
  }
  // 双向门控 & 仅触发一次 & 不阻塞战斗指令
  const rivalState = TSG.Save.normalize({
    party: [TSG.createGeneral('guanyu', 10)],
    reserves: [],
    townOwners: {},
    items: {},
  });
  TSG.Battle.start(rivalState, [TSG.createGeneral('zhangliao', 10)], { isSiege: false }, () => {});
  assert.strictEqual(TSG.Battle.phase, 'openDialogue', 'zhangliao vs guanyu must trigger openDialogue');
  assert.strictEqual(TSG.Battle.openDialogueMeta.rivalId, 'rival_zhangliao_guanyu');
  assert.strictEqual(TSG.Battle.openDialogueQueue.length, 2);
  TSG.Battle.advanceOpenDialogue();
  assert.strictEqual(TSG.Battle.phase, 'openDialogue');
  TSG.Battle.advanceOpenDialogue();
  assert.notStrictEqual(TSG.Battle.phase, 'openDialogue', 'Battle must exit openDialogue after 2 confirms');
  assert.strictEqual(rivalState.triggeredRivalDialogues.rival_zhangliao_guanyu, true);
  // 再次开战同一宿敌不再重复触发
  TSG.Battle.start(rivalState, [TSG.createGeneral('zhangliao', 10)], { isSiege: false }, () => {});
  assert.notStrictEqual(TSG.Battle.phase, 'openDialogue', 'Rival dialogue must only trigger once per save');
  // 反向站位亦触发（司马懿在己方 vs 诸葛亮在敌方）
  const revState = TSG.Save.normalize({
    party: [TSG.createGeneral('simayi', 20)],
    reserves: [],
    townOwners: {},
    items: {},
  });
  TSG.Battle.start(revState, [TSG.createGeneral('zhugeliang', 20)], { isSiege: false }, () => {});
  assert.strictEqual(TSG.Battle.openDialogueMeta.rivalId, 'rival_simayi_zhugeliang');
  // 阵亡单位不触发
  const deadState = TSG.Save.normalize({
    party: [Object.assign(TSG.createGeneral('guanyu', 10), { soldiers: 0 })],
    reserves: [],
    townOwners: {},
    items: {},
  });
  assert.strictEqual(TSG.findBattleRivalDialogue(deadState.party, [TSG.createGeneral('zhangliao', 10)], deadState), null);
  // 不覆盖主线 on_battle_open
  const storyState = TSG.Save.normalize({
    party: [TSG.createGeneral('guanyu', 10)],
    reserves: [],
    townOwners: {},
    items: {},
  });
  TSG.Battle.start(storyState, [TSG.createGeneral('zhangliao', 10), TSG.createGeneral('lvbu', 10)], { isSiege: true, townId: 'hulao' }, () => {});
  assert.strictEqual(TSG.Battle.openDialogueMeta.eventId, 'A1_E05_HULAO_VANGUARD', 'Story on_battle_open must take priority over rival dialogue');

  // ── 16.4 · 9 文件文案扫描 P0=0、P1=2（由 18 降至 2）+ 底层视角与 A4_E05A/B 核查 ──
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'scan_text_audit.js')], { cwd: ROOT, stdio: 'pipe' });
  const ta = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'reports', 'text_audit_latest.json'), 'utf8'));
  assert.strictEqual(ta.filesScanned.length, 15);
  assert.strictEqual(ta.summary.p0Count, 0);
  assert.strictEqual(ta.summary.byFile['src/data/story.js'].p1, 2, 'Expected story.js to retain only 2 verbatim quotes');
  assert.strictEqual(ta.summary.byFile['src/data/town_roster_npcs.js'].total, 0);
  assert.strictEqual(ta.summary.byFile['src/data/battle_rival_dialogues.js'].total, 0);
  assert.strictEqual(ta.summary.byFile['src/data/story_assets.js'].total, 0);
  const a1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act1_events.json'), 'utf8'));
  const a2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act2_events.json'), 'utf8'));
  const a3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act3_events.json'), 'utf8'));
  const a4 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/story/act4_events.json'), 'utf8'));
  assert.ok(a1.events.find((e) => e.id === 'A1_E01_YELLOW_TURBAN_PROLOGUE').dialogue_beats.some((b) => b.speaker === '黄巾农妇'));
  assert.ok(a2.events.find((e) => e.id === 'A2_E10_YILING_BAIDI_ENTRUST').dialogue_beats.some((b) => b.speaker === '巴蜀农户'));
  assert.ok(a3.events.find((e) => e.id === 'A3_E04_SUPPLY_LIMIT_SWITCH').dialogue_beats.some((b) => b.speaker === '运粮民夫'));
  const e5a = a4.events.find((e) => e.id === 'A4_E05A_ENDING_HISTORICAL');
  const e5b = a4.events.find((e) => e.id === 'A4_E05B_ENDING_IF_CHANGAN');
  assert.ok(e5a.source_note && e5a.source_note.includes('三国志'), 'A4_E05A must cite historical source');
  assert.ok(e5a.dialogue_beats.some((b) => b.speaker === '成都老农'));
  assert.ok(e5b.dialogue_beats.some((b) => b.text.includes('屯田') && b.text.includes('郑白')));
  assert.strictEqual(JSON.stringify(e5b.requires_flags), JSON.stringify(['if_gate_check', 'if_route_unlocked']), 'IF ending guard must remain unchanged');

  // ── 16.5 · 36 将 *_2f.png 与 5 大标志性战役/结局背景全场景接线 ──
  const lmIds = ['hulao', 'chibi', 'wuzhang', 'jianye'];
  const expectedBgKeys = ['battle_hulao', 'battle_chibi', 'battle_wuzhang', 'battle_jianye'];
  // 未登记/缺图态：零 404 请求，静默回退
  env._requestedSrcs.length = 0;
  for (let i = 0; i < lmIds.length; i++) {
    const r = TSG.Assets.resolveBattleSceneRoute({ townId: lmIds[i], isSiege: true });
    assert.strictEqual(r.bgKey, expectedBgKeys[i]);
    assert.strictEqual(r.isLandmark, true);
    assert.strictEqual(r.bgReady, false);
    assert.strictEqual(TSG.Assets.getBackground(r.bgKey), null);
  }
  const endR = TSG.Assets.resolveBattleSceneRoute({ isEnding: true });
  assert.strictEqual(endR.bgKey, 'ending_shuhan');
  assert.strictEqual(endR.bgReady, false);
  assert.strictEqual(env._requestedSrcs.length, 0, 'Unregistered landmark BGs must trigger 0 network requests');

  // 模拟全部 36 张 *_2f.png + 5 张标志性背景就绪
  const fakeImages = {};
  for (const bk of [...expectedBgKeys, 'ending_shuhan']) {
    fakeImages[`assets/bg/${bk}.jpg`] = { w: 1440, h: 960 };
  }
  for (const id of TSG.Assets.BATTLE_2F_PLANNED_IDS) {
    fakeImages[`assets/battle/${id}_2f.png`] = { w: 96, h: 48 };
  }
  const simEnv = createSandbox({ fakeImages });
  loadFullGame(simEnv);
  const simTSG = simEnv.TSG;
  for (const bk of [...expectedBgKeys, 'ending_shuhan']) {
    simTSG.Assets.registerReadyAsset('bg', bk, `assets/bg/${bk}.jpg`);
  }
  for (const id of simTSG.Assets.BATTLE_2F_PLANNED_IDS) {
    simTSG.Assets.registerReadyAsset('battle', id + '_2f', `assets/battle/${id}_2f.png`);
  }
  // 校验全部 36 将 2f 精灵绘制路由命中 battle2fDraws
  simTSG.Assets.resetDrawStats();
  for (const id of simTSG.Assets.BATTLE_2F_PLANNED_IDS) {
    simTSG.Sprites.drawBattle(simEnv._ctx, { id }, 0, 100, 100, 2, false, false, 'idle');
  }
  assert.strictEqual(simTSG.Assets.getDrawStats().battle2fDraws, 36, 'All 36 battle *_2f.png sprites must route cleanly');
  assert.strictEqual(simTSG.Assets.getDrawStats().battleFallbacks, 0);

  // 校验 4 大标志性战役渲染使用专属背景与专属氛围粒子
  simTSG.Game.startNewGame();
  for (let i = 0; i < lmIds.length; i++) {
    const tid = lmIds[i];
    const bKey = expectedBgKeys[i];
    simTSG.Battle.start(simTSG.Game.state, [simTSG.createGeneral('lvbu', 10)], { isSiege: true, townId: tid, skipRivalDialogue: true }, () => {});
    assert.strictEqual(simTSG.Battle.landmarkBgKey, bKey);
    simEnv._ctx._ops.length = 0;
    simTSG.Battle.render(simEnv._ctx);
    assert.ok(simEnv._ctx._ops.some((o) => o.type === 'drawImage' && o.args[0]._src === `assets/bg/${bKey}.jpg`), `Expected ${bKey} backdrop to render`);
  }
  // 校验 Happy Ending 渲染使用 ending_shuhan
  simEnv._ctx._ops.length = 0;
  simTSG.Game.renderHappyEnding(simEnv._ctx, 960, 640, simTSG.Renderer);
  assert.ok(simEnv._ctx._ops.some((o) => o.type === 'drawImage' && o.args[0]._src === 'assets/bg/ending_shuhan.jpg'), 'Expected ending_shuhan backdrop to render');

  // ── 红线核查：src/ 与 preview/ 零 fetch( / 零 getImageData( ──
  const scanFiles = [...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'preview'))]
    .filter((f) => /\.(js|html|css)$/i.test(f));
  for (const fp of scanFiles) {
    const txt = fs.readFileSync(fp, 'utf8');
    assert.strictEqual(/\bfetch\s*\(/.test(txt), false, `Forbidden fetch() in ${fp}`);
    assert.strictEqual(/\bgetImageData\s*\(/.test(txt), false, `Forbidden getImageData() in ${fp}`);
  }

  console.log('verify_016_content_enrichment PASS', JSON.stringify({
    qa_109: `${qa.passCount}/${qa.totalChecked} PASS, review=${qa.reviewCount}, error=${qa.errorCount}`,
    town_roster_npcs: `${trStats.totalMounted} mounted across ${trStats.townsCovered} towns (spawned=${spawnedTownNpcTotal})`,
    rival_dialogues: `${rivals.length} pairs (bidirectional + once-only + non-blocking)`,
    text_audit_9_files: `P0=${ta.summary.p0Count}, P1=${ta.summary.p1Count} (down from 18)`,
    scene_wiring: `36/36 battle2f + 5/5 landmark/ending BGs verified`,
    zero_fetch_zero_getImageData: `pass (${scanFiles.length} files)`,
  }));
}

main();
