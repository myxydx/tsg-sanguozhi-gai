'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const storage = {};
const sandbox = {
  console, Math, Date, JSON, Object, Array, Set, Map, RegExp, Error, Number, String, Boolean, parseInt, parseFloat, isNaN,
  setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 1; },
  clearTimeout() {},
  localStorage: {
    getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
    setItem(k, v) { storage[k] = String(v); },
    removeItem(k) { delete storage[k]; },
  },
  document: {
    getElementById() { return null; },
    createElement() { return { getContext() { return null; }, style: {} }; },
    addEventListener() {},
  },
  window: null,
  TSG: {},
};
sandbox.window = sandbox;
sandbox.window.addEventListener = function () {};
sandbox.window.TSG = sandbox.TSG;

const loadFiles = [
  'src/config.js',
  'src/data/skills.js',
  'src/data/items.js',
  'src/data/generals.js',
  'src/data/roster_ext.js',
  'src/data/roster_catalog_200.js',
  'src/data/officer_age.js',
  'src/data/battle_rival_dialogues.js',
  'src/data/dungeons.js',
  'src/data/maps.js',
  'src/data/story.js',
  'src/data/story_assets.js',
  'src/data/prologue_ch0.js',
  'src/data/task27_content.js',
  'src/engine/story_state.js',
  'src/data/act1_events.js',
  'src/data/act2_events.js',
  'src/data/act3_events.js',
  'src/data/act4_events.js',
  'src/engine/story_flow.js',
  'src/data/story_cutscenes_full.js',
  'src/engine/cutscene_player.js',
  'src/engine/storage_adapter.js',
  'src/engine/audio.js',
  'src/engine/save.js',
  'src/engine/assets.js',
  'src/engine/sprites.js',
  'src/engine/renderer.js',
  'src/engine/buffs.js',
  'src/data/major_events_directing.js',
  'src/engine/director_lab.js',
  'src/engine/event_stage.js',
  'src/data/sub_bosses_32.js',
  'src/engine/front.js',
  'src/scenes/town.js',
  'src/scenes/world.js',
];
for (const rel of loadFiles) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sandbox, { filename: rel });
}
const T = sandbox.TSG;

// ─── 27.1: 6 Late-Game 5-Slot Named Boss Rosters, Guan/Zhang Active Span Lock, hiddenLoyalty/unrecruitable ───
const genericIds = new Set(['shanzei', 'huangjin', 'xiliang', 'jingbing', 'hubao', 'shuijun', 'jinbing']);
const expectedRosters = {
  hanzhong: ['caocao', 'caozhang', 'xuhuang', 'zhanghe', 'guohuai'],
  qishan:   ['caozhen', 'guohuai', 'zhanghe', 'feiyao', 'dailing'],
  wuzhang:  ['simayi', 'simashi', 'simazhao', 'guohuai', 'sunli'],
  changan:  ['simazhao', 'guohuai', 'chentai', 'dengai', 'zhonghui'],
  xuchang:  ['simashi', 'simazhao', 'dengai', 'zhonghui', 'wenqin'],
  jianye:   ['simayan', 'duyu', 'wangjun', 'yanghu', 'lukang'],
};
for (const [tid, exp] of Object.entries(expectedRosters)) {
  const gar = T.TOWNS[tid].garrison;
  assert.strictEqual(gar.length, 5, tid + ' must have 5 named slots');
  assert.strictEqual(gar.map((e) => e.id).join(','), exp.join(','), tid + ' roster mismatch');
  for (const e of gar) {
    assert(!genericIds.has(e.id), tid + ' must not contain generic troop ' + e.id);
    const unit = T.createGeneral(e.id, e.lv);
    assert(unit && unit.soldiers > 0, 'createGeneral failed for ' + e.id);
  }
}

// Guan Yu & Zhang Fei activeChapterSpan lock in Ch6+ (even on fantasy route)
const ch7Fantasy = T.Save.normalize({
  chapterIdx: 7,
  campaignRoute: 'fantasy',
  party: [T.createGeneral('zhugeliang', 24), T.createGeneral('guanyu', 24), T.createGeneral('zhangfei', 24), T.createGeneral('jiangwei', 24)],
  reserves: [T.createGeneral('weiyan', 24)],
  townOwners: {},
});
assert(!ch7Fantasy.party.some((g) => g.id === 'guanyu' || g.id === 'zhangfei'), 'Guan/Zhang must be blocked from Ch6+ northern expedition party');
assert.strictEqual(T.OfficerAge.canDeploy('guanyu', ch7Fantasy).ok, false);
assert.strictEqual(T.OfficerAge.canDeploy('zhangfei', ch7Fantasy).ok, false);
assert.strictEqual(T.OfficerAge.canDeploy('guanyu', { chapterIdx: 3 }).ok, true);

