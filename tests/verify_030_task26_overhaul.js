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
  'src/data/dungeons.js',
  'src/data/maps.js',
  'src/data/story.js',
  'src/data/story_assets.js',
  'src/data/prologue_ch0.js',
  'src/engine/story_state.js',
  'src/data/act1_events.js',
  'src/data/act2_events.js',
  'src/data/act3_events.js',
  'src/data/act4_events.js',
  'src/engine/story_flow.js',
  'src/data/story_cutscenes_full.js',
  'src/engine/cutscene_player.js',
  'src/engine/audio.js',
  'src/engine/save.js',
  'src/engine/assets.js',
  'src/engine/renderer.js',
  'src/engine/buffs.js',
  'src/data/major_events_directing.js',
  'src/engine/director_lab.js',
  'src/engine/event_stage.js',
  'src/data/sub_bosses_32.js',
  'src/engine/front.js',
  'src/scenes/town.js',
  'src/scenes/chronicle_ui.js',
];
for (const rel of loadFiles) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sandbox, { filename: rel });
}
const T = sandbox.TSG;

// ─── 26.1: Prologue Ch0, Village Quests, Starter Wild Calibration, Legacy Save Migration ───
assert.strictEqual(T.CHAPTERS.length, 10, 'chapterIdx 0-9 must remain unchanged');
assert(T.PROLOGUE_CH0 && T.PROLOGUE_CH0.phases.length === 4, 'PROLOGUE_CH0 must have 4 phases');
const pParty = T.PrologueCh0.buildTempParty();
assert.strictEqual(pParty.map((g) => g.id).join(','), 'zhangjiao,zhangbao,zhangliang');
const pEnemies = T.PrologueCh0.buildBattleEnemies();
assert(pEnemies.length >= 3 && pEnemies.length <= 5, 'Prologue battle must have 3-5 enemies');

// Legacy save without prologueCompleted must auto-migrate to prologueCompleted = true
const legacySave = T.Save.normalize({
  chapterIdx: 2,
  gold: 500,
  party: [T.createGeneral('liubei', 10)],
  townOwners: { taoyuan: 'shu' },
});
assert.strictEqual(legacySave.prologueCompleted, true, 'Legacy save must skip prologue');
assert(legacySave.villageQuestsDone && typeof legacySave.villageQuestsDone === 'object');

// Village quests settle strictly once
const qState = T.Save.normalize({
  chapterIdx: 0,
  gold: 100,
  party: [T.createGeneral('liubei', 1)],
  items: {},
  gearBag: [],
  townOwners: { taoyuan: 'shu' },
});
const hpBefore = qState.party[0].maxSoldiers;
const q1 = T.PrologueCh0.completeVillageQuest(qState, 'taoyuan_elder_grain');
assert.strictEqual(q1.ok, true);
assert.strictEqual(qState.gold, 220);
assert.strictEqual(qState.party[0].maxSoldiers, hpBefore + 20);
const q1Dup = T.PrologueCh0.completeVillageQuest(qState, 'taoyuan_elder_grain');
assert.strictEqual(q1Dup.ok, false);
assert.strictEqual(q1Dup.alreadyDone, true);
assert.strictEqual(qState.gold, 220, 'Village quest must not settle twice');

// Starter wild encounter calibration
const wildCh0 = T.rollWildEncounter(240, 50, qState);
assert(wildCh0.length >= 2 && wildCh0.every((e) => e.soldiers >= 45));

// ─── 26.2: Country-only Roster Filter, Distinct Choice Chronicles, Age & 70-yr Retirement ───
const hitboxes = [];
T.UIHitbox = { register(id) { hitboxes.push(id); }, setWheel() {} };
const fakeCtx = {
  _rects: 0,
  save() {}, restore() {}, fillRect() { this._rects++; }, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
  fillText() {}, strokeText() {}, measureText(t) { return { width: String(t || '').length * 10 }; },
  drawImage() {},
};
T.ChronicleUI.reset();
T.ChronicleUI.tab = 'roster';
T.ChronicleUI.render(fakeCtx, 960, 640, T.Renderer, legacySave);
assert(!hitboxes.some((id) => id.startsWith('chronicle_tier_')), 'L1-L4 tier pills must be removed from UI');
for (const fid of ['ALL', 'shu', 'wei', 'wu', 'jin', 'qun', 'yuan', 'dong', 'yellow']) {
  assert(hitboxes.includes('chronicle_fac_' + fid), 'Missing country filter pill: ' + fid);
}

// Distinct EVENT_CHOICES chronicle entries
for (const evId of Object.keys(T.StoryFlow.EVENT_CHOICES)) {
  const cfg = T.StoryFlow.EVENT_CHOICES[evId];
  assert(cfg.options.length === 2);
  const stA = T.Save.normalize({ chapterIdx: 5, party: [T.createGeneral('liubei', 15)], townOwners: {} });
  const stB = T.Save.normalize({ chapterIdx: 5, party: [T.createGeneral('liubei', 15)], townOwners: {} });
  T.StoryFlow.applyEventChoice(evId, cfg.options[0].key, stA.storyState, stA);
  T.StoryFlow.applyEventChoice(evId, cfg.options[1].key, stB.storyState, stB);
  const txtA = stA.chronicle.entries[stA.chronicle.entries.length - 1].text;
  const txtB = stB.chronicle.entries[stB.chronicle.entries.length - 1].text;
  assert(txtA && txtB && txtA !== txtB, 'Choice options must produce distinct chronicle records for ' + evId);
}

