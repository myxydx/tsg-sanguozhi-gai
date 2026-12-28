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
  'src/data/maps.js',
  'src/data/story.js',
  'src/data/story_assets.js',
  'src/engine/story_state.js',
  'src/data/act1_events.js',
  'src/data/act2_events.js',
  'src/data/act3_events.js',
  'src/data/act4_events.js',
  'src/engine/story_flow.js',
  'src/data/story_cutscenes_full.js',
  'src/engine/cutscene_player.js',
  'src/engine/director_lab.js',
  'src/data/major_events_directing.js',
  'src/engine/event_stage.js',
  'src/data/sub_bosses_32.js',
  'src/engine/front.js',
  'src/engine/save.js',
];
for (const rel of loadFiles) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sandbox, { filename: rel });
}
const T = sandbox.TSG;

// 1. Mirror script exists
const mirrorPath = path.join(ROOT, 'docs', 'TASK25_REMAINING_25_DIRECTING_SCRIPT.md');
assert(fs.existsSync(mirrorPath), 'TASK25_REMAINING_25_DIRECTING_SCRIPT.md missing');
assert(fs.readFileSync(mirrorPath, 'utf8').length > 4000, 'TASK25 mirror script too short');

// 2. Full 54 fixed battles = 18 main towns + 36 sub-bosses, 100% directing coverage
const mainTownIds = Object.keys(T.TOWNS).filter((id) => {
  const t = T.TOWNS[id];
  return t && Array.isArray(t.garrison) && t.garrison.length > 0 && t.type !== 'village';
});
assert.strictEqual(mainTownIds.length, 18, 'Expected 18 main siege towns');
const coveredTowns = new Set();
for (const ev of T.MajorEvents) {
  for (const tid of ev.towns || []) coveredTowns.add(tid);
}
for (const tid of mainTownIds) {
  assert(coveredTowns.has(tid), 'Main town missing MajorEvents directing: ' + tid);
}

assert.strictEqual(T.SUB_BOSSES.length, 36, 'Expected 36 fixed sub-bosses');
const task25Keys = [
  'baima', 'yanjin', 'bowang', 'xinye_outpost', 'changban', 'fankou', 'huarong',
  'lingling', 'guiyang', 'changsha', 'fushui', 'luocheng', 'maicheng_breakout',
  'dangqu', 'dingjun', 'wuxia_zigui', 'xiaoting_outpost', 'yiling',
  'jieting', 'chencang', 'mumen', 'taoxi', 'tongguan', 'xiling', 'shitou',
];
assert.strictEqual(task25Keys.length, 25, 'Expected 25 TASK-25 keys');

// 3. Every one of the 36 sub-bosses has CampaignDirecting + openingCue + postBattleBeats; all 25 TASK-25 scenes have all 4 beats
for (const n of T.SUB_BOSSES) {
  const dir = T.CampaignDirecting[n.id];
  assert(dir, 'Missing CampaignDirecting entry for ' + n.key + ' (' + n.id + ')');
  assert(n.openingCue && Array.isArray(n.openingCue.lines) && n.openingCue.lines.length > 0, 'Missing openingCue: ' + n.key);
  assert(n.postBattleBeats && Array.isArray(n.postBattleBeats.lines) && n.postBattleBeats.lines.length > 0, 'Missing postBattleBeats: ' + n.key);
  if (task25Keys.includes(n.key)) {
    assert(n.prelude && Array.isArray(n.prelude.lines) && n.prelude.lines.length > 0, 'Missing prelude: ' + n.key);
    assert(n.midBattleCue && Array.isArray(n.midBattleCue.lines) && n.midBattleCue.lines.length > 0, 'Missing midBattleCue: ' + n.key);
  }
}

// 4. Run all 25 new scenes through Front.options & EventStage.campaign + dead_* / inParty fallback check
const aliveState = {
  chapterIdx: 5,
  party: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'].map((id) => T.createGeneral(id, 20)),
  reserves: [T.createGeneral('huangzhong', 20), { id: 'pangtong', name: '庞统', lv: 20, soldiers: 500, maxSoldiers: 500 }, T.createGeneral('jiangwei', 20)],
  townOwners: {},
  storyState: { flags: {} },
};

