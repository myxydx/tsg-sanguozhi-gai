/*
 * verify_021_1226_debug_part3.js
 * 1226-Debug 续补（第 20–33 项）全量自动化回归测试（v1.0.20）
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const ctx = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    navigator: { userAgent: 'node' },
    document: {
      body: { appendChild() {} },
      createElement() {
        return {
          style: {}, textContent: '', innerHTML: '', value: '', children: [],
          appendChild(c) { this.children.push(c); },
          addEventListener() {},
          focus() {},
        };
      },
      getElementById() { return null; },
    },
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
    'src/data/roster_ext.js',
    'src/data/roster_catalog_200.js',
    'src/data/town_roster_npcs.js',
    'src/data/battle_rival_dialogues.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/story_assets.js',
    'src/engine/story_state.js',
    'src/data/five_passes_slice.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/engine/save.js',
    'src/engine/buffs.js',
    'src/engine/renderer.js',
    'src/engine/battle.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/world.js',
    'src/scenes/chronicle_ui.js',
    'src/engine/debug_console.js',
  ];
  for (const s of scripts) {
    const code = fs.readFileSync(path.join(ROOT, s), 'utf8');
    vm.runInNewContext(code, ctx, { filename: s });
  }
  ctx.TSG.Audio = { playSFX() {}, playBGM() {}, setTempoScale() {}, updateIntensity() {} };
  ctx.TSG.Game = {
    scene: 'world',
    toast() {},
    goTitle() {},
    enterTown() {},
    startBattle(foes, opts) {
      this._lastBattleCall = { foes, opts };
      ctx.TSG.Battle.start(this.state, foes, opts || {}, () => {});
    },
  };
  return ctx;
}

function makeMockCtx() {
  return {
    save() {}, restore() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fill() {},
    arc() {}, translate() {}, scale() {}, fillText() {}, strokeText() {},
    measureText(t) { return { width: String(t).length * 10 }; },
    globalAlpha: 1, font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'top',
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  [PASS] ' + name);
}

console.log('=== verify_021_1226_debug_part3 (Items 20-33) ===');
const ctx = createHarness();
const TSG = ctx.TSG;

function makeState(TSG) {
  return TSG.Save.normalize({
    factionId: 'shu',
    difficulty: 'normal',
    party: [TSG.createGeneral('liubei', 1)],
    townOwners: { taoyuan: 'shu', zhuojun: 'shu' },
    gold: 500,
    sp: 50,
  });
}

test('Item 20: ChronicleUI removes story tab & Town affairs removes storyFlow', () => {
  const cSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/chronicle_ui.js'), 'utf8');
  assert.strictEqual(cSrc.includes("id: 'story'"), false, 'story tab must be removed');
  TSG.ChronicleUI.tab = 'story';
  const st = makeState(TSG);
  TSG.ChronicleUI.render(makeMockCtx(), 960, 640, TSG.Renderer, st);
  assert.strictEqual(TSG.ChronicleUI.tab, 'chronicle', 'tab=story must normalize to chronicle');
  TSG.TownScene.state = st;
  TSG.TownScene.town = TSG.TOWNS.taoyuan;
  const affairs = TSG.TownScene.getAffairsItems();
  assert.strictEqual(affairs.some(a => a.kind === 'storyFlow'), false, 'Town affairs must not have storyFlow');
});

test('Item 21: StoryFlow blocks A1_E06_FIVE_PASSES_SLICE after clearing guangzong', () => {
  const st = makeState(TSG);
  st.townOwners.guangzong = 'shu';
  st.chapterIdx = 0;
  const hit = TSG.StoryFlow.findLiveEventForContext(st, { trigger: 'afterSiege', townId: 'guangzong', won: true });
  if (hit && hit.event) {
    assert.notStrictEqual(hit.event.id, 'A1_E06_FIVE_PASSES_SLICE', 'must not trigger Five Passes after guangzong');
  }
  const evList = (TSG.ACT1_EVENTS && TSG.ACT1_EVENTS.events) || [];
  const five = evList.find(e => e.id === 'A1_E06_FIVE_PASSES_SLICE');
  if (five) {
    const chk = TSG.StoryFlow.validateEventTrigger(five, st, { trigger: 'afterSiege', townId: 'guangzong', won: true });
    assert.strictEqual(chk.ok, false, 'validateEventTrigger must block A1_E06_FIVE_PASSES_SLICE at guangzong');
  }
});

test('Item 22: sishui garrison has NO huangjin troops (uses xiliang)', () => {
  const gar = TSG.TOWNS.sishui.garrison || [];
  assert.ok(gar.length >= 2);
  assert.strictEqual(gar.some(e => e.id.includes('huangjin')), false, 'sishui must not have huangjin');
  assert.strictEqual(gar.some(e => e.id === 'huaxiong'), true, 'sishui must have huaxiong');
  assert.strictEqual(gar.some(e => e.id === 'xiliang'), true, 'sishui must have xiliang');
});

test('Item 23: Progressive formation unlock & lower early enemy stats', () => {
  assert.ok(TSG.FORMATIONS.heyi.unlockLv > 1, 'heyi must require level > 1');
  assert.ok(TSG.FORMATIONS.yulin.unlockLv > TSG.FORMATIONS.heyi.unlockLv);
  assert.ok(TSG.FORMATIONS.fengshi.unlockLv > TSG.FORMATIONS.yulin.unlockLv);
  assert.ok(TSG.FORMATIONS.bagua.unlockLv >= 18);
  assert.strictEqual(TSG.GENERALS.dengmao.str <= 66, true, 'dengmao str reduced');
  assert.strictEqual(TSG.GENERALS.dengmao.baseSoldiers <= 280, true, 'dengmao baseSoldiers reduced');
});

test('Item 24: Strategy skills nerfed (power/heal/confuse/shield)', () => {
  assert.ok(TSG.SKILLS.huoji.power <= 200, 'huoji power nerfed');
  assert.ok(TSG.SKILLS.shuiji.power <= 240, 'shuiji power nerfed');
  assert.ok(TSG.SKILLS.chixin.healPctMax <= 0.30, 'chixin heal nerfed');
  assert.ok(TSG.SKILLS.wanfu.healPctMax <= 0.36, 'wanfu heal nerfed');
});

test('Item 25: Realistic historical text & bagua restricted to Zhuge Liang', () => {
  assert.strictEqual(TSG.FORMATIONS.bagua.requireStrategist, 'zhugeliang');
  const st = makeState(TSG);
  st.party = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'jiangwei'].map(id => TSG.createGeneral(id, 25));
  st.teamLv = 25;
  st.strategistId = 'jiangwei';
  const deny = TSG.canUseFormation(st, 'bagua');
  assert.strictEqual(deny.ok, false, 'non-Zhuge Liang strategist cannot use bagua');
  st.party[4] = TSG.createGeneral('zhugeliang', 25);
  st.strategistId = 'zhugeliang';
  const allow = TSG.canUseFormation(st, 'bagua');
  assert.strictEqual(allow.ok, true, 'Zhuge Liang can use bagua');
  const battleSrc = fs.readFileSync(path.join(ROOT, 'src/engine/battle.js'), 'utf8');
  assert.strictEqual(battleSrc.includes("enemyFormation = 'bagua'"), false, 'enemy must not use bagua');
  assert.strictEqual(battleSrc.includes("【黄天雷劫】"), false, 'thunder curse removed');
});

test('Item 26: preDialogBeats embedded into battle openDialogue', () => {
  const st = makeState(TSG);
  TSG.Game.state = st;
  const foes = [TSG.createGeneral('dengmao', 2)];
  TSG.Battle.start(st, foes, {
    isSiege: true, townId: 'qingfeng', skipRivalDialogue: true,
    preDialogBeats: [{ speaker: '邓茂', text: '来者何人！' }],
  }, () => {});
  assert.strictEqual(TSG.Battle.phase, 'openDialogue');
  assert.strictEqual(TSG.Battle.openDialogueQueue[0].text, '来者何人！');
});

test('Item 27: World status interactive reorder/strategist/formation & Town [1·大将]', () => {
  const st = makeState(TSG);
  st.party = ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 5));
  TSG.WorldScene.state = st;
  TSG.WorldScene.mode = 'status';
  TSG.WorldScene.statusIdx = 0;
  TSG.WorldScene.statusSwapIdx = null;
  TSG.WorldScene.handleKey('confirm'); // pick slot 0
  TSG.WorldScene.handleKey('down');    // move to slot 1
  TSG.WorldScene.handleKey('confirm'); // swap
  assert.strictEqual(st.party[0].id, 'guanyu', 'slot 0 swapped to guanyu');
  TSG.WorldScene.handleKey('right');   // appoint strategist
  assert.strictEqual(st.strategistId, 'liubei', 'appointed strategist at cursor');
  const townSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/town.js'), 'utf8');
  assert.ok(townSrc.includes('[1·大将]'), 'town.js displays [1·大将]');
  assert.ok(townSrc.includes('form_quick_form'), 'town.js has quick formation button');
});

test('Item 28: lastTownId persisted & respawn uses it', () => {
  const st = makeState(TSG);
  st.townOwners.zhuojun = 'shu';
  TSG.TownWalkScene.enter(st, TSG.TOWNS.zhuojun, false);
  assert.strictEqual(st.lastTownId, 'zhuojun');
  const norm = TSG.Save.normalize(st);
  assert.strictEqual(norm.lastTownId, 'zhuojun');
});

test('Item 29: Team EXP system & stat-linked maxSoldiers', () => {
  const st = makeState(TSG);
  st.party = ['liubei', 'guanyu'].map(id => TSG.createGeneral(id, 1));
  st.reserves = [TSG.createGeneral('zhangfei', 1)];
  st.teamLv = 1;
  st.teamExp = 0;
  const beforeMax = st.party[0].maxSoldiers;
  const res = TSG.grantTeamExp(st, 500);
  assert.strictEqual(res.leveled, true, 'team should level up');
  assert.strictEqual(st.party[0].lv, st.teamLv);
  assert.strictEqual(st.party[1].lv, st.teamLv);
  assert.strictEqual(st.reserves[0].lv, st.teamLv, 'reserves sync to team level');
  assert.ok(st.party[0].maxSoldiers > beforeMax, 'maxSoldiers scales with team level');
  const lbMax = TSG.calcUnitMaxSoldiers(TSG.GENERALS.liubei, 10);
  const gyMax = TSG.calcUnitMaxSoldiers(TSG.GENERALS.guanyu, 10);
  assert.notStrictEqual(lbMax, gyMax, 'maxSoldiers depends on individual stats');
});

test('Item 30: Overlay hides 【剧情事件】 corner badges', () => {
  const battleSrc = fs.readFileSync(path.join(ROOT, 'src/engine/battle.js'), 'utf8');
  assert.strictEqual(battleSrc.includes('【剧情事件·'), false, 'battle.js must not show 【剧情事件·】');
  assert.strictEqual(battleSrc.includes('【白马剧情杀】'), false, 'battle.js must not show 【白马剧情杀】');
  const mainSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/main.js'), 'utf8');
  const banterFn = mainSrc.slice(mainSrc.indexOf('renderBanterOverlay:'), mainSrc.indexOf('renderSettingsOverlay:'));
  assert.strictEqual(banterFn.includes('this.banterTitle'), false, 'banterTitle must not be rendered in renderBanterOverlay');
});

test('Item 31: sishui prelude animation plays before battle', () => {
  const st = makeState(TSG);
  st.party = ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 6));
  TSG.Game.state = st;
  const foes = TSG.TOWNS.sishui.garrison.map(e => TSG.createGeneral(e.id, e.lv));
  TSG.Battle.start(st, foes, { isSiege: true, townId: 'sishui', playPrelude: true }, () => {});
  assert.strictEqual(TSG.Battle.phase, 'prelude');
  assert.strictEqual(TSG.Battle.preludeQueue.length, 3);
  TSG.Battle.render(makeMockCtx());
  TSG.Battle.advancePrelude();
  TSG.Battle.advancePrelude();
  TSG.Battle.advancePrelude();
  assert.notStrictEqual(TSG.Battle.phase, 'prelude');
});

test('Item 32: DebugConsole kill / lv / heal / flag commands', () => {
  const st = makeState(TSG);
  st.party = ['liubei', 'guanyu', 'zhangfei'].map(id => TSG.createGeneral(id, 1));
  TSG.Game.state = st;
  assert.strictEqual(TSG.DebugConsole.exec('lv 12').ok, true);
  assert.strictEqual(TSG.getTeamLevel(st), 12);
  assert.strictEqual(TSG.DebugConsole.exec('gold 8888').ok, true);
  assert.strictEqual(st.gold, 8888);
  assert.strictEqual(TSG.DebugConsole.exec('flag fastTravelUnlocked true').ok, true);
  assert.strictEqual(st.fastTravelUnlocked, true);
  const foes = [TSG.createGeneral('dengmao', 2)];
  TSG.Battle.start(st, foes, { isSiege: false }, () => {});
  const killRes = TSG.DebugConsole.exec('kill');
  assert.strictEqual(killRes.ok, true);
  assert.strictEqual(TSG.Battle.enemies[0].soldiers, 0);
});

test('Item 33: Renderer draws Hubris/Aibing cycle diagram', () => {
  const st = makeState(TSG);
  st.hubris = 72;
  assert.strictEqual(typeof TSG.Renderer.drawHubrisCycleDiagram, 'function');
  TSG.Renderer.drawHubrisCycleDiagram(makeMockCtx(), 40, 40, 800, 500, st);
  TSG.WorldScene.state = st;
  TSG.WorldScene.mode = 'status';
  TSG.WorldScene.handleKey('cycleHubris');
  assert.strictEqual(TSG.WorldScene.mode, 'hubrisCycle');
  TSG.WorldScene.handleKey('cancel');
  assert.strictEqual(TSG.WorldScene.mode, 'status');
});

console.log(`\nALL PASSED: ${passed}/14`);
