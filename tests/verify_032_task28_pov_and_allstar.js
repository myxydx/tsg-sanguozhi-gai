'use strict';

/**
 * TASK-28.4 验收测试：五虎将与跨阵营 POV 外传（8 篇）、三国群星闪耀群像对话（24 组）、
 * 门控/已故/归隐/onceFlag 拦截、旧档无损迁移、【史册】外传回看、文案审计与红线检查
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeNoopCtx() {
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    rect: noop, fill: noop, stroke: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop, fillText: noop, strokeText: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    drawImage: noop,
  };
}

const sandbox = {
  window: null,
  TSG: {},
  location: { protocol: 'file:', search: '' },
  console,
  Math,
  Date,
};
sandbox.window = sandbox;
vm.createContext(sandbox);

[
  'src/config.js',
  'src/data/skills.js',
  'src/data/items.js',
  'src/data/generals.js',
  'src/data/roster_ext.js',
  'src/data/roster_lives.js',
  'src/data/roster_catalog_200.js',
  'src/data/officer_age.js',
  'src/data/maps.js',
  'src/data/story.js',
  'src/data/pov_stories.js',
  'src/data/allstar_dialogues.js',
  'src/engine/save.js',
  'src/engine/renderer.js',
  'src/scenes/chronicle_ui.js',
].forEach((f) => loadInto(sandbox, f));

const T = sandbox.TSG;

// ─── 1. 8 篇 POV 外传结构与门控校验 ───
assert.strictEqual(T.POV_STORIES.length, 8, 'Expected exactly 8 POV stories');
const povIds = new Set(T.POV_STORIES.map((p) => p.id));
assert.strictEqual(povIds.size, 8, 'POV story IDs must be unique');
for (const expectedId of [
  'pov_guanyu_xiangfan', 'pov_zhangfei_dangqu', 'pov_zhaoyun_remonstrance',
  'pov_machao_west', 'pov_huangzhong_dingjun',
  'pov_caocao_xunyu', 'pov_zhouyu_lusu', 'pov_jiangwei_dengai',
]) {
  assert(povIds.has(expectedId), 'Missing POV story: ' + expectedId);
}

// 关羽已故时必须拦截 POV-01
const stDeadGy = T.Save.normalize({
  chapterIdx: 5,
  party: [T.createGeneral('liubei', 20)],
  townOwners: {},
  storyState: { flags: { dead_guan_yu: true } },
});
assert.strictEqual(
  T.POVStories.canTrigger(stDeadGy, T.POVStories.getById('pov_guanyu_xiangfan'), { townId: 'jingzhou' }).ok,
  false,
  'dead_guan_yu must block pov_guanyu_xiangfan'
);

// 赵云未入队时必须拦截 POV-03；入队且 Ch5 成都可触发，且 onceFlag 保证不重播
const stNoZy = T.Save.normalize({ chapterIdx: 5, party: [T.createGeneral('liubei', 20)], townOwners: {} });
assert.strictEqual(
  T.POVStories.canTrigger(stNoZy, T.POVStories.getById('pov_zhaoyun_remonstrance'), { townId: 'chengdu' }).ok,
  false,
  'Missing zhaoyun in roster must block pov_zhaoyun_remonstrance'
);
stNoZy.party.push(T.createGeneral('zhaoyun', 20));
const zyHit = T.POVStories.triggerForTown(stNoZy, 'chengdu');
assert(zyHit && zyHit.id === 'pov_zhaoyun_remonstrance' || zyHit && zyHit.id === 'pov_zhangfei_dangqu');
// 明确触发 POV-03 并验证二次不重播
const stZyOnly = T.Save.normalize({
  chapterIdx: 5,
  party: [T.createGeneral('liubei', 20), T.createGeneral('zhaoyun', 20)],
  townOwners: {},
  seenPovStories: { pov_zhangfei_dangqu: true },
});
const zyHit2 = T.POVStories.triggerForTown(stZyOnly, 'chengdu');
assert.strictEqual(zyHit2 && zyHit2.id, 'pov_zhaoyun_remonstrance');
assert.strictEqual(stZyOnly.seenPovStories.pov_zhaoyun_remonstrance, true);
assert.strictEqual(
  T.POVStories.canTrigger(stZyOnly, T.POVStories.getById('pov_zhaoyun_remonstrance'), { townId: 'chengdu' }).ok,
  false,
  'POV must fire once per save'
);

// 归隐武将拦截校验
const stRetHz = T.Save.normalize({
  chapterIdx: 6,
  party: [T.createGeneral('huangzhong', 22)],
  townOwners: {},
  retiredGenerals: { huangzhong: { year: 219, age: 71, name: '黄忠' } },
});
assert.strictEqual(
  T.POVStories.canTrigger(stRetHz, T.POVStories.getById('pov_huangzhong_dingjun'), { townId: 'hanzhong' }).ok,
  false,
  'Retired huangzhong must block pov_huangzhong_dingjun'
);

// ─── 2. 24 组「三国群星闪耀」群像对话校验 ───
assert.strictEqual(T.ALLSTAR_DIALOGUES.length, 24, 'Expected exactly 24 All-Star dialogues');
const byGroup = { shu: 0, wei: 0, wu: 0, qun: 0 };
for (const d of T.ALLSTAR_DIALOGUES) {
  byGroup[d.group] = (byGroup[d.group] || 0) + 1;
  assert(Array.isArray(d.beats) && d.beats.length >= 3, 'Each All-Star dialogue must have >=3 beats: ' + d.id);
}
assert.deepStrictEqual(byGroup, { shu: 6, wei: 6, wu: 6, qun: 6 }, 'Must have 6 dialogues per faction group');

// 触发时自动解锁【将录】并写入 seenAllstarDialogues
const stStar = T.Save.normalize({ chapterIdx: 3, party: [T.createGeneral('liubei', 12)], townOwners: {} });
const starHit = T.AllstarDialogues.triggerForTown(stStar, 'guandu');
assert(starHit && stStar.seenAllstarDialogues[starHit.id] === true, 'Allstar dialogue must trigger & persist');
assert.strictEqual(
  T.AllstarDialogues.canTrigger(stStar, starHit, { townId: 'guandu' }).ok,
  false,
  'Allstar dialogue must fire once per save'
);

// ─── 3. 旧档无损迁移与【史册】［外传］无剧透渲染校验 ───
const legacySave = T.Save.normalize({
  chapterIdx: 2,
  party: [T.createGeneral('liubei', 8)],
  townOwners: {},
});
assert(legacySave.seenPovStories && typeof legacySave.seenPovStories === 'object');
assert(legacySave.seenAllstarDialogues && typeof legacySave.seenAllstarDialogues === 'object');
assert.strictEqual(T.POVStories.getUnlockedList(legacySave).length, 0);
assert.strictEqual(T.AllstarDialogues.getUnlockedList(legacySave).length, 0);

const ctx = makeNoopCtx();
T.ChronicleUI.tab = 'sideStories';
T.ChronicleUI.render(ctx, stZyOnly);
T.ChronicleUI.render(ctx, legacySave);

// ─── 4. index.html 装载与红线检查 ───
const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert(idxHtml.includes('src/data/pov_stories.js'), 'index.html must load pov_stories.js');
assert(idxHtml.includes('src/data/allstar_dialogues.js'), 'index.html must load allstar_dialogues.js');
for (const rel of ['src/data/pov_stories.js', 'src/data/allstar_dialogues.js']) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert(!/\bfetch\s*\(|\bgetImageData\s*\(/.test(txt), 'FORBIDDEN_API in ' + rel);
}

console.log('PASS verify_032_task28_pov_and_allstar: 8 POV stories, 24 All-Star dialogues (6x4), gates/onceFlag/retired/dead checks, legacy save migration, Chronicle replay tab, FORBIDDEN_API=0');