const deadState = {
  chapterIdx: 8,
  party: [T.createGeneral('jianyon', 25)],
  reserves: [],
  townOwners: {},
  storyState: {
    flags: {
      dead_guan_yu: true,
      dead_zhang_fei: true,
      dead_zhuge_liang: true,
      dead_pang_tong: true,
      dead_zhao_yun: true,
      dead_liu_bei: true,
      dead_guan_ping: true,
      dead_huang_zhong: true,
      dead_ma_chao: true,
      dead_wang_ping: true,
      dead_li_hui: true,
      a2_e10_baidi_entrust_done: true,
    },
  },
};
const forbiddenDeadSpeakers = ['关羽', '张飞', '诸葛亮', '庞统', '赵云', '刘备', '关平', '黄忠', '马超', '王平', '李恢'];

for (const key of task25Keys) {
  const n = T.SUB_BOSSES.find((x) => x.key === key);
  assert(n, 'Missing TASK-25 sub-boss key: ' + key);

  // Alive flow
  const opts = T.Front.options(n, aliveState);
  assert(Array.isArray(opts.openDialogue) && opts.openDialogue.length > 0, 'Empty openDialogue: ' + key);
  for (const beat of [n.prelude, n.midBattleCue, n.postBattleBeats]) {
    T.EventStage.skip();
    T.EventStage.campaign(aliveState, n, beat);
    assert(T.EventStage.current, 'No EventStage shot queued for ' + key);
    let safety = 0;
    while (T.EventStage.current && safety++ < 20) {
      T.EventStage.update(5);
    }
    assert(!T.EventStage.current, 'EventStage failed to drain for ' + key);
  }

  // Dead/absent fallback flow
  for (const beat of [n.prelude, n.openingCue, n.midBattleCue, n.postBattleBeats]) {
    const lines = T.Front.dialogue(deadState, beat, n);
    assert(lines.length > 0, 'Fallback dialogue empty for ' + key);
    for (const l of lines) {
      assert(l.text && l.text.trim().length > 0, 'Empty fallback text for ' + key);
      if (!n.enemyNames.includes(l.speaker)) {
        assert(!forbiddenDeadSpeakers.includes(l.speaker), 'Deceased speaker leaked (' + l.speaker + ') in ' + key);
      }
    }
  }
}

// 5. Maicheng & Yiling: holdTurns, 600ms silence -> bgm_epitaph, no victory/levelUp SFX, unique settle, checkpoints
const sfxCalls = [];
let epitaphCalls = 0;
let worldEnterSilent = [];
let checkpoints = [];
T.Audio = {
  muted: false,
  sfxMuted: false,
  sfxVolume: 1,
  bgmName: 'battle',
  playSFX(name) { sfxCalls.push(name); },
  playBGM(name) { this.bgmName = name; },
  stopBGM() {},
  playEpitaph() { epitaphCalls++; this.bgmName = 'epitaph'; },
  noiseSweep() {},
  playTaiko() {},
  sweepTone() {},
  tone() {},
};
T.WorldScene = {
  enter(s, silent) { worldEnterSilent.push(!!silent); },
  say() {},
};

const maicheng = T.SUB_BOSSES.find((x) => x.key === 'maicheng_breakout');
const yiling = T.SUB_BOSSES.find((x) => x.key === 'yiling');
assert.strictEqual(maicheng.holdTurns, 4, 'Maicheng holdTurns must be 4');
assert.strictEqual(yiling.holdTurns, 4, 'Yiling holdTurns must be 4');

// Verify Yiling midBattleCue title & fire FX
T.EventStage.skip();
T.EventStage.campaign(aliveState, yiling, yiling.midBattleCue);
assert.strictEqual(T.EventStage.current.title, '暑夏连营烈焰');
assert.strictEqual(T.EventStage.current.fx, 'fire');
T.EventStage.skip();