// hiddenLoyalty & unrecruitable
for (const id of ['simayi', 'caocao', 'sunquan', 'luxun', 'simashi', 'simazhao', 'simayan', 'dongzhuo']) {
  assert.strictEqual(T.getHiddenLoyalty(id), 100, id + ' hiddenLoyalty must be 100');
  assert.strictEqual(T.isUnrecruitable(id), true, id + ' must be unrecruitable');
  assert(T.getRefusalLine(id).length > 5);
}

// ─── 27.2: Sprite nativeFacing Unification (43-sprite visual audit) & World Encounter Danger Bar ───
assert.strictEqual(T.Assets.getSpriteNativeFacing('liubei'), 'right');
assert.strictEqual(T.Assets.getSpriteNativeFacing('guanbing'), 'right');
assert.strictEqual(T.Assets.getSpriteNativeFacing('simayi'), 'left');
assert.strictEqual(T.Assets.getSpriteNativeFacing('dengai'), 'left');
// Ally wants right; enemy wants left
assert.strictEqual(T.Assets.computeBattleFlipX('liubei', 'ally'), false, 'right-facing ally should NOT flip');
assert.strictEqual(T.Assets.computeBattleFlipX('caocao', 'enemy'), true, 'right-facing enemy MUST flip to face left');
assert.strictEqual(T.Assets.computeBattleFlipX('guanbing', 'enemy'), true, 'right-facing guanbing_2f enemy MUST flip to face left');
assert.strictEqual(T.Assets.computeBattleFlipX('simayi', 'enemy'), false, 'left-facing simayi_2f enemy must NOT flip');
assert.strictEqual(T.Assets.computeBattleFlipX('simayi', 'ally'), true, 'left-facing simayi_2f ally MUST flip to face right');

T.WorldScene.stepsSinceBattle = 0;
assert.strictEqual(T.WorldScene.getEncounterDangerRatio(), 0);
T.WorldScene.stepsSinceBattle = 16;
assert(T.WorldScene.getEncounterDangerRatio() > 0.4);
T.WorldScene.stepsSinceBattle = 99;
assert.strictEqual(T.WorldScene.getEncounterDangerRatio(), 1);

// ─── 27.3: Wuzhang Survival Branch, Postgame Jin Conquest of Wu, Hero Short Stories ───
const wzSurvState = T.Save.normalize({
  chapterIdx: 7,
  party: [T.createGeneral('zhugeliang', 25), T.createGeneral('jiangwei', 25)],
  townOwners: { wuzhang: 'shu' },
  choices: { wuzhang: 'A' },
  storyState: {
    flags: { foreshadow_qishan_fatigue: true, wuzhang_delegate_rest: true },
    if_metrics: { supply_reserve_ratio: 0.42 },
  },
});
const survRes = T.WuzhangSurvival.applyOutcome(wzSurvState);
assert.strictEqual(survRes.survived, true);
assert.strictEqual(wzSurvState.storyState.flags.zhuge_survived, true);
assert.strictEqual(wzSurvState.storyState.flags.dead_zhuge_liang, false);

const wzHistState = T.Save.normalize({
  chapterIdx: 7,
  party: [T.createGeneral('jiangwei', 25)],
  townOwners: { wuzhang: 'shu' },
  storyState: { flags: {}, if_metrics: { supply_reserve_ratio: 0.12 } },
});
const histRes = T.WuzhangSurvival.applyOutcome(wzHistState);
assert.strictEqual(histRes.survived, false);
assert.strictEqual(wzHistState.storyState.flags.zhuge_survived, false);
assert.strictEqual(wzHistState.storyState.flags.dead_zhuge_liang, true);

// Jin Conquest of Wu unlock & build
assert.strictEqual(T.JinConquestWu.unlock(wzSurvState), true);
assert.strictEqual(T.JinConquestWu.isUnlocked(wzSurvState), true);
assert.strictEqual(T.JinConquestWu.buildParty().map((g) => g.id).join(','), 'duyu,wangjun,yanghu');
assert.strictEqual(T.JinConquestWu.buildEnemies().map((g) => g.id).join(','), 'lukang,zhangti,sunhao');

// 3 Hero Short Stories
for (const sid of ['zhaoyun_spotlight', 'huangzhong_spotlight', 'machao_spotlight']) {
  assert(T.HERO_SHORT_STORIES[sid], 'Missing hero short story: ' + sid);
  assert(T.HERO_SHORT_STORIES[sid].introLines.length >= 2);
}