// OfficerAge: 70-yr auto-retirement on historical route vs 78-yr relaxed on fantasy route
const histAgeState = T.Save.normalize({
  chapterIdx: 7, // 234年, jianyon birth 162 -> 72岁 >= 70
  campaignRoute: 'history',
  party: [T.createGeneral('jiangwei', 20), T.createGeneral('jianyon', 20)],
  reserves: [],
  townOwners: {},
});
assert(T.OfficerAge.isRetired('jianyon', histAgeState), 'Jian Yong (72) must auto-retire on historical route');
assert(!histAgeState.party.some((g) => g.id === 'jianyon'), 'Retired officer must leave active party');
assert.strictEqual(T.isSpeakerDeceased('简雍', histAgeState), true, 'Retired officer must be blocked from speaking');
assert.strictEqual(T.Front.canSpeak(histAgeState, '简雍'), false, 'Front.canSpeak must block retired officer');
assert(histAgeState.chronicle.entries.some((e) => e.townId === 'retire_jianyon'), 'Retirement must be recorded in chronicle');

const fantAgeState = T.Save.normalize({
  chapterIdx: 7, // 234年, jianyon 72岁 < 78 (fantasy threshold)
  campaignRoute: 'fantasy',
  party: [T.createGeneral('jiangwei', 20), T.createGeneral('jianyon', 20)],
  reserves: [],
  townOwners: {},
});
assert(!T.OfficerAge.isRetired('jianyon', fantAgeState), 'Fantasy route must relax retirement threshold to 78');
assert(fantAgeState.party.some((g) => g.id === 'jianyon'), 'Jian Yong (72) remains active on fantasy route');

// ─── 26.3: 32 Read-only Achievements, Region Transitions, Walk Speed Curve, Double-Confirm Shop ───
assert.strictEqual(T.ACHIEVEMENTS.length, 32, 'Expected 32 achievements');
assert(T.ACHIEVEMENTS.every((a) => a.bonus === null && a.category), 'All achievements must be read-only with category');
const bonuses = T.getAchievementBonuses();
assert(Object.values(bonuses).every((v) => v === 0), 'Achievement bonuses must all be 0');

assert(Array.isArray(T.REGION_TRANSITIONS) && T.REGION_TRANSITIONS.length >= 3);
assert(T.getRegionTransitionAt(210, 204, { chapterIdx: 4 }).unlocked === true);
assert(T.getRegionTransitionAt(210, 204, { chapterIdx: 1 }).unlocked === false);

const durCh0 = T.getWalkStepDuration({ chapterIdx: 0, party: [T.createGeneral('liubei', 1)] }, 'world');
const durCh6 = T.getWalkStepDuration({ chapterIdx: 6, party: [T.createGeneral('liubei', 20)] }, 'world');
const mounted = T.createGeneral('liubei', 20);
mounted.equip = { mount: 'chitu' };
const durCh6Mount = T.getWalkStepDuration({ chapterIdx: 6, party: [mounted] }, 'world');
assert(durCh0 > durCh6 && durCh6 > durCh6Mount, 'Walk speed must progressively improve across chapters & mounts');

// Shop double-confirm quick purchase
const shopState = T.Save.normalize({ chapterIdx: 0, gold: 500, party: [T.createGeneral('liubei', 1)], items: {}, gearBag: [], townOwners: { taoyuan: 'shu' } });
T.TownScene.state = shopState;
T.TownScene.town = T.TOWNS.taoyuan;
T.TownScene.mode = 'shop';
T.TownScene.subIdx = 0;
T.TownScene.shopConfirmIdx = -1;
const goldBeforeBuy = shopState.gold;
T.TownScene.handleKey('confirm'); // 1st confirm: highlight/preview only
assert.strictEqual(shopState.gold, goldBeforeBuy, '1st shop confirm must preview without deducting gold');
assert.strictEqual(T.TownScene.shopConfirmIdx, 0);
T.TownScene.handleKey('confirm'); // 2nd confirm: execute purchase
assert(shopState.gold < goldBeforeBuy, '2nd consecutive shop confirm must complete purchase');

// ─── 26.4: 5-slot Staggered Formation Diagram, Segmented Cell HP Bar, Pixelated Battle BGs ───
assert(typeof T.Renderer.drawFormationDiagram === 'function');
assert.strictEqual(T.Renderer.FORMATION_STAGGER.heyi.length, 5);
fakeCtx._rects = 0;
T.Renderer.drawBar(fakeCtx, 10, 10, 76, 8, 0.8, '#5A8F7B');
assert(fakeCtx._rects >= 11, 'drawBar must draw segmented FC cells (1 bg + 10 cells)');
assert(fs.existsSync(path.join(ROOT, 'tools', 'pixelate_backgrounds.js')));
for (const bg of ['battle_plain.jpg', 'battle_chibi.jpg', 'battle_hulao.jpg', 'battle_jianye.jpg']) {
  assert(fs.existsSync(path.join(ROOT, 'assets', 'bg', bg)), 'Missing pixelated BG: ' + bg);
}

// ─── 26.5: Milestone BGM Channels & Silent Synth Fallback ───
for (const key of ['oath_peach', 'longzhong', 'chibi_epic', 'uprising', 'prologue']) {
  assert(T.Audio.TRACKS[key], 'Missing bespoke synth track: ' + key);
}
const audit = T.Audio.getAudioAudit();
assert(audit.fallbackSynthTracks >= 19, 'Expected >=19 synth tracks');
assert.strictEqual(audit.crossfadeSec, 0.45);

// ─── Red Lines: FORBIDDEN_API=0, zero package.json/node_modules ───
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

console.log('PASS verify_030_task26_overhaul: 26.1-26.5 all core logic, legacy save migration, 32 readonly achievements, 5-slot formation, cell HP, milestone BGM, FORBIDDEN_API=0');
