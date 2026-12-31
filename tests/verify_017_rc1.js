'use strict';

/**
 * Task 17 (v1.0.16-rc1) 综合验收测试：
 *  17.1 支线合并（reed_lake.js / workshop.js / huangyueying & tianchou 头像 / Save.normalize 迁移 / 军师特性）
 *  17.2 广宗雷劫防御修复（全防 vs 无防 / 单人防御 / 混乱跳过 / 护盾 1T/2T 顺序 / 连续双雷 / 张角退场无雷伤）
 *  17.3 周瑜单体&群体反灼火帅豁免、虎牢关吕布半血锁定预告、五丈原司马懿重整提示、阵型预览区分物防与计耗、15 文件 P0=0
 *  17.4 剑阁方向提示、石印原地重试、装备双维预览、山果选将预览、201 城池群像全覆盖（201/201）、羁绊储备审计
 *  红线：src/ 与 preview/ 零 fetch / 零 getImageData
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const texts = [];
  return {
    _texts: texts,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '14px sans-serif',
    textAlign: 'left',
    textBaseline: 'top',
    imageSmoothingEnabled: false,
    save() {}, restore() {}, translate() {}, scale() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, rect() {}, roundRect() {}, clip() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    fillText(t) { texts.push(String(t || '')); },
    strokeText() {},
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
}

function createSandbox() {
  const storage = {};
  const ctx = makeMockCtx();
  const canvas = {
    width: 960, height: 640, style: {}, focus() {},
    getContext() { return ctx; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 640 }; },
    addEventListener() {},
  };
  const sandbox = {
    window: null,
    document: {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      documentElement: { style: { setProperty() {} } },
      getElementById(id) {
        if (id === 'gameCanvas') return canvas;
        return { addEventListener() {}, setAttribute() {}, style: {}, hidden: true, classList: { add() {}, remove() {} }, textContent: '' };
      },
      createElement(tag) {
        if (tag === 'canvas') return { width: 64, height: 64, getContext() { return makeMockCtx(); } };
        return { style: {}, addEventListener() {}, appendChild() {} };
      },
      querySelectorAll() { return []; },
      addEventListener() {},
    },
    location: { protocol: 'file:', href: 'file:///game/index.html', search: '' },
    localStorage: {
      getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
      setItem(k, v) { storage[k] = String(v); },
      removeItem(k) { delete storage[k]; },
    },
    navigator: { userAgent: 'node-test', maxTouchPoints: 0 },
    Image: function () { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error,
    setTimeout() { return 0; }, clearTimeout() {},
    setInterval() { return 0; }, clearInterval() {},
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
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

function finishCurrentEndOfTurn(B) {
  B.roundQueue = [];
  B.stepTurn();
}

function makeGuangzongState(TSG, stratId) {
  const st = TSG.Save.normalize({
    party: [TSG.createGeneral('liubei', 5), TSG.createGeneral('guanyu', 5), TSG.createGeneral('zhangfei', 5)],
    reserves: [], townOwners: {}, items: {}, formation: 'san', sp: 50,
    strategistId: stratId || 'liubei',
    unlockedNodes: {},
  });
  st.party.forEach((g) => { g.soldiers = g.maxSoldiers; g.defending = false; g.confused = 0; });
  return st;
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
  const B = TSG.Battle;

  // ── 17.1 · 支线合并、头像、Save.normalize 与特性 ──
  assert.ok(TSG.ReedLake && TSG.Workshop, 'ReedLake and Workshop must load');
  assert.ok(TSG.PORTRAITS.huangyueying && TSG.PORTRAITS.tianchou, '24x24 pixel portraits must exist');
  assert.ok(TSG.GENERALS.huangyueying && TSG.GENERALS.tianchou, 'Branch generals must register');
  assert.strictEqual(TSG.Roster.getAllEntries().length, 60, 'Roster must remain exactly 60 unique entries');
  const migrated = TSG.Save.normalize({ party: [TSG.createGeneral('liubei', 1)], townOwners: {} });
  assert.ok(migrated.reedLake && migrated.workshops && migrated.townVisitCounts && migrated.triggeredRivalDialogues);
  // 田畴水计 -2 SP
  const tcState = TSG.Save.normalize({
    party: [TSG.createGeneral('tianchou', 5), TSG.createGeneral('liubei', 5)], reserves: [], townOwners: {}, items: {},
    strategistId: 'tianchou', formation: 'san', sp: 50, reedLake: { book: true },
  });
  B.start(tcState, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  const shuiCost = B.getSkillCost(TSG.SKILLS.huichao);
  tcState.strategistId = 'liubei';
  const baseShuiCost = B.getSkillCost(TSG.SKILLS.huichao);
  assert.strictEqual(baseShuiCost - shuiCost, 2, 'Tianchou water skill must save 2 SP');
  // 技能门控：未得雁行图/工坊前不出现在可用技能
  const lockedState = makeGuangzongState(TSG);
  B.start(lockedState, [TSG.createGeneral('shanzei', 5)], { isSiege: false, skipRivalDialogue: true }, () => {});
  assert.ok(!B.getAvailableSkills().some((s) => s.id === 'huichao'), 'huichao must be gated by reedLake.book');
  assert.ok(!B.getAvailableSkills().some((s) => s.id === 'jinu'), 'jinu must be gated by workshops.longzhong_v');
  assert.ok(!B.getAvailableFormations().some((f) => f.id === 'yanxing'), 'yanxing must be gated by reedLake.book');

  // ── 17.2 · 广宗雷劫防御修复与 5 项回归 ──
  // (1) 全不防 vs 全防
  const sNone = makeGuangzongState(TSG);
  B.start(sNone, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2;
  assert.strictEqual(B.thunderDue(), true, 'thunderDue must be true on turn 2');
  const beforeNone = sNone.party.reduce((sum, g) => sum + g.soldiers, 0);
  finishCurrentEndOfTurn(B);
  const lossNone = beforeNone - sNone.party.reduce((sum, g) => sum + g.soldiers, 0);

  const sAll = makeGuangzongState(TSG);
  B.start(sAll, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2;
  sAll.party.forEach((g) => { g.defending = true; });
  const beforeAll = sAll.party.reduce((sum, g) => sum + g.soldiers, 0);
  finishCurrentEndOfTurn(B);
  const lossAll = beforeAll - sAll.party.reduce((sum, g) => sum + g.soldiers, 0);
  assert.ok(lossNone > 300 && lossAll < lossNone * 0.60, `Expected full guard to cut thunder loss (none=${lossNone}, all=${lossAll})`);

  // (2) 单人防御（仅关羽防御）
  const sOne = makeGuangzongState(TSG);
  B.start(sOne, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2;
  sOne.party[1].defending = true;
  const bOne = sOne.party.map((g) => g.soldiers);
  finishCurrentEndOfTurn(B);
  const lOne = sOne.party.map((g, i) => bOne[i] - g.soldiers);
  assert.ok(lOne[1] < lOne[0] * 0.65 && lOne[1] < lOne[2] * 0.65, `Only Guan Yu should get thunder reduction: ${lOne}`);

  // (3) 混乱未出手不享有防御减伤
  const sConf = makeGuangzongState(TSG);
  B.start(sConf, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2;
  sConf.party[0].confused = 1;
  // 模拟混乱跳过防御（defending 保持 false）
  const bConf = sConf.party[0].soldiers;
  finishCurrentEndOfTurn(B);
  assert.strictEqual(bConf - sConf.party[0].soldiers, bOne[0] - sOne.party[0].soldiers, 'Confused unit without defending must take full thunder');

  // (4) 护盾顺序：剩 1 回合先到期（不减伤），剩 2 回合递减至 1（仍减伤）
  const sSh1 = makeGuangzongState(TSG);
  B.start(sSh1, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2; B.shieldTurns = 1;
  const bSh1 = sSh1.party.reduce((sum, g) => sum + g.soldiers, 0);
  finishCurrentEndOfTurn(B);
  const lossSh1 = bSh1 - sSh1.party.reduce((sum, g) => sum + g.soldiers, 0);
  assert.strictEqual(lossSh1, lossNone, '1-turn shield must expire before thunder');

  const sSh2 = makeGuangzongState(TSG);
  B.start(sSh2, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2; B.shieldTurns = 2;
  const bSh2 = sSh2.party.reduce((sum, g) => sum + g.soldiers, 0);
  finishCurrentEndOfTurn(B);
  const lossSh2 = bSh2 - sSh2.party.reduce((sum, g) => sum + g.soldiers, 0);
  assert.ok(lossSh2 < lossNone * 0.60, `2-turn shield must still reduce thunder (sh2=${lossSh2}, none=${lossNone})`);

  // (5) 连续两次落雷（第 3 与第 6 回合）+ 张角退场无雷伤
  const sTwo = makeGuangzongState(TSG);
  B.start(sTwo, [TSG.createGeneral('zhangjiao', 5)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.turnNum = 2;
  finishCurrentEndOfTurn(B);
  assert.strictEqual(B.turnNum, 3);
  B.turnNum = 5;
  assert.strictEqual(B.thunderDue(), true, 'thunderDue must be true on turn 5');
  sTwo.party[1].defending = true;
  const bT6 = sTwo.party.map((g) => g.soldiers);
  finishCurrentEndOfTurn(B);
  const lT6 = sTwo.party.map((g, i) => bT6[i] - g.soldiers);
  assert.ok(lT6[0] > 0 && lT6[1] < lT6[0] * 0.65, `Second thunder must hit and respect defense: ${lT6}`);
  // 张角退场无雷伤
  const sDead = makeGuangzongState(TSG);
  const deadZJ = TSG.createGeneral('zhangjiao', 5);
  B.start(sDead, [deadZJ, TSG.createGeneral('huangjin', 4)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  deadZJ.soldiers = 0;
  B.turnNum = 2;
  assert.strictEqual(B.thunderDue(), false);
  const bDead = sDead.party.reduce((sum, g) => sum + g.soldiers, 0);
  finishCurrentEndOfTurn(B);
  assert.strictEqual(bDead - sDead.party.reduce((sum, g) => sum + g.soldiers, 0), 0, 'Dead Zhang Jiao must deal 0 thunder');

  // ── 17.3 · 反灼火帅豁免一致、虎牢锁定、五丈原重整、阵型预览、15 文件 P0=0 & 黄巾道众显示 ──
  // 虎牢关吕布半血锁定预告
  const hulaoSt = makeGuangzongState(TSG);
  const lvbu = TSG.createGeneral('lvbu', 8);
  const four=Array.from({length:4},()=>TSG.createGeneral('xiliang',8));
  B.start(hulaoSt,four,{isSiege:true,townId:'hulao'},()=>{});
  assert.strictEqual(B.enemyFormation,'balanced');
  B.start(hulaoSt, [lvbu,...four], { isSiege: true, townId: 'hulao', skipRivalDialogue: true }, () => {});
  B.phase = 'turnStep'; B.msgQueue = [];
  lvbu.soldiers = Math.floor(lvbu.maxSoldiers * 0.45);
  B.stepTurn();
  assert.strictEqual(B.enemyFormation, 'fengshi');
  assert.strictEqual(B.bossTelegraphTargetId, hulaoSt.party[0].id, 'Lv Bu half-HP shift must telegraph target');

  // 五丈原司马懿半血严整阵提示「重整」而非「改列」（Item 25：八卦阵诸葛亮专属）
  const wzSt = makeGuangzongState(TSG);
  const smy = TSG.createGeneral('simayi', 25);
  B.start(wzSt, [smy,...Array.from({length:4},()=>TSG.createGeneral('xiliang',25))], { isSiege: true, townId: 'wuzhang', skipRivalDialogue: true }, () => {});
  assert.strictEqual(B.enemyFormation, 'yanzheng');
  smy.soldiers = Math.floor(smy.maxSoldiers * 0.45);
  B.msgQueue = [];
  B.stepTurn();
  assert.ok(B.msgQueue.some((m) => m.text.includes('敌军重整')), 'Sima Yi half-HP in yanzheng must say 敌军重整');

  // 周瑜群体反灼火帅豁免（与单体一致）
  const battleSrc = fs.readFileSync(path.join(ROOT, 'src/engine/battle.js'), 'utf8');
  assert.ok(battleSrc.includes("stTraitFm2 && stTraitFm2.id === 'firemaster'"), 'AoE fire backlash must honor firemaster immunity');

  // 阵型预览明确区分物防与计耗
  const fmTxt = TSG.formatFormationPreview(TSG.FORMATIONS.bagua);
  assert.ok(fmTxt.includes('不减雷劫') && fmTxt.includes('计策消耗'), `Formation preview missing labels: ${fmTxt}`);

  // 广宗渲染实见「黄巾道众」且不含「黄巾贼」
  const gzSt = makeGuangzongState(TSG);
  B.start(gzSt, [TSG.createGeneral('zhangjiao', 5), TSG.createGeneral('huangjin', 4)], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  B.phase = 'command';
  env._ctx._texts.length = 0;
  B.render(env._ctx);
  assert.ok(env._ctx._texts.some((t) => t.includes('黄巾道众')), 'Guangzong battle render must show 黄巾道众');
  assert.ok(!env._ctx._texts.some((t) => t.includes('黄巾贼')), 'Guangzong battle render must NOT show 黄巾贼');
  assert.ok(TSG.GENERALS.huangjin && TSG.GENERALS.shanzei, 'Original IDs huangjin & shanzei must be preserved');

  // 15 文件文案扫描 P0 = 0
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'scan_text_audit.js')], { cwd: ROOT, stdio: 'pipe' });
  const ta = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'reports', 'text_audit_latest.json'), 'utf8'));
  assert.strictEqual(ta.filesScanned.length, 17);
  assert.strictEqual(ta.summary.p0Count, 0, `Expected 0 P0 findings across all 15 files, got ${ta.summary.p0Count}`);

  // ── 17.4 · 剑阁方向提示、石印原地重试、装备双维预览、山果选将、201 群像全覆盖、羁绊审计 ──
  assert.ok(TSG.DUNGEONS.jiange_pass.introDialog.some((d) => d.text.includes('东面') && d.text.includes('北面')), 'Jiange Pass intro must give directional hint');

  // 石印原地重试不退出石祠
  const lakeTown = { town: TSG.TOWNS.taoyuan, state: TSG.Save.normalize({ party: [TSG.createGeneral('liubei', 5), TSG.createGeneral('guanyu', 5)], reserves: [], townOwners: {}, recruitedBrothers: { oathDone: true } }), lake: { cave: true, x: 12, y: 5, dir: 'up', seals: 0, steps: 0, boat: false, delay: 0 }, playDialog() {} };
  // 模拟踏错第 2 枚石印
  lakeTown.lake.x = 12; lakeTown.lake.y = 5;
  TSG.ReedLake.input(lakeTown, 'up'); // y=4, '2' (wrong! expects '1')
  assert.strictEqual(lakeTown.lake.cave, true, 'Wrong stone seal must stay inside shrine');
  assert.strictEqual(lakeTown.lake.seals, 0, 'Wrong stone seal must reset seals to 0');
  assert.ok(lakeTown.lake.message && lakeTown.lake.message.text.includes('原地从头再试'));

  // 山果选将预览
  lakeTown.lake = { cave: false, x: 6, y: 3, dir: 'up', seals: 0, steps: 0, boat: false, delay: 0, message: null };
  const oldGySpd = lakeTown.state.party[1].spd;
  TSG.ReedLake.input(lakeTown, 'up'); // y=2, 'F'
  assert.ok(lakeTown.lake.fruitPick, 'Stepping on F must open fruitPick menu');
  TSG.ReedLake.input(lakeTown, 'down');
  assert.strictEqual(lakeTown.lake.fruitPick.idx, 1);
  TSG.ReedLake.input(lakeTown, 'confirm');
  assert.strictEqual(lakeTown.state.party[1].spd, oldGySpd + 2, 'Selected general must gain +2 spd');
  assert.strictEqual(lakeTown.state.reedLake.fruit, true);

  // 装备双维预览（诸葛亮换羽扇纶巾 vs 方天画戟）
  const zgl = TSG.createGeneral('zhugeliang', 18);
  zgl.equip.weapon = 'fangtianji';
  const pvFan = TSG.previewEquipStats(zgl, 'weapon', 'yuyushan', 0, tcState);
  assert.ok(pvFan && pvFan.stratDelta > 0 && pvFan.physDelta < 0, `Expected fan vs halberd dual delta, got ${JSON.stringify(pvFan)}`);

  // 201 城池群像全覆盖（未见者优先，重复入城可覆盖 201/201）
  const covState = TSG.Save.normalize({ party: [TSG.createGeneral('liubei', 10)], reserves: [], townOwners: {}, rosterSeen: {}, townVisitCounts: {} });
  const visitedIds = new Set();
  // 按章访问，部分名士后期会从街面迁入访贤建筑。
  for (covState.chapterIdx = 0; covState.chapterIdx < TSG.CHAPTERS.length; covState.chapterIdx++) {
    for (const tid of Object.keys(TSG.TOWNS)) {
      for (let rep = 0; rep < 15; rep++) {
        TSG.TownWalkScene.enter(covState, TSG.TOWNS[tid], false);
        const locals = TSG.TownWalkScene.npcs.filter((n) => n.kind === 'roster_local');
        if (!locals.length) break;
        let added = 0;
        for (const n of locals) {
          assert.ok(TSG.TownRosterNPCs.getById(n.rosterId).minChapter <= covState.chapterIdx);
          if (!visitedIds.has(n.rosterId)) { visitedIds.add(n.rosterId); added++; }
          TSG.Roster.markSeen(covState, n.rosterId);
        }
        if (added === 0 && rep > 0) break;
      }
    }
  }
  assert.strictEqual(visitedIds.size, 201, `Expected 201/201 town roster NPC coverage, got ${visitedIds.size}`);

  // 羁绊审计
  const rivalAudit = TSG.getBattleRivalDialogueAudit();
  assert.ok(rivalAudit.total >= 20);
  assert.ok(rivalAudit.campaignLiveCount >= 18);
  assert.ok(rivalAudit.reserveCount >= 2);

  // ── --apply 正式入库校验（340 项正式视觉资产，TSG_ASSET_VERSION=1.0.16） ──
  const appliedPath = path.join(ROOT, 'tests', 'reports', 'promote_preview_applied.json');
  assert.ok(fs.existsSync(appliedPath), 'promote_preview_applied.json must exist');
  const applied = JSON.parse(fs.readFileSync(appliedPath, 'utf8'));
  assert.strictEqual(applied.mode, 'APPLY');
  assert.strictEqual(applied.totalCandidates, 109);
  assert.strictEqual(applied.overwritesLive, 0);
  assert.strictEqual(applied.validationErrorCount, 0);
  assert.strictEqual(applied.versionBump, '1.0.16');
  assert.strictEqual(TSG.Assets.getAssetVersion(), '1.1.0');
  const cSum = TSG.Assets.getCatalogSummary();
  assert.strictEqual(cSum.portraits.ready, 284);
  assert.strictEqual(cSum.archetypes.ready, 8);
  assert.strictEqual(cSum.battle.ready, 36);
  assert.strictEqual(cSum.bg.ready, 12);
  assert.strictEqual(cSum.audio.ready, 0);
  const manGroups = [
    TSG.Assets.MANIFEST.portraits,
    TSG.Assets.MANIFEST.archetypes,
    TSG.Assets.MANIFEST.battle,
    TSG.Assets.MANIFEST.bg,
  ];
  let liveVisualCount = 0;
  for (const grp of manGroups) {
    for (const rel of Object.values(grp || {})) {
      assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing live asset on disk: ${rel}`);
      liveVisualCount++;
    }
  }
  assert.strictEqual(liveVisualCount, 340, `Expected 340 live visual assets, got ${liveVisualCount}`);

  // 红线：零 fetch( / 零 getImageData(
  const scanFiles = [...walkFiles(path.join(ROOT, 'src')), ...walkFiles(path.join(ROOT, 'preview'))]
    .filter((f) => /\.(js|html|css)$/i.test(f));
  for (const fp of scanFiles) {
    const txt = fs.readFileSync(fp, 'utf8');
    assert.strictEqual(/\bfetch\s*\(/.test(txt), false, `Forbidden fetch() in ${fp}`);
    assert.strictEqual(/\bgetImageData\s*\(/.test(txt), false, `Forbidden getImageData() in ${fp}`);
  }

  console.log('verify_017_rc1 PASS', JSON.stringify({
    branch_merge: 'reed_lake + workshop + portraits + Save.normalize OK',
    guangzong_thunder: `none=${lossNone}, all=${lossAll}, single=${lOne.join('/')}, sh1=${lossSh1}, sh2=${lossSh2}`,
    text_audit_15_files: `P0=${ta.summary.p0Count}, P1=${ta.summary.p1Count}`,
    town_npc_coverage: `${visitedIds.size}/201`,
    rival_audit: rivalAudit,
    equip_preview: pvFan,
  }));
}

main();
