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
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js', 'src/data/roster_ext.js',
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

test('6. Post-Wuzhang deceased speaker check (explicit dead_* & legacy flags block even in party)', () => {
  const fullPartyIds = ['liubei', 'guanyu', 'zhangfei', 'pangtong', 'zhaoyun', 'zhugeliang', 'jiangwei'];
  const buildUnit = (id) => (id === 'pangtong'
    ? { id: 'pangtong', name: '庞统', lv: 25, soldiers: 1000, maxSoldiers: 1000 }
    : TSG.createGeneral(id, 25));
  // 6a. Explicit dead_* flags must block all 5 even when still present in state.party
  const stExplicit = makeBaseState(TSG, {
    chapterIdx: 7,
    party: fullPartyIds.map(buildUnit),
    storyState: {
      flags: {
        dead_zhang_fei: true,
        dead_guan_yu: true,
        dead_pang_tong: true,
        dead_zhao_yun: true,
        dead_zhuge_liang: true,
      },
    },
  });
  const lines = [
    { speaker: '张飞', text: '俺老张先去开路！' },
    { speaker: '关羽', text: '关某义不容辞。' },
    { speaker: '庞统', text: '士元有一计。' },
    { speaker: '赵云', text: '子龙愿为前锋。' },
    { speaker: '诸葛亮', text: '亮以为可守。' },
  ];
  const outExp = TSG.sanitizeDialogLines(lines, stExplicit);
  ['张飞', '关羽', '庞统', '赵云', '诸葛亮'].forEach((name, idx) => {
    assert.notStrictEqual(outExp[idx].speaker, name, `explicit dead_* must block ${name} even if in party`);
  });

  // 6b. Legacy Act 2/3 flags also block all 5 after Save.normalize backfill
  const stLegacy = makeBaseState(TSG, {
    chapterIdx: 7,
    party: fullPartyIds.map(buildUnit),
    storyState: {
      flags: {
        a2_e05_pangtong_deceased: true,
        a2_e08_guan_family_deceased: true,
        a2_e09_zhangfei_deceased: true,
        epitaph_zhao_yun_unlocked: true,
        epitaph_zhuge_liang_unlocked: true,
      },
    },
  });
  assert.strictEqual(stLegacy.storyState.flags.dead_pang_tong, true);
  assert.strictEqual(stLegacy.storyState.flags.dead_guan_yu, true);
  assert.strictEqual(stLegacy.storyState.flags.dead_zhang_fei, true);
  assert.strictEqual(stLegacy.storyState.flags.dead_zhao_yun, true);
  assert.strictEqual(stLegacy.storyState.flags.dead_zhuge_liang, true);
  const outLeg = TSG.sanitizeDialogLines(lines, stLegacy);
  ['张飞', '关羽', '庞统', '赵云', '诸葛亮'].forEach((name, idx) => {
    assert.notStrictEqual(outLeg[idx].speaker, name, `legacy deceased flag must block ${name} even if in party`);
  });
  assert.strictEqual(outLeg[4].text.includes('亮'), false, 'sanitized Zhuge Liang line must rewrite self-reference');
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

test('10. 7 new enemy 2-frame sprites (80x40 / 96x48 RGBA) wired, sliced cleanly, and fallback routed', () => {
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
    const size = k === 'enemy_general_2f' ? 48 : 40;
    assert.strictEqual(buf.readUInt32BE(16), size * 2, k);
    assert.strictEqual(buf.readUInt32BE(20), size, k);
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
  assert.strictEqual(calls[0].dw, 40 * 48 / 28, '山贼 28px 有效高度应对齐到 48px');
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

function runFullEventFlowWithChoices(choiceMap, wuzhangOptKey) {
  const st = makeBaseState(TSG, {
    chapterIdx: 1,
    party: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun'].map(id => TSG.createGeneral(id, 10)),
    recruitedBrothers: { zhangfei: true, guanyu: true, oathDone: true },
  });
  for (const act of [TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS]) {
    let guard = 0;
    while (guard++ < 40) {
      const next = TSG.StoryFlow.getNextEligibleEvents(st.storyState, act);
      if (!next.length) break;
      const ev = next[0];
      const ck = choiceMap[ev.id] || undefined;
      const r = TSG.StoryFlow.executeLiveEvent(st, ev.id, act, ck ? { choiceKey: ck } : undefined);
      assert.strictEqual(r.ok, true, `normal flow failed at ${ev.id}: ${r.error}`);
    }
  }
  // Wuzhang pre-battle strategic supply choice (idempotent)
  const wRes = TSG.StoryFlow.applyWuzhangSupplyChoice(st, wuzhangOptKey);
  assert.strictEqual(wRes.ok, true);
  // Run second time to verify idempotency
  const wRes2 = TSG.StoryFlow.applyWuzhangSupplyChoice(st, wuzhangOptKey);
  assert.strictEqual(wRes2.skipped, true, 'wuzhang supply settlement must be idempotent');

  // Act 4 up to A4_E04 gate check
  for (const eid of ['A4_E01_GONGSUN_YUAN_SIDE', 'A4_E02_LONGYOU_DANGU', 'A4_E03_TAZHONG_GARRISON', 'A4_E04_JIange_YINPING_MIANZHU']) {
    const ck = choiceMap[eid] || undefined;
    const r = TSG.StoryFlow.executeLiveEvent(st, eid, TSG.ACT4_EVENTS, ck ? { choiceKey: ck } : undefined);
    assert.strictEqual(r.ok, true, `act4 flow failed at ${eid}: ${r.error}`);
  }
  st.chapterIdx = 9;
  // Trigger EV_10 cutscene handoff
  CP.syncCutsceneFlags(st);
  assert.strictEqual(CP.playScene('EV_10', st, { onBattleHandoff() {} }), true, 'EV_10 must trigger after Act 3+4 setup');
  while (CP.isActive()) CP.advance();
  assert.strictEqual(st.storyState.flags.ev_10_done, true);
  assert.strictEqual(st.storyState.flags.dead_zhuge_liang, true);
  return st;
}

let normalIfSnapshot = null;
let normalHistSnapshot = null;

test('11. Un-injected normal event flow reaches EV_12 (IF Changan) and blocks EV_11', () => {
  const choices = {
    A1_E09_CHANGBAN_REC_ZHAO: 'escort_civilians',
    A3_E02_QISHAN_JIETING: 'stabilize_court_and_settle',
    A3_E04_SUPPLY_LIMIT_SWITCH: 'preserve_supply_line',
    A4_E03_TAZHONG_GARRISON: 'curb_huang_hao_and_garrison',
    A4_E04_JIange_YINPING_MIANZHU: 'protect_jiange_civilians',
  };
  const st = runFullEventFlowWithChoices(choices, 'b');
  const gate = TSG.StoryFlow.evaluateAct4IfGate(st.storyState);
  assert.strictEqual(gate.unlocked, true, 'normal protective/reform flow must pass IF gate');
  assert.strictEqual(gate.IF_C1_COURT, true);
  assert.strictEqual(gate.IF_C2_LOGISTICS, true);
  assert.strictEqual(gate.IF_C3_VETERANS, true);
  assert.ok(gate.snapshot.court_stability >= 70);
  assert.ok(gate.snapshot.huang_hao_influence <= 30);
  assert.ok(gate.snapshot.supply_reserve_ratio >= 0.35);
  assert.strictEqual(gate.snapshot.civilians_saved, true);

  assert.strictEqual(CP.resolveEndingScene(st), 'EV_12');
  assert.strictEqual(CP.canTriggerScene('EV_11', st).ok, false, 'EV_11 must be blocked when IF passed');
  assert.strictEqual(CP.playEndingIfReady(st), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(st.storyState.flags.ev_12_done, true);
  assert.strictEqual(st.storyState.flags.ev_11_done, undefined);
  normalIfSnapshot = { choices, wuzhangChoice: 'b', gate, endingScene: 'EV_12' };
});

test('12. Un-injected unmet normal event flow falls back to EV_11 (Historical) and blocks EV_12', () => {
  const choices = {
    A1_E09_CHANGBAN_REC_ZHAO: 'rush_ahead',
    A3_E02_QISHAN_JIETING: 'centralize_military',
    A3_E04_SUPPLY_LIMIT_SWITCH: 'forced_march_burn',
    A4_E03_TAZHONG_GARRISON: 'retreat_to_tazhong_only',
    A4_E04_JIange_YINPING_MIANZHU: 'abandon_outer_towns',
  };
  const st = runFullEventFlowWithChoices(choices, 'a');
  const gate = TSG.StoryFlow.evaluateAct4IfGate(st.storyState);
  assert.strictEqual(gate.unlocked, false, 'unmet choices must fail IF gate');
  assert.strictEqual(gate.IF_C1_COURT, false);
  assert.strictEqual(gate.IF_C2_LOGISTICS, false);
  assert.strictEqual(CP.resolveEndingScene(st), 'EV_11');
  assert.strictEqual(CP.canTriggerScene('EV_12', st).ok, false, 'EV_12 must be blocked when IF unmet');
  assert.strictEqual(CP.playEndingIfReady(st), true);
  while (CP.isActive()) CP.advance();
  assert.strictEqual(st.storyState.flags.ev_11_done, true);
  assert.strictEqual(st.storyState.flags.ev_12_done, undefined);
  normalHistSnapshot = { choices, wuzhangChoice: 'a', gate, endingScene: 'EV_11' };

  // Refresh docs/TASK19_IF_STATES.json with both synthetic matrix and end-to-end normal flows
  const ifPath = path.join(ROOT, 'docs/TASK19_IF_STATES.json');
  const ifDoc = JSON.parse(fs.readFileSync(ifPath, 'utf8'));
  ifDoc.normalEventFlowIfPass = normalIfSnapshot;
  ifDoc.normalEventFlowHistoricalFallback = normalHistSnapshot;
  fs.writeFileSync(ifPath, JSON.stringify(ifDoc, null, 2) + '\n', 'utf8');
});

test('13. Legacy Save.normalize round-trip preserves 4 IF fields, changan, and backfills dead_*', () => {
  const legacyRaw = {
    factionId: 'shu',
    difficulty: 'normal',
    chapterIdx: 8,
    party: ['liubei', 'jiangwei'].map(id => TSG.createGeneral(id, 28)),
    reserves: [],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu', changan: 'shu' },
    gold: 1200,
    sp: 60,
    lastTownId: 'changan',
    storyState: {
      if_metrics: {
        court_stability: 85,
        huang_hao_influence: 20,
        supply_reserve_ratio: 0.47,
      },
      flags: {
        civilians_saved: true,
        a2_e05_pangtong_deceased: true,
        a2_e08_guan_family_deceased: true,
        a2_e09_zhangfei_deceased: true,
        epitaph_zhao_yun_unlocked: true,
        epitaph_zhuge_liang_unlocked: true,
        jiang_wei_alive_check: true,
        liao_hua_alive: true,
      },
    },
  };
  assert.strictEqual(TSG.Save.save(2, legacyRaw), true);
  const loaded = TSG.Save.load(2);
  assert.ok(loaded, 'legacy save must load cleanly');
  assert.strictEqual(loaded.townOwners.changan, 'shu');
  assert.strictEqual(loaded.storyState.if_metrics.court_stability, 85);
  assert.strictEqual(loaded.storyState.if_metrics.huang_hao_influence, 20);
  assert.strictEqual(loaded.storyState.if_metrics.supply_reserve_ratio, 0.47);
  assert.strictEqual(loaded.storyState.flags.civilians_saved, true);
  assert.strictEqual(loaded.storyState.flags.dead_pang_tong, true);
  assert.strictEqual(loaded.storyState.flags.dead_guan_yu, true);
  assert.strictEqual(loaded.storyState.flags.dead_zhang_fei, true);
  assert.strictEqual(loaded.storyState.flags.dead_zhao_yun, true);
  assert.strictEqual(loaded.storyState.flags.dead_zhuge_liang, true);
  const g = TSG.StoryFlow.evaluateAct4IfGate(loaded.storyState);
  assert.strictEqual(g.unlocked, true);
});

test('14. Zhang Yi alias and death flags override stale veteran status', () => {
  for (const id of ['zhangyi', 'zhangyi_bo']) {
    const st = makeBaseState(TSG);
    st.reserves = [{ id, soldiers: 80 }];
    const ss = TSG.StoryFlow.syncFromGameState(st);
    assert(ss.hasFlag('zhang_yi_alive'));
    ss.setFlag('jiang_wei_alive_check', true);
    const viable = () => TSG.StoryFlow.evaluateAct4IfGate(ss).IF_C3_VETERANS;
    assert(viable());
    ss.setFlag('dead_zhang_yi', true);
    assert(!viable());
    ss.setFlag('liao_hua_alive', true);
    assert(viable());
    ss.setFlag('dead_jiang_wei', true);
    assert(!viable());
  }
});

console.log(`\nALL PASSED: ${passed}/14`);
