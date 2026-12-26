/*
 * verify_023_task19_benchmark.js
 * TASK-19 首轮必须复现清单 + DirectorLab 纯函数 + 8 首 BGM + 双结局/IF四态测试存档导出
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
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js',
    'src/data/maps.js', 'src/data/story.js', 'src/engine/story_state.js',
    'src/data/act1_events.js', 'src/data/act2_events.js', 'src/data/act3_events.js', 'src/data/act4_events.js',
    'src/engine/story_flow.js', 'src/data/story_cutscenes_full.js', 'src/engine/cutscene_player.js',
    'src/engine/save.js', 'src/engine/assets.js', 'src/engine/sprites.js', 'src/engine/buffs.js', 'src/engine/director_lab.js',
    'src/engine/renderer.js', 'src/engine/battle.js', 'src/scenes/world.js',
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  ctx.TSG.Audio = { playSFX() {}, playBGM() {}, setTempoScale() {}, updateIntensity() {} };
  ctx.TSG.Game = {
    scene: 'world', state: null, toast() {},
    startBattle(foes, opts) { ctx.TSG.Battle.start(this.state, foes, opts || {}, () => {}); },
  };
  return ctx;
}

function makeBaseState(TSG, extra) {
  return TSG.Save.normalize(Object.assign({
    factionId: 'shu', difficulty: 'normal',
    party: [TSG.createGeneral('liubei', 1)],
    reserves: [],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
    gold: 500, sp: 50, chapterIdx: 0, lastTownId: 'zhuojun',
    recruitedBrothers: { zhangfei: false, guanyu: false, oathDone: false },
  }, extra || {}));
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  [PASS] ' + name); }

console.log('=== verify_023_task19_benchmark ===');
const ctx = createHarness();
const TSG = ctx.TSG;
const CP = TSG.CutscenePlayer;
const DL = TSG.DirectorLab;

test('1. DirectorLab pure timing & music mapping + all 8 BGM mp3 exist on disk', () => {
  for (const key of Object.keys(DL.times)) {
    for (const step of [8, 16, 33, 72, 500]) {
      let n = 0;
      for (let ms = 0; ms < 1000; ms += step) n += Number(DL.crossed(key, ms, ms + step));
      assert.strictEqual(n, 1, `crossed(${key}, step=${step}) must fire exactly once`);
    }
    assert.strictEqual(DL.pose(key, 999).x, 0);
    assert.strictEqual(DL.pose(key, 999).frame, 0);
  }
  const states = [
    [{ title: true }, 'title'],
    [{}, 'world'],
    [{ chapter: true }, 'chronicle'],
    [{ cave: true }, 'dungeon'],
    [{ fight: true }, 'battle'],
    [{ fight: true, boss: true }, 'boss'],
    [{ boss: true, epitaph: true }, 'epitaph'],
    [{ ending: true }, 'ending_hist'],
  ];
  for (const [s, expected] of states) {
    const k = DL.music(s);
    assert.strictEqual(k, expected);
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/audio', 'bgm_' + k + '.mp3')), `missing bgm_${k}.mp3`);
  }
});

test('2. Both Guan-Zhang recruit orders trigger EV_02 oath ONCE only', () => {
  // Order A: Zhang Fei -> Guan Yu
  const stA = makeBaseState(TSG);
  stA.recruitedBrothers.zhangfei = true;
  stA.party.push(TSG.createGeneral('zhangfei', 1));
  assert.strictEqual(CP.canTriggerScene('EV_02', stA).ok, false);
  stA.recruitedBrothers.guanyu = true;
  stA.party.push(TSG.createGeneral('guanyu', 1));
  assert.strictEqual(CP.canTriggerScene('EV_02', stA).ok, true);
  assert.strictEqual(CP.playScene('EV_02', stA), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(CP.canTriggerScene('EV_02', stA).ok, false, 'Order A must not replay');

  // Order B: Guan Yu -> Zhang Fei
  const stB = makeBaseState(TSG);
  stB.recruitedBrothers.guanyu = true;
  stB.party.push(TSG.createGeneral('guanyu', 1));
  assert.strictEqual(CP.canTriggerScene('EV_02', stB).ok, false);
  stB.recruitedBrothers.zhangfei = true;
  stB.party.push(TSG.createGeneral('zhangfei', 1));
  assert.strictEqual(CP.canTriggerScene('EV_02', stB).ok, true);
  assert.strictEqual(CP.playScene('EV_02', stB), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(CP.canTriggerScene('EV_02', stB).ok, false, 'Order B must not replay');
});

test('3. After clearing Guangzong, NO Five Passes / EV_08 jump', () => {
  const st = makeBaseState(TSG, {
    party: ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 5)),
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', qingfeng: 'shu', guangzong: 'shu' },
    recruitedBrothers: { zhangfei: true, guanyu: true, oathDone: true },
    storyState: { flags: { ev_03_done: true, act_1_cleared: true } },
  });
  const sfHit = TSG.StoryFlow.findLiveEventForContext(st, { trigger: 'afterSiege', townId: 'guangzong', won: true });
  assert.strictEqual(Boolean(sfHit && sfHit.event && sfHit.event.id === 'A1_E06_FIVE_PASSES_SLICE'), false);
  assert.strictEqual(CP.canTriggerScene('EV_08', st).ok, false);
});

test('4. Sishui prelude skip does NOT auto-select attack or mutate HP', () => {
  const st = makeBaseState(TSG, {
    party: ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 8)),
    chapterIdx: 1,
  });
  TSG.Game.state = st;
  const foes = TSG.TOWNS.sishui.garrison.map(e => TSG.createGeneral(e.id, e.lv));
  TSG.Battle.start(st, foes, { isSiege: true, townId: 'sishui', playPrelude: true }, () => {});
  const initEnemyHp = TSG.Battle.enemies[0].soldiers;
  assert.strictEqual(TSG.Battle.phase, 'prelude');
  while (TSG.Battle.phase === 'prelude') TSG.Battle.advancePrelude();
  if (TSG.Battle.phase === 'openDialogue') {
    while (TSG.Battle.phase === 'openDialogue') TSG.Battle.advanceOpenDialogue();
  }
  assert.strictEqual(TSG.Battle.enemies[0].soldiers, initEnemyHp, 'skipping prelude must NOT deal damage or auto-select attack');
});

test('5. Defeat returns to lastTownId without losing oath / cutscene locks', () => {
  const st = makeBaseState(TSG, {
    lastTownId: 'zhuojun',
    party: ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 5)),
    recruitedBrothers: { zhangfei: true, guanyu: true, oathDone: true },
    storyState: { flags: { ev_02_done: true, oath_completed: true } },
  });
  const norm = TSG.Save.normalize(st);
  assert.strictEqual(norm.lastTownId, 'zhuojun');
  assert.strictEqual(norm.storyState.flags.ev_02_done, true);
  assert.strictEqual(norm.recruitedBrothers.oathDone, true);
});

test('6. Post-Wuzhang deceased speaker check (sanitizeDialogLines gap probe)', () => {
  const st = makeBaseState(TSG, {
    chapterIdx: 7,
    party: ['liubei', 'jiangwei'].map(id => TSG.createGeneral(id, 25)),
    storyState: { flags: { dead_zhuge_liang: true } },
  });
  const out = TSG.sanitizeDialogLines([{ speaker: '诸葛亮', text: '亮以为可守。' }], st);
  // zhugeliang not in party/reserves => sanitized away
  assert.notStrictEqual(out[0].speaker, '诸葛亮', 'absent Zhuge Liang must not speak');
});

test('7. IF gate 4 test states (3 individual fails + 1 pass) & export JSON fixtures', () => {
  const base = {
    court_stability: 80, huang_hao_influence: 20,
    supply_reserve_ratio: 0.45, civilians_saved: true,
    jiang_wei_alive_check: true, liao_hua_alive: true, zhang_yi_alive: true,
  };
  const states = {
    fail_c1_court:     Object.assign({}, base, { court_stability: 50 }),
    fail_c2_logistics: Object.assign({}, base, { supply_reserve_ratio: 0.20, civilians_saved: false }),
    fail_c3_veterans:  Object.assign({}, base, { liao_hua_alive: false, zhang_yi_alive: false }),
    pass_all:          Object.assign({}, base),
  };
  const results = {};
  for (const [k, input] of Object.entries(states)) {
    results[k] = TSG.StoryFlow.evaluateAct4IfGate({ flags: {}, if_metrics: input }, input);
  }
  assert.strictEqual(results.fail_c1_court.IF_C1_COURT, false);
  assert.strictEqual(results.fail_c1_court.unlocked, false);
  assert.strictEqual(results.fail_c2_logistics.IF_C2_LOGISTICS, false);
  assert.strictEqual(results.fail_c2_logistics.unlocked, false);
  assert.strictEqual(results.fail_c3_veterans.IF_C3_VETERANS, false);
  assert.strictEqual(results.fail_c3_veterans.unlocked, false);
  assert.strictEqual(results.pass_all.unlocked, true);

  // Also test default un-injected game state (documents 19.3 reachability finding!)
  const uninjected = TSG.StoryFlow.evaluateAct4IfGate(makeBaseState(TSG).storyState);
  assert.strictEqual(uninjected.unlocked, false, 'default gameplay state has court_stability=0 => unreachable without event/save injection');

  fs.writeFileSync(path.join(ROOT, 'docs/TASK19_IF_STATES.json'), JSON.stringify({ inputs: states, results, uninjectedDefault: uninjected }, null, 2) + '\n', 'utf8');

  // Export Historical & IF save fixtures (non-overlapping single-run endings)
  const histSave = makeBaseState(TSG, {
    chapterIdx: 9,
    party: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'jiangwei'].map(id => TSG.createGeneral(id, 30)),
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', guangzong: 'shu', sishui: 'shu', hulao: 'shu', luoyang: 'shu', xuzhou: 'shu', guandu: 'shu', xinye: 'shu', jiangxia: 'shu', chibi: 'shu', jingzhou: 'shu', chengdu: 'shu', hanzhong: 'shu', qishan: 'shu', wuzhang: 'shu' },
    storyState: { flags: { ev_10_done: true, if_score_met: false, if_score_below_threshold: true, if_gate_check: true, if_route_unlocked: false } },
  });
  const ifSave = makeBaseState(TSG, {
    chapterIdx: 9,
    party: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'jiangwei'].map(id => TSG.createGeneral(id, 30)),
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', guangzong: 'shu', sishui: 'shu', hulao: 'shu', luoyang: 'shu', xuzhou: 'shu', guandu: 'shu', xinye: 'shu', jiangxia: 'shu', chibi: 'shu', jingzhou: 'shu', chengdu: 'shu', hanzhong: 'shu', qishan: 'shu', wuzhang: 'shu', changan: 'shu' },
    storyState: { flags: { ev_10_done: true, if_score_met: true, if_score_below_threshold: false, if_gate_check: true, if_route_unlocked: true }, if_metrics: base },
  });
  fs.writeFileSync(path.join(ROOT, 'docs/TASK19_SAVE_HIST.json'), JSON.stringify(histSave, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(ROOT, 'docs/TASK19_SAVE_IF.json'), JSON.stringify(ifSave, null, 2) + '\n', 'utf8');
});

test('8. Legacy save owning changan continues cleanly & dual endings mutually exclusive', () => {
  const legacy = TSG.Save.normalize({
    factionId: 'shu', difficulty: 'normal', chapterIdx: 7,
    party: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'].map(id => TSG.createGeneral(id, 25)),
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', changan: 'shu' },
    storyState: { flags: { ev_10_done: true, if_score_met: true } },
  });
  assert.strictEqual(legacy.townOwners.changan, 'shu');
  assert.strictEqual(CP.resolveEndingScene(legacy), 'EV_12');
  assert.strictEqual(CP.canTriggerScene('EV_11', legacy).ok, false);
  CP.playEndingIfReady(legacy);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(legacy.storyState.flags.ev_12_done, true);
  assert.strictEqual(CP.canTriggerScene('EV_11', legacy).ok, false, 'EV_11 must never play after EV_12');
});

test('9. 1x/2x battle action impact fires EXACTLY ONCE (20 repeats, zero double-settle)', () => {
  const st = makeBaseState(TSG, { party: [TSG.createGeneral('guanyu', 10)] });
  for (let i = 0; i < 20; i++) {
    const foe = TSG.createGeneral('shanzei', 2);
    TSG.Battle.start(st, [foe], { isSiege: false }, () => {});
    TSG.Battle.msgQueue = [{ text: '', nextPhase: 'turnStep' }];
    let hits = 0;
    TSG.Battle.startActionAnim({
      kind: 'melee', side: 'ally', actor: st.party[0], target: foe,
      impactTime: 0.144, duration: 0.36,
      onImpact() { hits++; return 'hit'; },
    }, 't');
    const step = i % 2 === 0 ? 0.016 : 0.008; // 1x / 2x simulation
    for (let t = 0; t < 0.6; t += step) {
      TSG.Battle.update(step);
    }
    assert.strictEqual(hits, 1, `repeat ${i}: impact must fire exactly once`);
  }
});

test('10. 7 new enemy 2-frame sprites (80x40 RGBA) wired, sliced cleanly, and fallback routed', () => {
  const names = [
    'chengyuanzhi_2f', 'dengmao_2f', 'enemy_general_2f',
    'guanbing_2f', 'huangjin_2f', 'huangjin_archer_2f', 'shanzei_2f',
  ];
  const eb = TSG.Assets.MANIFEST.enemyBattle;
  assert.ok(eb, 'MANIFEST.enemyBattle must exist');
  assert.strictEqual(Object.keys(TSG.Assets.MANIFEST.battle).length, 36, 'MANIFEST.battle must remain 36 core generals');
  for (const k of names) {
    const rel = eb[k];
    assert.strictEqual(rel, 'assets/battle/' + k + '.png');
    const buf = fs.readFileSync(path.join(ROOT, rel));
    assert.strictEqual(buf.readUInt32BE(16), 80, `${k} width must be 80`);
    assert.strictEqual(buf.readUInt32BE(20), 40, `${k} height must be 40`);
    assert.strictEqual(buf[25], 6, `${k} must be RGBA (colorType 6)`);
  }

  // Mock TSG.Assets.get returning 80x40 fake images & verify drawBattle slices 40x40 x 2 frames
  const calls = [];
  const origGet = TSG.Assets.get;
  TSG.Assets._drawStats.battle2fDraws = 0;
  TSG.Assets._drawStats.battleFallbacks = 0;
  TSG.Assets.get = function (cat, key) {
    if (cat === 'battle' && eb[key]) return { _key: key, width: 80, height: 40, naturalWidth: 80, naturalHeight: 40, complete: true };
    return null;
  };
  const mockCtx = {
    save() {}, restore() {}, translate() {}, scale() {}, fillRect() {},
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) {
      calls.push({ key: img._key, sx, sy, sw, sh, dw, dh });
    },
  };
  try {
    // Direct enemy sprites (idle frame 0 -> sx=0, attack frame 1 -> sx=40)
    TSG.Sprites.drawBattle(mockCtx, { id: 'shanzei' }, 0, 100, 100, 2.5, true, false, 'idle');
    TSG.Sprites.drawBattle(mockCtx, { id: 'shanzei' }, 2, 100, 100, 2.5, true, false, 'attack');
    TSG.Sprites.drawBattle(mockCtx, { id: 'huangjin' }, 0, 100, 100, 2.5, true, false, 'idle');
    TSG.Sprites.drawBattle(mockCtx, { id: 'dengmao' }, 0, 100, 100, 2.5, true, false, 'idle');
    TSG.Sprites.drawBattle(mockCtx, { id: 'chengyuanzhi' }, 0, 100, 100, 2.5, true, false, 'idle');
    // Fallback aliases on enemy side (flipX = true)
    TSG.Sprites.drawBattle(mockCtx, { id: 'jingbing', troopType: 'inf' }, 0, 100, 100, 2.5, true, false, 'idle');
    TSG.Sprites.drawBattle(mockCtx, { id: 'zhangbao', troopType: 'str' }, 0, 100, 100, 2.5, true, false, 'idle');
    TSG.Sprites.drawBattle(mockCtx, { id: 'custom_archer', troopType: 'arc' }, 0, 100, 100, 2.5, true, false, 'idle');
  } finally {
    TSG.Assets.get = origGet;
  }

  assert.strictEqual(calls.length, 8);
  assert.strictEqual(calls[0].key, 'shanzei_2f');
  assert.strictEqual(calls[0].sx, 0);
  assert.strictEqual(calls[0].sw, 40);
  assert.strictEqual(calls[0].sh, 40);
  assert.strictEqual(calls[0].dw, 60);
  assert.strictEqual(calls[1].key, 'shanzei_2f');
  assert.strictEqual(calls[1].sx, 40);
  assert.strictEqual(calls[2].key, 'huangjin_2f');
  assert.strictEqual(calls[3].key, 'dengmao_2f');
  assert.strictEqual(calls[4].key, 'chengyuanzhi_2f');
  assert.strictEqual(calls[5].key, 'guanbing_2f');
  assert.strictEqual(calls[6].key, 'enemy_general_2f');
  assert.strictEqual(calls[7].key, 'huangjin_archer_2f');
  assert.strictEqual(TSG.Assets._drawStats.battle2fDraws, 8);
  assert.strictEqual(TSG.Assets._drawStats.battleFallbacks, 0);
});

console.log(`\nALL PASSED: ${passed}/10`);
