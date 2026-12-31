'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const timers = new Map(), requests = [], plays = [];
let serial = 0, canvases = 0;
function schedule(fn) { timers.set(++serial, fn); return serial; }
function cancel(id) { timers.delete(id); }
const env = vm.createContext({
  console, location: { protocol: 'file:' }, addEventListener() {},
  setTimeout: schedule, setInterval: schedule, clearTimeout: cancel, clearInterval: cancel,
  Image: class { set src(url) { this.url = url; requests.push(this); } },
  Audio: class {
    play() {
      this.paused = false;
      return { then(ok) { return { catch(fail) { plays.push({ ok, fail }); } }; } };
    }
    pause() { this.paused = true; }
  },
});
env.window = env;
for (const name of ['config', 'data/generals', 'data/maps', 'data/prologue_ch0', 'engine/journey', 'data/trigger_dialogues',
  'engine/assets', 'engine/sprite_anim_6f', 'engine/audio', 'engine/save', 'scenes/main']) {
  const file = path.join(root, 'src', name + '.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), env, { filename: file });
}
const T = env.TSG, A = T.Assets, S = T.SpriteAnim6F, G = T.Game;
assert.equal(new Set(S.ALL_IDS).size, S.ALL_IDS.length);
for (const id of S.ALL_IDS) {
  const png = fs.readFileSync(path.join(root, S.getSheetPath(id)));
  assert.equal(png.readUInt32BE(16), S.SHEET_W, id);
  assert.equal(png.readUInt32BE(20), S.FRAME_H, id);
}
assert.equal(S.getSheetPath('unknown', 'constructor'), null);
assert.equal(S.getFrameRect(S.HERO_IDS[0], 'constructor').sx, 0);
assert.equal(A.get('battle', 42), null);
assert.equal(A.hasAgePortraitVariant('constructor'), false);
assert.equal(A.hasAgePortraitVariant('__proto__'), false);
G.state = {};
let age = 34;
T.OfficerAge = { getAge() { return age; } };
assert.equal(A.resolveAgePortraitId('liu_bei'), 'liubei_young');
age = 55;
assert.equal(A.resolveAgePortraitId('liubei'), 'liubei_old');
assert.equal(A.resolveAgePortraitId('liubei', { noAgeVariant: true }), 'liubei');
assert.equal(A.resolveAgePortraitId('huangzhong', { ageStage: 'old' }), 'huangzhong');
age = -1;
assert.equal(A.resolveAgePortraitId('liubei'), 'liubei');
let variants = 0;
for (const id of Object.keys(A.MANIFEST.portraits)) {
  for (const stage of ['young', 'old']) {
    if (!A.hasAgePortraitVariant(id, stage)) continue;
    const key = A.resolveAgePortraitId(id, { ageStage: stage });
    assert.ok(fs.existsSync(path.join(root, 'assets/portraits', key + '.jpg')), key);
    variants++;
  }
}
assert.equal(variants, 40);
env.document = { createElement() { canvases++; return { getContext() { return null; } }; } };
let done = 0;
A.get('portraits', 'liu_bei');
A._enqueueAssets([{ kind: 'portrait', key: 'liubei', src: A.MANIFEST.portraits.liubei }], () => done++);
assert.equal(done, 0);
assert.equal(requests.length, 1);
assert.equal(requests[0].url, 'assets/portraits/liubei.jpg');
Object.assign(requests[0], { complete: true, naturalWidth: 144, naturalHeight: 144 }).onload();
assert.equal(done, 1);
assert.equal(A.getPixelizedPortrait('liubei'), requests[0]);
assert.equal(canvases, 0);

const bank = T.Data.TriggerDialogues;
const unit = id => ({ id, soldiers: 1 });
for (const entry of bank.enemyEncounter.concat(bank.partySynergy)) {
  const [a, b] = entry.pair.map(unit);
  const duel = bank.enemyEncounter.includes(entry);
  const state = { seenTriggerDialogues: [] };
  const hit = T.findTriggerDialogueForBattle(duel ? [b] : [a,b], duel ? [a] : [], state);
  assert.ok(hit && hit.beats.length, entry.id);
  assert.equal(JSON.parse(JSON.stringify(state)).seenTriggerDialogues[hit.id], true);
}
const first = bank.enemyEncounter[0], [a,b] = first.pair.map(unit);
bank.enemyEncounter.unshift({ ...first, id: 'bad', lines: [null] });
const state = {};
assert.equal(T.findTriggerDialogueForBattle([a], [b], state).id, first.id);
assert.equal(state.seenTriggerDialogues.bad, undefined);
assert.equal(T.findTriggerDialogueForBattle([{ ...a, soldiers: 0 }], [b], {}), null);
assert.equal(T.Save.normalize({ party: [null] }), null);
assert.equal(T.Save.normalize({ reserves: 'broken' }), null);
assert.equal(T.Save.normalize([]), null);

const questState = { gold: 0, chapterIdx: 0, party: [], journey: { ledger: { 0: {} }, reports: {} } };
for (const quest of T.VILLAGE_QUESTS) {
  assert.ok(T.PrologueCh0.completeVillageQuest(questState, quest.id).ok);
  assert.ok(T.PrologueCh0.completeVillageQuest(questState, quest.id).alreadyDone);
}
assert.equal(questState.gold, 300);
assert.equal(questState.journey.ledger[0].income, 300);
assert.ok(Array.isArray(questState.journey.reports));
const audio = T.Audio;
Object.assign(audio, { audioMode: 'hd', muted: false, bgmMuted: false, bgmVolume: 0.6 });
audio.playBGM('world');
const original = audio._hdCurrent;
audio.playBGM('town');
audio.playBGM('world');
assert.equal(audio._hdCurrent, original);
assert.ok(!audio._hdFadingEls.includes(original));
plays[0].fail(new Error('obsolete'));
assert.equal(audio._hdCurrent, original);
plays[2].ok();
audio.playEpitaph();
audio.stopBGM();
assert.equal(timers.size, 0);
assert.equal(audio._hdFadingEls.length, 0);

const obsolete = () => assert.fail('old session callback');
T.WorldScene = { stepsSinceBattle: 12, afterDialog: obsolete, statusSwapIdx: 3 };
T.Battle = { active: true, state: {}, onFinish: obsolete, roundQueue: [{}] };
T.CutscenePlayer = { active: true, stateRef: {}, onComplete: obsolete };
Object.assign(G, { afterStoryEpitaph: obsolete, afterBanter: obsolete, interludeAfterFn: obsolete,
  transition: { fn: obsolete }, stageHeld: {} });
G.loadState({ party: [a] });
assert.equal(T.Battle.roundQueue.length, 0);
assert.equal(T.WorldScene.stepsSinceBattle, 0);
assert.equal(T.WorldScene.afterDialog, null);
assert.equal(T.WorldScene.statusSwapIdx, null);
for (const v of [T.Battle.state, T.Battle.onFinish, T.CutscenePlayer.stateRef, T.CutscenePlayer.onComplete,
  G.afterStoryEpitaph, G.afterBanter, G.interludeAfterFn, G.stageHeld]) assert.equal(v, null);
console.log('PASS runtime edges', S.ALL_IDS.length, 'sheets,', variants, 'age variants');
