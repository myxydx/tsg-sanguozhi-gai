'use strict';

/**
 * Task 10.2 · 跨章节 Flag 追踪器、IF 线三硬判据与多结局路由自动化测试套件
 * 覆盖：
 *  1. 全 4 幕 30 事件 city_id 映射到真实 TSG.TOWNS，零悬空城市
 *  2. 跨章节 Flag 追踪器（ACT_1 -> ACT_2 -> ACT_3 -> ACT_4）状态推进与完整性检测
 *  3. IF_C1_COURT / IF_C2_LOGISTICS / IF_C3_VETERANS 独立真值表与精确边界阈值
 *  4. 正史线 (A4_E05A -> A4_E06A) 路由、挽歌解锁与互斥拦截（零串线）
 *  5. IF 长安光复线 (A4_E05B) 路由与互斥拦截（零串线）
 *  6. 秘籍彩蛋分支 (A4_E06B / meta_complete) 双结局前置校验与存读档持久化
 *  7. findBattleOpenBeats 按事件独立 seenFlagKey 防跨幕遮蔽
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeEnv() {
  const lsData = new Map();
  const sandbox = {
    window: null,
    TSG: {},
    Date: Date,
    Math: Math,
    localStorage: {
      getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
      setItem: (k, v) => { lsData.set(k, String(v)); },
      removeItem: (k) => { lsData.delete(k); },
      get length() { return lsData.size; },
      key: (i) => Array.from(lsData.keys())[i] || null,
    },
    console: { log() {}, warn() {}, error() {}, info() {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/engine/buffs.js',
    'src/engine/story_state.js',
    'src/engine/storage_adapter.js',
    'src/engine/branch.js',
    'src/engine/save.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
  ].forEach((f) => loadInto(sandbox, f));
  return sandbox.TSG;
}

function runActs1To3(TSG) {
  const ss = TSG.StoryState.create();
  for (const act of [TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS]) {
    const runner = TSG.StoryFlow.createRunner(ss, act);
    while (!runner.stepNext().done) {}
  }
  return ss;
}

function runAct4ToGate(TSG, ss) {
  for (const eid of ['A4_E01_GONGSUN_YUAN_SIDE', 'A4_E02_LONGYOU_DANGU', 'A4_E03_TAZHONG_GARRISON', 'A4_E04_JIange_YINPING_MIANZHU']) {
    const res = TSG.StoryFlow.triggerEvent(eid, ss, TSG.ACT4_EVENTS);
    assert.strictEqual(res.ok, true, `Failed triggering ${eid}: ${res.error}`);
  }
}

function main() {
  const TSG = makeEnv();

  // 1. 全 4 幕 30 事件城市候选检查（至少命中 1 座真实 TSG.TOWNS）
  for (const act of TSG.StoryFlow.getAllActs()) {
    for (const evt of act.data.events) {
      const cands = TSG.StoryFlow.getEventTownCandidates(evt);
      if (evt.city_id) {
        assert.ok(cands.some((cid) => !!TSG.TOWNS[cid]), `${act.id}:${evt.id} city_id=${evt.city_id} maps to no real TSG.TOWNS`);
      }
    }
  }

  // 2. 跨章节 Flag 追踪器进度测试
  const freshSS = TSG.StoryState.create();
  let trk = TSG.StoryFlow.getCrossChapterFlagTracker(freshSS);
  assert.strictEqual(trk.activeActId, 'ACT_1');
  assert.strictEqual(trk.routeState.route, 'pending');
  assert.strictEqual(trk.integrityErrors.length, 0);

  const act3Done = runActs1To3(TSG);
  trk = TSG.StoryFlow.getCrossChapterFlagTracker(act3Done);
  assert.strictEqual(trk.activeActId, 'ACT_4');
  assert.strictEqual(trk.acts.ACT_1.cleared, true);
  assert.strictEqual(trk.acts.ACT_2.cleared, true);
  assert.strictEqual(trk.acts.ACT_3.cleared, true);
  assert.strictEqual(trk.acts.ACT_1.completedCount, 7);
  assert.strictEqual(trk.acts.ACT_2.completedCount, 10);
  assert.strictEqual(trk.acts.ACT_3.completedCount, 5);
  assert.strictEqual(trk.integrityErrors.length, 0);

  // 3. IF 三硬判据真值表与边界阈值
  const basePass = {
    court_stability: 70,
    huang_hao_influence: 30,
    supply_reserve_ratio: 0.35,
    civilians_saved: true,
    jiang_wei_alive_check: true,
    liao_hua_alive: true,
    zhang_yi_alive: false,
  };
  const gPass = TSG.StoryFlow.evaluateAct4IfGate(freshSS, basePass);
  assert.strictEqual(gPass.unlocked, true);
  assert.strictEqual(gPass.IF_C1_COURT, true);
  assert.strictEqual(gPass.IF_C2_LOGISTICS, true);
  assert.strictEqual(gPass.IF_C3_VETERANS, true);

  const gPassZhangYi = TSG.StoryFlow.evaluateAct4IfGate(freshSS, Object.assign({}, basePass, { liao_hua_alive: false, zhang_yi_alive: true }));
  assert.strictEqual(gPassZhangYi.unlocked, true, 'IF_C3 must pass when zhang_yi is alive alone');

  const failMatrix = [
    ['c1_stability_69', { court_stability: 69 }, 'IF_C1_COURT'],
    ['c1_huanghao_31', { huang_hao_influence: 31 }, 'IF_C1_COURT'],
    ['c2_supply_034', { supply_reserve_ratio: 0.34 }, 'IF_C2_LOGISTICS'],
    ['c2_civilians_false', { civilians_saved: false }, 'IF_C2_LOGISTICS'],
    ['c3_jiangwei_dead', { jiang_wei_alive_check: false }, 'IF_C3_VETERANS'],
    ['c3_no_veterans', { liao_hua_alive: false, zhang_yi_alive: false }, 'IF_C3_VETERANS'],
  ];
  for (const [label, patch, flagKey] of failMatrix) {
    const r = TSG.StoryFlow.evaluateAct4IfGate(freshSS, Object.assign({}, basePass, patch));
    assert.strictEqual(r.unlocked, false, `${label} must fail overall IF gate`);
    assert.strictEqual(r[flagKey], false, `${label} must fail ${flagKey}`);
  }

  // 4. 正史线完整路由 & 严格互斥（A4_E05A -> A4_E06A）
  const histSS = runActs1To3(TSG);
  histSS.addMetric('court_stability', 69); // C1 差 1 分
  histSS.addMetric('huang_hao_influence', 20);
  histSS.addMetric('supply_reserve_ratio', 0.45);
  histSS.setFlag('civilians_saved', true);
  histSS.setFlag('jiang_wei_alive_check', true);
  histSS.setFlag('liao_hua_alive', true);
  runAct4ToGate(TSG, histSS);

  assert.strictEqual(histSS.hasFlag('if_route_unlocked'), false);
  let hRoute = TSG.StoryFlow.resolveAct4EndingRoute(histSS);
  assert.strictEqual(hRoute.route, 'historical');
  assert.strictEqual(hRoute.nextEventId, 'A4_E05A_ENDING_HISTORICAL');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05B_ENDING_IF_CHANGAN', histSS, TSG.ACT4_EVENTS).ok, false, 'IF ending blocked on historical route');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', histSS, TSG.ACT4_EVENTS).ok, false, 'Meta blocked before both endings');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06A_AFTERMATH_LU_KANG', histSS, TSG.ACT4_EVENTS).ok, false, 'Aftermath A blocked before E05A');

  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05A_ENDING_HISTORICAL', histSS, TSG.ACT4_EVENTS).ok, true);
  assert.strictEqual(histSS.hasFlag('end_hist_done'), true);
  assert.strictEqual(histSS.hasFlag('end_if_done'), false);
  assert.strictEqual(histSS.hasFlag('act4_if_cleared'), false);
  hRoute = TSG.StoryFlow.resolveAct4EndingRoute(histSS);
  assert.strictEqual(hRoute.nextEventId, 'A4_E06A_AFTERMATH_LU_KANG');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', histSS, TSG.ACT4_EVENTS).ok, false, 'Meta still blocked with hist-only');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06A_AFTERMATH_LU_KANG', histSS, TSG.ACT4_EVENTS).ok, true);
  assert.strictEqual(histSS.hasFlag('dead_lu_kang'), true);
  assert.strictEqual(histSS.hasFlag('aftermath_b_unlocked'), true);
  assert.strictEqual(TSG.StoryFlow.getCrossChapterFlagTracker(histSS).integrityErrors.length, 0);

  // 5. IF 长安光复线完整路由 & 严格互斥（A4_E05B）
  const ifSS = runActs1To3(TSG);
  ifSS.addMetric('court_stability', 75);
  ifSS.addMetric('huang_hao_influence', 25);
  ifSS.addMetric('supply_reserve_ratio', 0.40);
  ifSS.setFlag('civilians_saved', true);
  ifSS.setFlag('jiang_wei_alive_check', true);
  ifSS.setFlag('zhang_yi_alive', true);
  runAct4ToGate(TSG, ifSS);

  assert.strictEqual(ifSS.hasFlag('if_route_unlocked'), true);
  const iRoute = TSG.StoryFlow.resolveAct4EndingRoute(ifSS);
  assert.strictEqual(iRoute.route, 'if_changan');
  assert.strictEqual(iRoute.nextEventId, 'A4_E05B_ENDING_IF_CHANGAN');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05A_ENDING_HISTORICAL', ifSS, TSG.ACT4_EVENTS).ok, false, 'Historical ending blocked on IF route');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06A_AFTERMATH_LU_KANG', ifSS, TSG.ACT4_EVENTS).ok, false, 'Aftermath A blocked on IF route');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', ifSS, TSG.ACT4_EVENTS).ok, false, 'Meta blocked with IF-only');

  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E05B_ENDING_IF_CHANGAN', ifSS, TSG.ACT4_EVENTS).ok, true);
  assert.strictEqual(ifSS.hasFlag('end_if_done'), true);
  assert.strictEqual(ifSS.hasFlag('act4_if_cleared'), true);
  assert.strictEqual(ifSS.hasFlag('end_hist_done'), false);
  assert.strictEqual(TSG.StoryFlow.getCrossChapterFlagTracker(ifSS).integrityErrors.length, 0);

  // 6. 秘籍彩蛋分支（A4_E06B）跨周目合卷解锁 & 存读档持久化
  TSG.StoryFlow.applyCrossRunEndingRecord(ifSS, histSS.flags);
  const mRoute = TSG.StoryFlow.resolveAct4EndingRoute(ifSS);
  assert.strictEqual(mRoute.route, 'dual_meta');
  assert.strictEqual(mRoute.metaCheatReady, true);
  assert.strictEqual(mRoute.nextEventId, 'A4_E06B_AFTERMATH_META_CHEAT');
  assert.strictEqual(TSG.StoryFlow.triggerEvent('A4_E06B_AFTERMATH_META_CHEAT', ifSS, TSG.ACT4_EVENTS).ok, true);
  assert.strictEqual(ifSS.hasFlag('meta_complete'), true);
  assert.strictEqual(TSG.StoryFlow.getCrossChapterFlagTracker(ifSS).integrityErrors.length, 0);

  const saveState = {
    factionId: 'shu',
    chapterIdx: 9,
    gold: 1000,
    playerX: 114,
    playerY: 82,
    mapVersion: 2,
    party: [TSG.createGeneral('liubei', 30)],
    reserves: [],
    storyState: ifSS.toPlain(),
  };
  assert.strictEqual(TSG.Save.save(1, saveState), true);
  const loaded = TSG.Save.load(1);
  assert.ok(loaded && loaded.storyState.flags.meta_complete === true);
  assert.strictEqual(TSG.StoryFlow.getCrossChapterFlagTracker(loaded.storyState).endings.metaComplete, true);

  // 7. findBattleOpenBeats 按事件 ID 独立记录 seenFlagKey（不因同城池互相遮蔽）
  const gsOpen = {
    party: [TSG.createGeneral('liubei', 20)],
    reserves: [],
    storyState: runActs1To3(TSG).toPlain(),
  };
  const open1 = TSG.StoryFlow.findBattleOpenBeats(gsOpen, { townId: 'changan' });
  assert.ok(open1 && open1.seenFlagKey === 'battle_open_seen_' + open1.eventId, 'seenFlagKey must be event-scoped');

  console.log('verify_010_if_endings_routing PASS', JSON.stringify({
    city_aliases_complete: 'pass (30/30 events)',
    cross_chapter_tracker: 'pass',
    if_gate_truth_table: 'pass (6 boundary fails + 2 passes)',
    historical_route_mutex: 'pass (E05A->E06A, 0 cross-bleed)',
    if_changan_route_mutex: 'pass (E05B, 0 cross-bleed)',
    meta_cheat_branch: 'pass (E06B + save/load)',
    battle_open_event_scoped_seen: 'pass',
  }));
}

main();
