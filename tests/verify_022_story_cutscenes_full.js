/*
 * verify_022_story_cutscenes_full.js
 * 全量剧情演出剧本（docs/STORY_CUTSCENES_FULL.json）与 CutscenePlayer 门控/镜头/战斗衔接/结局分流验证
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const ctx = {
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, RegExp, Error,
    setTimeout, clearTimeout, setInterval, clearInterval,
    localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    navigator: { userAgent: 'node' },
    document: { body: { appendChild() {} }, createElement() { return { style: {}, appendChild() {}, addEventListener() {}, focus() {} }; }, getElementById() { return null; } },
    window: null,
  };
  ctx.window = ctx;
  ctx.TSG = {};
  ctx.TSG_ASSET_VERSION = '1.0.20';

  const scripts = [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/engine/story_state.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/data/story_cutscenes_full.js',
    'src/engine/cutscene_player.js',
    'src/engine/save.js',
    'src/engine/buffs.js',
    'src/engine/renderer.js',
    'src/engine/battle.js',
    'src/scenes/world.js',
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  ctx.TSG.Audio = { playSFX() {}, playBGM() {}, setTempoScale() {}, updateIntensity() {} };
  ctx.TSG.Game = {
    scene: 'world',
    state: null,
    _lastBattle: null,
    toast() {},
    startBattle(foes, opts) {
      this._lastBattle = { foes, opts };
      ctx.TSG.Battle.start(this.state, foes, opts || {}, () => {});
    },
  };
  return ctx;
}

function makeTracingCtx() {
  const texts = [];
  return {
    _texts: texts,
    save() {}, restore() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fill() {},
    arc() {}, translate() {}, scale() {},
    fillText(t) { texts.push(String(t)); },
    strokeText() {},
    measureText(t) { return { width: String(t).length * 10 }; },
    globalAlpha: 1, font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'top',
  };
}

function makeState(TSG, extra) {
  return TSG.Save.normalize(Object.assign({
    factionId: 'shu',
    difficulty: 'normal',
    party: [TSG.createGeneral('liubei', 1)],
    reserves: [],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
    gold: 500,
    sp: 50,
    chapterIdx: 0,
    recruitedBrothers: { zhangfei: false, guanyu: false, oathDone: false },
  }, extra || {}));
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  [PASS] ' + name);
}

console.log('=== verify_022_story_cutscenes_full ===');
const ctx = createHarness();
const TSG = ctx.TSG;
const CP = TSG.CutscenePlayer;

test('1. docs/STORY_CUTSCENES_FULL.json matches JS wrapper verbatim', () => {
  const jsonObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/STORY_CUTSCENES_FULL.json'), 'utf8'));
  assert.deepStrictEqual(JSON.stringify(TSG.STORY_CUTSCENES_FULL), JSON.stringify(jsonObj));
  assert.strictEqual(jsonObj.meta.style_rules.no_event_banner, true);
  assert.strictEqual(jsonObj.scenes.length, 12);
  assert.strictEqual(jsonObj.scenes[0].id, 'EV_01');
  assert.strictEqual(jsonObj.scenes[11].id, 'EV_12');
});

test('2. Player renders speaker + text & camera presets with ZERO banner text', () => {
  const st = makeState(TSG);
  const drawCtx = makeTracingCtx();
  assert.strictEqual(CP.playScene('EV_01', st), true);
  assert.strictEqual(CP.camera, 'wide_city');
  CP.render(drawCtx, 960, 640, TSG.Renderer);
  assert.ok(drawCtx._texts.some(t => t.includes('中平元年')));
  assert.strictEqual(drawCtx._texts.some(t => /剧情事件|EV_01|ACT_1/.test(t)), false, 'must NOT render event banner');

  CP.advance();
  CP.update(0.1);
  assert.strictEqual(CP.camera, 'mid_left');
  drawCtx._texts.length = 0;
  CP.render(drawCtx, 960, 640, TSG.Renderer);
  assert.ok(drawCtx._texts.some(t => t.includes('邹靖')));
  assert.strictEqual(drawCtx._texts.some(t => /剧情事件|EV_01|ACT_1/.test(t)), false);

  CP.advance();
  assert.strictEqual(CP.camera, 'mid_right');
  CP.advance(); // complete EV_01
  assert.strictEqual(CP.isActive(), false);
  assert.strictEqual(st.storyState.flags.ev_01_done, true);
  // 禁止重复触发
  assert.strictEqual(CP.canTriggerScene('EV_01', st).ok, false);
});

test('3. EV_02 strictly requires BOTH recruited_guanyu && recruited_zhangfei & locks reuse', () => {
  const st0 = makeState(TSG);
  assert.strictEqual(CP.canTriggerScene('EV_02', st0).ok, false);

  const stGyOnly = makeState(TSG, {
    party: [TSG.createGeneral('liubei', 1), TSG.createGeneral('guanyu', 1)],
    recruitedBrothers: { zhangfei: false, guanyu: true, oathDone: false },
  });
  assert.strictEqual(CP.canTriggerScene('EV_02', stGyOnly).ok, false, 'guanyu alone must NOT unlock EV_02');

  const stZfOnly = makeState(TSG, {
    party: [TSG.createGeneral('liubei', 1), TSG.createGeneral('zhangfei', 1)],
    recruitedBrothers: { zhangfei: true, guanyu: false, oathDone: false },
  });
  assert.strictEqual(CP.canTriggerScene('EV_02', stZfOnly).ok, false, 'zhangfei alone must NOT unlock EV_02');

  const stBoth = makeState(TSG, {
    party: [TSG.createGeneral('liubei', 1), TSG.createGeneral('guanyu', 1), TSG.createGeneral('zhangfei', 1)],
    recruitedBrothers: { zhangfei: true, guanyu: true, oathDone: false },
  });
  assert.strictEqual(CP.canTriggerScene('EV_02', stBoth).ok, true);
  assert.strictEqual(CP.playScene('EV_02', stBoth), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(stBoth.storyState.flags.ev_02_done, true);
  assert.strictEqual(stBoth.storyState.flags.oath_completed, true);
  assert.strictEqual(stBoth.recruitedBrothers.oathDone, true);
  assert.strictEqual(CP.canTriggerScene('EV_02', stBoth).ok, false, 'EV_02 must not replay');
});

test('4. EV_03 completion strictly BLOCKS jumping to EV_08 (allows EV_04)', () => {
  const st = makeState(TSG, {
    party: [TSG.createGeneral('liubei', 5), TSG.createGeneral('guanyu', 5), TSG.createGeneral('zhangfei', 5)],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', qingfeng: 'shu' },
    recruitedBrothers: { zhangfei: true, guanyu: true, oathDone: true },
  });
  TSG.Game.state = st;
  let handoffOpts = null;
  assert.strictEqual(CP.playScene('EV_03', st, {
    onBattleHandoff(opts) { handoffOpts = opts; },
  }), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(st.storyState.flags.ev_03_done, true);
  assert.strictEqual(st.storyState.flags.act_1_cleared, true);
  assert.ok(handoffOpts && handoffOpts.openDialogue.length === 1);
  assert.strictEqual(handoffOpts.openDialogueMeta.battleHandoff, 'BAT_ZHANGJIAO_FINAL');

  // 严禁从 EV_03 结束直接跳到 EV_08
  assert.strictEqual(CP.canTriggerScene('EV_08', st).ok, false, 'EV_03 done must NOT allow jumping to EV_08');
  assert.strictEqual(CP.canTriggerScene('EV_04', st).ok, true, 'EV_03 done allows EV_04');
});

test('5. EV_05 (BAT_HUAXIONG) hands off final beat as Battle openDialogue', () => {
  const st = makeState(TSG, {
    party: [TSG.createGeneral('liubei', 8), TSG.createGeneral('guanyu', 8), TSG.createGeneral('zhangfei', 8)],
    chapterIdx: 1,
    storyState: { flags: { act_2_start: true, reached_sishui: true } },
  });
  TSG.Game.state = st;
  const sishuiTown = TSG.TOWNS.sishui;
  const foes = sishuiTown.garrison.map(e => TSG.createGeneral(e.id, e.lv));
  let started = false;
  CP.tryPlayBeforeSiege(sishuiTown, st, (handoffOpts) => {
    started = true;
    TSG.Game.startBattle(foes, Object.assign({ isSiege: true, townId: 'sishui', bgType: 'siege', sceneSource: 'siege' }, handoffOpts));
  });
  assert.strictEqual(CP.isActive(), true, 'EV_05 should start before sishui siege');
  // EV_05 has 6 beats (0..5); advancing 5 times lands handoff at beat 5
  while (CP.isActive()) CP.advance();
  assert.strictEqual(started, true, 'battle handoff callback must fire');
  assert.strictEqual(st.storyState.flags.ev_05_done, true);
  assert.strictEqual(TSG.Battle.phase, 'openDialogue');
  assert.strictEqual(TSG.Battle.townId, 'sishui');
  assert.strictEqual(TSG.Battle.openDialogueQueue[0].speaker, '华雄');
  assert.strictEqual(TSG.Battle.openDialogueQueue[0].text, '又是无名之辈——受死！');
});

test('6. EV_10 ending router splits strictly to EV_12 (if_score_met) or EV_11 (historical)', () => {
  // Branch A: if_score_met = true -> EV_12 only
  const stIf = makeState(TSG, {
    storyState: { flags: { ev_10_done: true, if_score_met: true } },
  });
  assert.strictEqual(CP.resolveEndingScene(stIf), 'EV_12');
  assert.strictEqual(CP.canTriggerScene('EV_11', stIf).ok, false, 'if_score_met must block EV_11');
  assert.strictEqual(CP.canTriggerScene('EV_12', stIf).ok, true);
  assert.strictEqual(CP.playEndingIfReady(stIf), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(stIf.storyState.flags.ev_12_done, true);
  assert.strictEqual(stIf.storyState.flags.ending_reached, true);
  assert.strictEqual(CP.resolveEndingScene(stIf), null, 'ending must not replay');

  // Branch B: if_score_met = false -> EV_11 only
  const stHist = makeState(TSG, {
    storyState: { flags: { ev_10_done: true, if_score_met: false } },
  });
  assert.strictEqual(CP.resolveEndingScene(stHist), 'EV_11');
  assert.strictEqual(CP.canTriggerScene('EV_12', stHist).ok, false, 'low if score must block EV_12');
  assert.strictEqual(CP.canTriggerScene('EV_11', stHist).ok, true);
  assert.strictEqual(CP.playEndingIfReady(stHist), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(stHist.storyState.flags.ev_11_done, true);
  assert.strictEqual(stHist.storyState.flags.ending_reached, true);
  assert.strictEqual(CP.resolveEndingScene(stHist), null);
});

console.log(`\nALL PASSED: ${passed}/6`);