// ─── 27.4: Gongsun Yuan Timeline Fix, 4 Foreshadowing Chains, 22 Rival Dialogues ───
const gongsunEvt = { id: 'A4_E01_GONGSUN_YUAN_SIDE', requires_flags: [] };
const afterChangan = T.Save.normalize({
  chapterIdx: 8,
  party: [T.createGeneral('jiangwei', 28)],
  townOwners: { wuzhang: 'shu', changan: 'shu' },
});
const gsBlocked = T.StoryFlow.validateEventTrigger(gongsunEvt, afterChangan, { trigger: 'afterSiege', townId: 'changan' });
assert.strictEqual(gsBlocked.ok, false, 'Gongsun Yuan must NOT fire after Changan');

const afterWuzhang = T.Save.normalize({
  chapterIdx: 7,
  party: [T.createGeneral('jiangwei', 25)],
  townOwners: { wuzhang: 'shu' },
});
const gsAllowed = T.StoryFlow.validateEventTrigger(gongsunEvt, afterWuzhang, { trigger: 'afterSiege', townId: 'wuzhang' });
assert.strictEqual(gsAllowed.ok, true, 'Gongsun Yuan must be allowed at Ch7 post-Wuzhang (before Changan)');

// 4 Foreshadowing Chains
assert.strictEqual(Object.keys(T.FORESHADOW_CHAINS).length, 4);
const fsState = T.Save.normalize({ chapterIdx: 6, party: [T.createGeneral('liubei', 20)], townOwners: {} });
const fsQishan = T.triggerForeshadowForTown(fsState, 'qishan');
assert(fsQishan && fsState.storyState.flags.foreshadow_qishan_fatigue === true);
assert.strictEqual(T.triggerForeshadowForTown(fsState, 'qishan'), null, 'Foreshadow must fire once');

// 22 Rival Dialogues & dead_* gating
assert(T.BATTLE_RIVAL_DIALOGUES.length >= 20 && T.BATTLE_RIVAL_DIALOGUES.length <= 25, 'Expected 20-25 rival dialogues, got ' + T.BATTLE_RIVAL_DIALOGUES.length);
const aliveRival = T.findBattleRivalDialogue([T.createGeneral('zhangfei', 10)], [T.createGeneral('lvbu', 10)], { storyState: { flags: {} } });
assert(aliveRival && aliveRival.id === 'rival_zhangfei_lvbu');
const deadRival = T.findBattleRivalDialogue([T.createGeneral('zhangfei', 10)], [T.createGeneral('lvbu', 10)], { storyState: { flags: { dead_zhang_fei: true } } });
assert.strictEqual(deadRival, null, 'Deceased speaker must block rival dialogue');

// ─── Red lines: FORBIDDEN_API=0, zero package.json/node_modules ───
let forbidden = 0;
function scanDir(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) scanDir(p);
    else if (ent.name.endsWith('.js')) {
      const txt = fs.readFileSync(p, 'utf8');
      if (/\bgetImageData\s*\(|\bfetch\s*\(/.test(txt)) forbidden++;
    }
  }
}
scanDir(path.join(ROOT, 'src'));
assert.strictEqual(forbidden, 0, 'FORBIDDEN_API detected in src/');
assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false);
assert.strictEqual(fs.existsSync(path.join(ROOT, 'node_modules')), false);

// ─── Batch 1–4 实机接线与 index.html 脚本装载回归检查 ───
const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
['src/data/prologue_ch0.js', 'src/data/officer_age.js', 'src/data/battle_rival_dialogues.js', 'src/data/task27_content.js'].forEach((s) => {
  assert(idxHtml.includes(s), `index.html must load ${s}`);
});
const mainSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/main.js'), 'utf8');
assert(mainSrc.includes("this.scene = 'routeSelect'"), 'main.js must wire routeSelect scene');
assert(mainSrc.includes('TSG.WuzhangSurvival.applyOutcome'), 'main.js must call WuzhangSurvival.applyOutcome');
assert(mainSrc.includes('TSG.OfficerAge.reconcileActiveSpan'), 'main.js must call OfficerAge.reconcileActiveSpan');
const twSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/town_walk.js'), 'utf8');
assert(twSrc.includes('TSG.tryTriggerHeroStoryForTown'), 'town_walk.js must weave Five Tigers stories into campaign towns');
const worldSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/world.js'), 'utf8');
assert(worldSrc.includes('TSG.getRegionTransitionAt'), 'world.js must wire getRegionTransitionAt');
const chronSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/chronicle_ui.js'), 'utf8');
assert(chronSrc.includes('chronicle_ach_cat_'), 'chronicle_ui.js must wire clickable achievement category filters');

console.log('PASS verify_031_task27_overhaul: 27.1-27.4 all core logic + Batch 1-4 live wiring & index.html script checks');
