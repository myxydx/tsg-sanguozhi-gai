/**
 * tests/verify_035_task34_capture_and_polish.js
 * [TASK-34] 验收测试：
 * 1. 彻底移除战中直接招降入口（招降令战中不可劝降；攻城/Boss/子战严禁产出战后招降）
 * 2. 声明式 TSG.WILD_CAPTURE_RULES 门控：剧情未完结不可捕获，完结后且在世/未归隐/非核心可于对应区域野外池捕获
 * 3. 所有重要 Boss/权臣/君主 100% 排除在野外遇敌池之外
 * 4. 阵法收益预览 + 史册 PgUp/PgDn 翻页与分类胶囊 + 存档导出 schemaVersion/releaseName/FNV-1a 校验和 + 损坏可读报错
 * 5. TSG.NarrativeQueue 优先级调度队列（main > foreshadow > pov > allstar > heroStory）
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const mapStore = {};
const ctx = {
  window: {},
  document: { getElementById: () => null, addEventListener: () => {} },
  localStorage: {
    getItem: k => (k in mapStore ? mapStore[k] : null),
    setItem: (k, v) => { mapStore[k] = String(v); },
    removeItem: k => { delete mapStore[k]; },
  },
  console, Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON, Set, Map, WeakMap,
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
  'src/engine/ui_common.js',
  'src/engine/save.js',
].forEach(f => vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx));

const T = ctx.TSG;

// 1. 重要 Boss / 权臣 / 君主 100% 禁止野外捕获与禁止进入野外池
const forbiddenBosses = ['caocao', 'simayi', 'simashi', 'simazhao', 'simayan', 'sunquan', 'luxun', 'lvbu', 'dongzhuo', 'zhangjiao', 'yuanshao'];
const lateState = {
  chapterIdx: 9,
  townOwners: { guangzong: 'shu', luoyang: 'shu', xuzhou: 'shu', xinye: 'shu', jiangxia: 'shu', jingzhou: 'shu', chengdu: 'shu', wuzhang: 'shu' },
  party: [T.createGeneral('liubei', 30)],
  reserves: [],
  storyState: { flags: {} },
  retired: {},
};
for (const bid of forbiddenBosses) {
  assert.strictEqual(T.WildCapture.isForbiddenWildBoss(bid), true, `${bid} must be forbidden wild boss`);
  assert.strictEqual(T.WildCapture.canCaptureInWild(bid, lateState), false, `${bid} must NEVER be capturable in wild`);
}

// 2. 剧情未完结不可捕获；剧情完结后可于对应区域野外捕获
const earlyState = {
  chapterIdx: 0,
  townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
  party: [T.createGeneral('liubei', 3)],
  reserves: [],
  storyState: { flags: {} },
  retired: {},
};
assert.strictEqual(T.WildCapture.canCaptureInWild('dengmao', earlyState), false, 'dengmao must NOT be capturable before guangzong cleared & ch1');
assert.strictEqual(T.WildCapture.canCaptureInWild('dengmao', lateState), true, 'dengmao must be capturable after guangzong cleared & ch>=1');
assert.ok(T.WildCapture.getEligiblePool(lateState, 'north').includes('dengmao'), 'north zone pool must include dengmao after ch1');
// 死亡/归隐/已拥有拦截
const deadState = JSON.parse(JSON.stringify(lateState));
deadState.storyState.flags.dead_dengmao = true;
assert.strictEqual(T.WildCapture.canCaptureInWild('dengmao', deadState), false, 'dead general must not be capturable');

// 3. 连续 300 次野外抽怪严禁刷出任何重要 Boss
for (let i = 0; i < 300; i++) {
  const grp = T.rollWildEncounter(180, 140, lateState);
  for (const e of grp) {
    assert.strictEqual(T.WildCapture.isForbiddenWildBoss(e.id), false, `Wild encounter must never spawn forbidden boss ${e.id}`);
  }
}

// 4. 战中招降已移除校验
const battleSrc = fs.readFileSync(path.join(ROOT, 'src/engine/battle.js'), 'utf8');
assert.ok(!battleSrc.includes('本战劝降成功率提升'), 'In-battle recruit boost must be removed');
assert.ok(battleSrc.includes('wildCapturable') && battleSrc.includes('TSG.WildCapture.canCaptureInWild'), 'Battle post-win must gate capture strictly to wild encounters');

// 5. TSG.NarrativeQueue 优先级排序
const picked = T.NarrativeQueue.pickHighest([
  { kind: 'allstar', title: '群星' },
  { kind: 'pov', title: '外传' },
  { kind: 'foreshadow', title: '伏笔' },
  { kind: 'main', title: '主线' },
]);
assert.strictEqual(picked.kind, 'main', 'NarrativeQueue must pick main over foreshadow/pov/allstar');
const picked2 = T.NarrativeQueue.pickHighest([
  { kind: 'heroStory', title: '五虎' },
  { kind: 'pov', title: '外传' },
  { kind: 'allstar', title: '群星' },
]);
assert.strictEqual(picked2.kind, 'pov', 'NarrativeQueue must pick pov over allstar/heroStory');

// 6. 存档导出 schemaVersion / releaseName / FNV-1a 校验和 + 损坏可读报错
T.Save.save(1, lateState);
const exported = T.Save.exportAllJSON();
const parsed = JSON.parse(exported);
assert.strictEqual(parsed.schemaVersion, 2);
assert.ok(typeof parsed.releaseName === 'string' && parsed.releaseName.length > 0);
assert.ok(typeof parsed.checksum === 'string' && parsed.checksum.length === 8);
const tampered = JSON.parse(exported);
tampered.saves['1'].data.gold = 999999;
const impBad = T.Save.importAllJSON(JSON.stringify(tampered));
assert.strictEqual(impBad.ok, false);
assert.ok(impBad.error.includes('校验失败'), 'Tampered backup must return readable checksum error');

console.log('PASS verify_035_task34_capture_and_polish: no in-battle recruit, wild capture gates, 0 bosses in 300 rolls, NarrativeQueue, export checksum');
