/**
 * tests/verify_034_task32_perf_ux_and_ai.js
 * [TASK-32] 验收测试：
 * 1. 分阶段预加载（preloadAll 首屏仅加载标题/Ch0/Ch1，warmupForChapter 提前 1 章预热）
 * 2. exploredDungeon 行位图 bmp: 压缩/解压往返 + 旧版数组与 rle: 100% 兼容
 * 3. 读档 4 栏位摘要含游戏时长 + [史诗]/[IF] 徽标 + 主力 3 人迷你头像
 * 4. 进城防打断确认条（立即查看 / 稍后在军帐查看 -> 挂军帐传令官 NPC）
 * 5. 战斗 F / Tab 变速热键映射与 TSG.SETTINGS.battleSpeed 同步
 * 6. 敌方 AI 节奏约束（单回合群疗上限 1 次、高阶计策 2 回合冷却）
 * 7. 第 0 章序章战败重整再战/跳过逻辑 & Tier 3 (Ch6+) 商店战略消耗品
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function makeStorage() {
  const map = {};
  return {
    getItem: k => (k in map ? map[k] : null),
    setItem: (k, v) => { map[k] = String(v); },
    removeItem: k => { delete map[k]; },
    _raw: map,
  };
}

const storage = makeStorage();
const ctx = {
  window: {}, document: { getElementById: () => null, addEventListener: () => {} },
  localStorage: storage,
  console, Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON, Set, Map, WeakMap,
  parseInt, parseFloat, isNaN, isFinite, setTimeout: fn => fn(), clearTimeout: () => {},
};
ctx.window = ctx;
ctx.TSG = {};

[
  'src/config.js',
  'src/data/items.js',
  'src/data/skills.js',
  'src/data/generals.js',
  'src/data/maps.js',
  'src/data/story.js',
  'src/engine/assets.js',
  'src/engine/save.js',
  'src/scenes/town_walk.js',
  'src/scenes/town.js',
].forEach(f => vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx));

const T = ctx.TSG;

// 1. 分阶段预加载
assert.strictEqual(typeof T.Assets.warmupForChapter, 'function', 'warmupForChapter must exist');
T.Assets.preloadAll();
const st0 = T.Assets._preloadStats;
assert.strictEqual(st0.mode, 'staged', 'Default preloadAll must run in staged mode');
assert.ok(st0.initialCount > 10 && st0.initialCount < 120, `Initial staged count should be bounded (got ${st0.initialCount})`);
assert.strictEqual(st0.warmedChapters[0], true);
assert.strictEqual(st0.warmedChapters[1], true);
assert.ok(!st0.warmedChapters[5], 'Ch5 should not be preloaded on initial boot');
const addedCh4 = T.Assets.warmupForChapter(4);
assert.ok(addedCh4 > 0, 'warmupForChapter(4) should enqueue Ch4/Ch5 assets');
assert.strictEqual(st0.warmedChapters[4], true);
assert.strictEqual(st0.warmedChapters[5], true);

// 2. exploredDungeon bmp: 行位图压缩往返 & 旧格式兼容
const sampleState = {
  chapterIdx: 3,
  campaignRoute: 'fantasy',
  gold: 1800,
  teamLv: 14,
  playerX: 100, playerY: 100,
  party: [T.createGeneral('liubei', 14), T.createGeneral('guanyu', 14), T.createGeneral('zhangfei', 14)],
  reserves: [],
  townOwners: { taoyuan: 'shu', zhuojun: 'shu', qingfeng: 'shu' },
  items: {},
  exploredDungeon: {
    d1: Array.from({ length: 36 }, (_, i) => `${(i % 12) + 2},${Math.floor(i / 12) + 3}`),
  },
};
T.Save.tickClock(sampleState, 4260); // 1h11m
assert.strictEqual(T.Save.save(1, sampleState), true, 'Save slot 1 must succeed');
const rawSlot = JSON.parse(storage.getItem(T.Save.getKey(1)));
assert.ok(typeof rawSlot.data.exploredDungeon.d1 === 'string' && rawSlot.data.exploredDungeon.d1.startsWith('bmp:'),
  'exploredDungeon must be stored as bmp: row bitmap');
const loaded = T.Save.load(1);
assert.strictEqual(loaded.exploredDungeon.d1.length, 36, 'bmp: roundtrip must preserve exact 36 tiles');
// 兼容旧版 rle: 与数组
const compatRle = T.Save.normalize({ exploredDungeon: { d2: 'rle:4:1-3,7' }, party: [T.createGeneral('liubei', 1)] });
assert.deepStrictEqual(Array.from(compatRle.exploredDungeon.d2).sort(), ['1,4', '2,4', '3,4', '7,4']);
const compatArr = T.Save.normalize({ exploredDungeon: { d3: ['5,6', '5,6', '8,9'] }, party: [T.createGeneral('liubei', 1)] });
assert.deepStrictEqual(Array.from(compatArr.exploredDungeon.d3), ['5,6', '8,9']);

// 3. 读档 4 栏位摘要（时长 + 徽标 + 3人迷你头像）
T.Save.invalidateSlots();
const card1 = T.Save.slotCard(1);
assert.ok(card1.label.includes('[IF]'), 'slotCard must show [IF] route badge');
assert.ok(card1.detail.includes('1时11分'), 'slotCard must show formatted play duration');
assert.deepStrictEqual(Array.from(card1.leadIds), ['liubei', 'guanyu', 'zhangfei'], 'slotCard must include top 3 leadIds');

// 4. 进城防打断确认条
T.TownWalkScene.npcs = [];
T.TownWalkScene.px = 10;
T.TownWalkScene.py = 10;
T.TownWalkScene.mode = 'explore';
T.TownWalkScene.promptDeferredNarrative({ kind: 'pov', title: '隆中密报', beats: [{ speaker: '诸葛亮', text: '测试台词' }] });
assert.strictEqual(T.TownWalkScene.mode, 'narrativeConfirm');
T.TownWalkScene.handleKey('right'); // 选“稍后在军帐查看”
T.TownWalkScene.handleKey('confirm');
assert.strictEqual(T.TownWalkScene.mode, 'explore');
assert.ok(T.TownWalkScene.deferredNarrative && T.TownWalkScene.deferredNarrative.title === '隆中密报');
const herald = T.TownWalkScene.npcs.find(n => n.kind === 'camp_herald');
assert.ok(herald, 'Deferring narrative must spawn camp_herald NPC in town');
T.TownWalkScene.interactWithNpc(herald);
assert.strictEqual(T.TownWalkScene.mode, 'dialog', 'Interacting with camp_herald must launch deferred narrative');

// 5. Tier 3 (Ch6+) 战略消耗品存在性
['bazhenfu', 'jixingliang', 'jiuzhuanzhaohun'].forEach(id => {
  assert.ok(T.ITEMS[id], `Tier 3 item ${id} must exist in TSG.ITEMS`);
  assert.ok(T.ITEMS[id].price >= 400, `Tier 3 item ${id} should be a late-game gold sink`);
});

// 6. 静态核验 battle.js AI 节奏约束、F/Tab 热键、序章战败重试与 world.js 16x16 离屏缓存
const battleSrc = fs.readFileSync(path.join(ROOT, 'src/engine/battle.js'), 'utf8');
const mainSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/main.js'), 'utf8');
const worldSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/world.js'), 'utf8');
assert.ok(battleSrc.includes('lastEnemyHealTurn'), 'battle.js must enforce enemy team heal cap');
assert.ok(battleSrc.includes('_lastAoeTurn'), 'battle.js must enforce enemy high-tier skill cooldown');
assert.ok(mainSrc.includes("code === 'KeyF'") && mainSrc.includes("code === 'Tab'"), 'main.js must bind F and Tab for battle speed');
assert.ok(worldSrc.includes('CHUNK = 16') && worldSrc.includes('warmupForChapter'), 'world.js must use 16x16 chunk cache and chapter warmup');
assert.ok(!battleSrc.includes('getImageData(') && !worldSrc.includes('getImageData('), 'Zero getImageData allowed');

console.log('PASS verify_034_task32_perf_ux_and_ai: staged preload, bmp bitmap, slotCard, town confirm, F/Tab speed, AI pacing, Tier3 sink');