// Test Maicheng finish + 600ms silence + dead_guan_yu + A2_E08 + idempotency
const mState = {
  chapterIdx: 5,
  party: [T.createGeneral('liubei', 20), T.createGeneral('guanyu', 20)],
  reserves: [],
  townOwners: {},
  storyState: { flags: {} },
};
const fakeGame = {
  state: mState,
  scene: 'battle',
  syncWorldBGM() {},
  runStoryCheckpoint(evId, town, flag, cb) { checkpoints.push(evId); if (cb) cb(); },
};
assert.strictEqual(T.Front.finish(fakeGame, { won: false, subBoss: maicheng }), true);
assert.strictEqual(mState.storyState.flags.won_maicheng_breakout, true);
assert.strictEqual(mState.storyState.flags.dead_guan_yu, true);
assert.strictEqual(worldEnterSilent[0], true, 'Maicheng must enter world silently');
assert.strictEqual(epitaphCalls, 1, 'Maicheng must invoke playEpitaph');
assert.strictEqual(T.EventStage.current.music, 'silence', 'Maicheng postBattle must start with 600ms silence');
assert.strictEqual(T.EventStage.current.duration, 0.6);
assert.strictEqual(checkpoints[0], 'A2_E08');
assert.strictEqual(sfxCalls.includes('victory'), false, 'Maicheng must not play victory SFX');
T.EventStage.skip();
// Idempotent second finish
assert.strictEqual(T.Front.finish(fakeGame, { won: false, subBoss: maicheng }), true);
assert.strictEqual(checkpoints.length, 1, 'Maicheng finish must be idempotent');

// Test Yiling finish + 600ms silence + yiling_settled + A2_E10 + idempotency
const yState = {
  chapterIdx: 6,
  party: [T.createGeneral('liubei', 22), T.createGeneral('zhaoyun', 22)],
  reserves: [],
  townOwners: {},
  storyState: { flags: { dead_guan_yu: true, dead_zhang_fei: true } },
};
fakeGame.state = yState;
assert.strictEqual(T.Front.finish(fakeGame, { won: false, subBoss: yiling }), true);
assert.strictEqual(yState.storyState.flags.won_yiling, true);
assert.strictEqual(yState.storyState.flags.yiling_settled, true);
assert.strictEqual(worldEnterSilent[1], true, 'Yiling must enter world silently');
assert.strictEqual(epitaphCalls, 2, 'Yiling must invoke playEpitaph');
assert.strictEqual(T.EventStage.current.music, 'silence', 'Yiling postBattle must start with 600ms silence');
assert.strictEqual(T.EventStage.current.duration, 0.6);
assert.strictEqual(checkpoints[1], 'A2_E10');
T.EventStage.skip();
assert.strictEqual(T.Front.finish(fakeGame, { won: false, subBoss: yiling }), true);
assert.strictEqual(checkpoints.length, 2, 'Yiling finish must be idempotent');

// 6. Skip-key release protection (stageHeld)
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/scenes/main.js'), 'utf8'), sandbox, { filename: 'src/scenes/main.js' });
let battleKeys = 0;
T.Battle = { handleKey() { battleKeys++; } };
T.Game.scene = 'battle';
T.EventStage.campaign(aliveState, yiling, yiling.prelude);
assert(T.EventStage.current);
T.Game.stageHeld = 'Enter';
T.Game.handleKey('confirm');
assert.strictEqual(battleKeys, 0, 'Held skip key must not unlock battle input');
T.EventStage.skip();
T.Game.stageHeld = null;
T.Game.handleKey('confirm');
assert.strictEqual(battleKeys, 1, 'Released confirm key should reach Battle.handleKey');

// 7. FORBIDDEN_API check in src/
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
assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false, 'package.json forbidden');
assert.strictEqual(fs.existsSync(path.join(ROOT, 'node_modules')), false, 'node_modules forbidden');

console.log('PASS verify_029_full_54_directing: 54/54 coverage (18 towns + 36 sub-bosses), 25 new scenes, Maicheng/Yiling epitaph & silence, dead_* fallback, skip-key guard, FORBIDDEN_API=0');
