/**
 * tests/verify_033_content_and_wiring.js
 * 护栏测试：校验 18 城军师简报阵法解锁等级合法性、36 场子战史评完整度、
 * 10 章历代官职称谓、5 项送信任务道具/城池有效性、以及全量将录专属肖像覆盖率。
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const ctx = {
  window: {}, console, Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON, Set, Map,
  parseInt, parseFloat, isNaN,
};
ctx.window = ctx;
ctx.TSG = {};

const files = [
  'src/config.js',
  'src/data/items.js',
  'src/data/skills.js',
  'src/data/generals.js',
  'src/data/roster_ext.js',
  'src/data/roster_catalog_200.js',
  'src/data/maps.js',
  'src/data/story.js',
  'src/data/sub_bosses_32.js',
  'src/data/sub_boss_briefs.js',
  'src/data/era_titles.js',
  'src/data/errand_quests.js',
  'src/data/strategist_briefs.js',
  'src/data/historian_epilogues.js',
  'src/data/tavern_intel.js',
];
for (const f of files) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
}

const T = ctx.TSG;

// 1. 18 城军师简报推荐阵法必须存在且解锁等级 <= 章节推荐等级 + 2
const townToCh = {};
(T.CHAPTERS || []).forEach((c, idx) => (c.targets || []).forEach(tid => { townToCh[tid] = idx; }));
const formByName = {};
Object.values(T.FORMATIONS || {}).forEach(f => { formByName[f.name] = f; });
const briefEntries = Object.entries(T.STRATEGIST_BRIEFS || {});
assert.strictEqual(briefEntries.length, 18, 'STRATEGIST_BRIEFS should cover all 18 siege towns');
for (const [tid, b] of briefEntries) {
  const f = formByName[b.recommendedForm];
  assert.ok(f, `Unknown formation "${b.recommendedForm}" for town ${tid}`);
  const chIdx = townToCh[tid];
  const recLv = (chIdx != null && T.CHAPTERS[chIdx]) ? T.CHAPTERS[chIdx].recLv : 99;
  const unlockLv = f.unlockLv || 1;
  assert.ok(unlockLv <= recLv + 2, `Town ${tid}(recLv=${recLv}) recommends "${b.recommendedForm}"(unlockLv=${unlockLv})`);
}

// 2. 36 场子战史官短评（brief + after）100% 覆盖
assert.strictEqual((T.SUB_BOSSES || []).length, 36, 'Expected 36 sub-bosses');
for (const sb of T.SUB_BOSSES) {
  const key = sb.id || sb.key;
  const com = T.SUB_BOSS_COMMENTS && (T.SUB_BOSS_COMMENTS[sb.id] || T.SUB_BOSS_COMMENTS[sb.key]);
  assert.ok(com && typeof com.brief === 'string' && com.brief.length >= 10, `Missing brief in SUB_BOSS_COMMENTS for ${key}`);
  assert.ok(com && typeof com.after === 'string' && com.after.length >= 10, `Missing after in SUB_BOSS_COMMENTS for ${key}`);
}

// 3. 10 章历代官职称谓函数 6 大核心人物全覆盖
assert.strictEqual(typeof T.getEraTitle, 'function', 'TSG.getEraTitle must be a function');
for (const heroId of ['liubei', 'zhugeliang', 'guanyu', 'caocao', 'sunquan', 'simayi']) {
  for (let ch = 0; ch < 10; ch++) {
    const title = T.getEraTitle(heroId, ch);
    assert.ok(typeof title === 'string' && title.length > 0, `Empty era title for ${heroId} ch${ch}`);
  }
}

// 4. 送信任务城池与奖励道具校验 + 18 城史官长评 & 酒馆双阶段情报校验
const townIds = new Set(Object.keys(T.TOWNS || {}));
assert.ok((T.ERRAND_QUESTS || []).length >= 5, 'Expected >= 5 errand quests');
for (const q of T.ERRAND_QUESTS) {
  assert.ok(townIds.has(q.fromTown), `Errand ${q.id} invalid fromTown ${q.fromTown}`);
  assert.ok(townIds.has(q.toTown), `Errand ${q.id} invalid toTown ${q.toTown}`);
  assert.ok(T.ITEMS && T.ITEMS[q.rewardItem], `Errand ${q.id} invalid rewardItem ${q.rewardItem}`);
}
for (const [tid] of briefEntries) {
  assert.ok(T.HISTORIAN_COMMENTS && T.HISTORIAN_COMMENTS[tid], `Missing HISTORIAN_COMMENTS for ${tid}`);
  const tv = T.TAVERN_INTEL && T.TAVERN_INTEL[tid];
  assert.ok(tv && tv.before && tv.after, `Missing before/after TAVERN_INTEL for ${tid}`);
}

// 5. 核心 GENERALS (85/85) 与 RosterCatalog (261/261) 专属头像 + 核心战斗精灵 100% 存在
const pFiles = new Set(fs.readdirSync(path.join(ROOT, 'assets/portraits')).map(f => f.replace(/\.(png|jpg)$/i, '')));
const bFiles = new Set(fs.readdirSync(path.join(ROOT, 'assets/battle')).map(f => f.replace(/_2f\.(png|jpg)$/i, '')));
for (const g of Object.values(T.GENERALS || {})) {
  assert.ok(pFiles.has(g.id), `Missing portrait file for core general/troop ${g.id}`);
  assert.ok(bFiles.has(g.id), `Missing battle 2f sprite for core general/troop ${g.id}`);
}
const allCatalog = (T.RosterCatalog && T.RosterCatalog.getAll) ? T.RosterCatalog.getAll() : [];
assert.ok(allCatalog.length >= 260, 'Expected >= 260 catalog officers');
for (const r of allCatalog) {
  assert.ok(pFiles.has(r.id), `Missing portrait file for RosterCatalog officer ${r.id} (${r.name})`);
}

// 6. 真运行测试 TSG.Front.finish 写入子战史评（确保非 [object Object] 且防重写入）
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/engine/front.js'), 'utf8'), ctx);
const mockGame = {
  scene: 'battle',
  state: {
    chapterIdx: 1,
    storyFlags: {},
    chronicle: { entries: [] },
    party: [{ id: 'liubei', soldiers: 100 }],
    townOwners: {},
  },
  syncWorldBGM: () => {},
  runStoryCheckpoint: (id, key, flag, cb) => cb && cb(),
};
ctx.TSG.WorldScene = { enter: () => {} };
ctx.TSG.Save = { save: () => {} };
const firstSub = T.SUB_BOSSES[0];
const okFinish = T.Front.finish(mockGame, { won: true, subBoss: firstSub });
assert.strictEqual(okFinish, true, 'TSG.Front.finish should return true');
assert.strictEqual(mockGame.state.chronicle.entries.length, 1, 'Chronicle should receive 1 sub-boss comment entry');
const entry = mockGame.state.chronicle.entries[0];
assert.strictEqual(typeof entry.honestText, 'string', 'honestText must be string');
assert.ok(!entry.honestText.includes('[object Object]') && entry.honestText.length >= 10, 'honestText must be real historian comment');
// 二次触发防重
T.Front.finish(mockGame, { won: true, subBoss: firstSub });
assert.strictEqual(mockGame.state.chronicle.entries.length, 1, 'Duplicate sub-boss finish must not duplicate chronicle entry');

console.log('PASS verify_033_content_and_wiring: 18 briefs, 36 sub-boss comments, 6x10 era titles, 5 errands, 85/85 core sprites & portraits, Front.finish chronicle wiring');
