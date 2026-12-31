/**
 * tests/verify_036_task36_polish.js
 * [TASK-36-agy] 验收测试：
 * 1. 10 名野外在野敌将酒馆传闻（WILD_CAPTURE_RUMORS）与正史克制归附短对白完整覆盖 + 门控校验
 * 2. errand_quests.js 扩容至 10 项，起止城池与奖励道具 100% 合法有效
 * 3. 五丈原丞相生还线（zhuge_survived）与太康伐吴（taikang_wu）差分史官长评
 * 4. 城池换装与编队入口分离 + HUD 多分辨率终检报告存在
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const ctx = {
  window: {}, console, Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON, Set, Map,
  parseInt, parseFloat, isNaN, isFinite,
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
  'src/data/tavern_intel.js',
  'src/data/errand_quests.js',
  'src/data/historian_epilogues.js',
].forEach(f => vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx));

const T = ctx.TSG;

// 1. 10 名 WILD_CAPTURE_RULES 在野敌将全部具备酒馆行踪传闻与正史归附短对白
assert.strictEqual(T.WILD_CAPTURE_RULES.length, 10, 'Expected 10 WILD_CAPTURE_RULES');
for (const r of T.WILD_CAPTURE_RULES) {
  const info = T.WILD_CAPTURE_RUMORS && T.WILD_CAPTURE_RUMORS[r.id];
  assert.ok(info && typeof info.rumor === 'string' && info.rumor.length >= 12, `Missing tavern rumor for ${r.id}`);
  assert.ok(Array.isArray(info.captureLines) && info.captureLines.length >= 2, `Missing captureLines for ${r.id}`);
  for (const tid of info.townIds) {
    assert.ok(T.TOWNS[tid], `Invalid rumor townId ${tid} for ${r.id}`);
  }
}
// 门控验证：未达标时酒馆不刷出，达标后刷出
const earlyState = { chapterIdx: 0, townOwners: { taoyuan: 'shu' }, party: [T.createGeneral('liubei', 2)], reserves: [], storyState: { flags: {} } };
assert.strictEqual(T.getWildCaptureTavernRumor('zhuojun', earlyState), null, 'Early state must not leak wild capture rumor');
const chapterFour = { chapterIdx: 3, townOwners: { guangzong: 'shu' }, party: [T.createGeneral('liubei', 10)], reserves: [], storyState: { flags: {} } };
assert.strictEqual(T.getWildCaptureTavernRumor('zhuojun', {...chapterFour,chapterIdx:2}),null);
const hitRumor = T.getWildCaptureTavernRumor('zhuojun', chapterFour);
assert.ok(hitRumor && (hitRumor.id === 'chengyuanzhi' || hitRumor.id === 'dengmao'), 'Chapter four zhuojun tavern should surface north wild capture rumor');

// 2. errand_quests.js 扩容至 10 项且全部合法
assert.strictEqual(T.ERRAND_QUESTS.length, 10, 'ERRAND_QUESTS must be expanded to 10 quests');
const seenIds = new Set();
for (const q of T.ERRAND_QUESTS) {
  assert.ok(!seenIds.has(q.id), `Duplicate errand id ${q.id}`);
  seenIds.add(q.id);
  assert.ok(T.TOWNS[q.fromTown], `Invalid fromTown ${q.fromTown} in ${q.id}`);
  assert.ok(T.TOWNS[q.toTown], `Invalid toTown ${q.toTown} in ${q.id}`);
  assert.ok(T.ITEMS[q.rewardItem], `Invalid rewardItem ${q.rewardItem} in ${q.id}`);
}

// 3. 分支差分史官长评（zhuge_survived & taikang_wu）
const normalWuzhang = T.getHistorianCommentForTown('wuzhang', { chapterIdx: 7, storyState: { flags: {} } });
const survivedWuzhang = T.getHistorianCommentForTown('wuzhang', { chapterIdx: 7, storyState: { flags: { zhuge_survived: true } } });
assert.notStrictEqual(normalWuzhang.title, survivedWuzhang.title, 'zhuge_survived must yield distinct wuzhang historian comment');
const taikangJianye = T.getHistorianCommentForTown('jianye', { chapterIdx: 9, storyState: { flags: { taikang_wu_cleared: true } } });
assert.ok(taikangJianye && taikangJianye.title.includes('太康'), 'taikang_wu must yield Taikang historian comment');

// 4. 单一主入口 & HUD 终检文档存在
const townSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/town.js'), 'utf8');
assert.match(townSrc,/picked.key === 'equip'\) \{\s*this.mode = 'equip'/);
assert.match(townSrc,/picked.key === 'formation'\) \{\s*if\(TSG.Camp\)\{TSG.Camp.arrange/);
assert.ok(fs.existsSync(path.join(ROOT, 'docs/TASK36_HUD_SCALE_AUDIT.md')), 'HUD scale audit doc must exist');

console.log('PASS verify_036_task36_polish: 10 wild capture rumors & lines, 10 errands, zhuge_survived/taikang_wu historian diffs, Camp single entry, HUD audit');
