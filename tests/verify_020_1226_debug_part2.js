'use strict';

/**
 * 1226-Debug 续补（第 13–19 项）专项自动化验收测试
 *  13. 将录恢复完整 244 人库 + 未出场不暴露 + 已登场/已交战/已招募状态标记
 *  14. 主地图与城内小人重构（36×36 统一锚点、高精 2f 接入、24×24 新四向 NPC、交互转向）
 *  15. 客栈休息防重复扣费（满 HP/SP 无伤无诅咒直接拦截并提示「您已经不需要休息了」）
 *  16. 残兵战斗逻辑修正（5 兵残兵伤害折损 + 硬上限 <=10、极低兵力普通敌兵可溃散）
 *  17. 阵法人数门槛（<5 人禁用非 san 阵法与加成并提示需集齐 5 人，调离后自动回退散开阵）
 *  18. 早期血量/兵力曲线回收（Lv.1-2 野怪 <350、清风寨主将 <950、广宗 Boss <1800）
 *  19. 武器锁定规则（全库默认武器合法、关羽仅限刀类、防具不限、UI 置灰并提示原因）
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeTracingCtx() {
  const texts = [];
  const rects = [];
  const drawImages = [];
  const noop = () => {};
  return {
    _texts: texts,
    _rects: rects,
    _drawImages: drawImages,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    rect: noop,
    roundRect: noop,
    arc: noop,
    quadraticCurveTo: noop,
    clip: noop,
    stroke: noop,
    fill: noop,
    clearRect: noop,
    strokeRect: noop,
    fillRect(x, y, w, h) {
      rects.push({ x, y, w, h, color: this.fillStyle });
    },
    fillText(text, x, y) {
      texts.push({ text: String(text), x, y, color: this.fillStyle, font: this.font });
    },
    strokeText: noop,
    drawImage() {
      drawImages.push(Array.from(arguments));
    },
    measureText(s) {
      return { width: String(s || '').length * 8 };
    },
    createLinearGradient() { return { addColorStop: noop }; },
    createRadialGradient() { return { addColorStop: noop }; },
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '14px sans-serif',
    textAlign: 'left',
    textBaseline: 'top',
    globalAlpha: 1,
    imageSmoothingEnabled: false,
  };
}

function loadGameSandbox() {
  const noop = () => {};
  const loadedImages = new Map();
  class MockImage {
    constructor() {
      this._src = '';
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this.width = 0;
      this.height = 0;
      this.onload = null;
      this.onerror = null;
    }
    set src(val) {
      this._src = String(val || '');
      const clean = this._src.split('?')[0];
      const abs = path.join(ROOT, clean);
      if (fs.existsSync(abs)) {
        this.complete = true;
        if (clean.includes('/battle/') && clean.endsWith('_2f.png')) {
          this.naturalWidth = 96;
          this.naturalHeight = 48;
        } else {
          this.naturalWidth = 128;
          this.naturalHeight = 128;
        }
        this.width = this.naturalWidth;
        this.height = this.naturalHeight;
        loadedImages.set(clean, this);
        if (typeof this.onload === 'function') this.onload();
      } else {
        if (typeof this.onerror === 'function') this.onerror();
      }
    }
    get src() { return this._src; }
  }

  const sandbox = {
    window: null,
    console,
    Math,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    Image: MockImage,
    localStorage: {
      _m: {},
      getItem(k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; },
      setItem(k, v) { this._m[k] = String(v); },
      removeItem(k) { delete this._m[k]; },
    },
    document: {
      createElement(tag) {
        if (tag === 'canvas') {
          const c = makeTracingCtx();
          return { width: 320, height: 240, style: {}, getContext: () => c, toDataURL: () => 'data:image/png;base64,' };
        }
        return { style: {}, appendChild: noop, removeChild: noop, click: noop, addEventListener: noop };
      },
      getElementById() { return null; },
      body: { appendChild: noop, removeChild: noop },
    },
  };
  sandbox.window = sandbox;
  sandbox.TSG = {};

  const scripts = [
    'src/config.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/skills.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/roster_ext.js',
    'src/data/roster_catalog_200.js',
    'src/data/town_roster_npcs.js',
    'src/engine/buffs.js',
    'src/engine/assets.js',
    'src/engine/portrait_variants.js',
    'src/engine/sprites.js',
    'src/engine/actor_anim.js',
    'src/engine/renderer.js',
    'src/engine/save.js',
    'src/engine/battle.js',
    'src/scenes/chronicle_ui.js',
    'src/scenes/world.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
  ];
  for (const rel of scripts) {
    const abs = path.join(ROOT, rel);
    vm.runInNewContext(fs.readFileSync(abs, 'utf8'), sandbox, { filename: abs });
  }

  sandbox.TSG.Audio = {
    playSFX: noop,
    playBGM: noop,
    stopBGM: noop,
    setIntensity: noop,
    setTempoScale: noop,
  };
  sandbox.TSG.Game = {
    toast: noop,
    exitTown: noop,
    goTitle: noop,
    enterTown: noop,
    enterDungeon: noop,
    fastTravelToTown: noop,
  };

  return { TSG: sandbox.TSG, sandbox };
}

function main() {
  const { TSG } = loadGameSandbox();
  const R = TSG.Renderer;
  const B = TSG.Battle;

  // ── Item 13: 将录恢复完整 244 人库 + 解锁门控（未出场不暴露） ──
  const fresh = TSG.Save.normalize({
    chapterIdx: 0,
    gold: 300,
    sp: 55,
    party: [TSG.createGeneral('liubei', 1)],
    reserves: [],
    townOwners: { taoyuan: 'shu' },
    rosterSeen: {},
    rosterStatus: {},
    items: {},
    gearBag: [],
  });
  const initCounts = TSG.Roster.getCounts(fresh);
  assert.strictEqual(initCounts.total, 261, '将录包含原 244 人与增补 17 人');
  assert.strictEqual(initCounts.seen, 1, '新开局仅刘备已收录');
  assert.strictEqual(TSG.Roster.getStatusBadge(fresh, 'liubei').label, '已招募');
  assert.strictEqual(TSG.Roster.getStatusBadge(fresh, 'guanyu'), null, '未出场关羽无徽章');
  assert.strictEqual(TSG.Roster.isUnlocked(fresh, 'xunyou'), false, 'L3 荀攸未出场应为未解锁');

  TSG.ChronicleUI.reset();
  TSG.ChronicleUI.tab = 'roster';
  const listInit = TSG.ChronicleUI.getFilteredRosterEntries(fresh);
  assert.strictEqual(listInit.length, 1);
  assert.strictEqual(listInit[0].id, 'liubei');
  const rCtx = makeTracingCtx();
  TSG.ChronicleUI.render(rCtx, 960, 640, R, fresh);
  assert.ok(rCtx._texts.some((t) => t.text.includes('1/261')), '页签/顶栏必须显示 1/261');
  assert.ok(!rCtx._texts.some((t) => t.text.includes('已招募')), '将录不展示已招募标签');
  assert.ok(!rCtx._texts.some((t) => t.text.includes('荀攸') || t.text.includes('关羽')), '未出场武将绝不得暴露');

  // 交战后标「已交战」，NPC 结识后标「已登场」，招募后标「已招募」
  B.start(fresh, [TSG.createGeneral('chengyuanzhi', 3), TSG.createGeneral('shanzei', 2)], { isSiege: false, skipRivalDialogue: true }, () => {});
  assert.strictEqual(TSG.Roster.getStatusBadge(fresh, 'chengyuanzhi').label, '已交战');
  assert.strictEqual(TSG.Roster.isUnlocked(fresh, 'shanzei'), false, '通用兵种不应入将录');
  TSG.Roster.markStatus(fresh, 'xunyou', 'appeared');
  assert.strictEqual(TSG.Roster.getStatusBadge(fresh, 'xunyou').label, '已登场');
  assert.strictEqual(TSG.Roster.getCounts(fresh).seen, 3);
  TSG.Roster.markStatus(fresh, 'chengyuanzhi', 'recruited');
  assert.strictEqual(TSG.Roster.getStatusBadge(fresh, 'chengyuanzhi').label, '已招募');
  const afterList = TSG.ChronicleUI.getFilteredRosterEntries(fresh);
  assert.strictEqual(afterList.length, 3);

  // ── Item 14: 主地图与城内小人重构 ──
  // 预热刘备 _2f 素材
  TSG.Assets.get('battle', 'liubei_2f');
  const specLB = TSG.Sprites.getOverworldSpriteSpec({ id: 'liubei' });
  assert.strictEqual(specLB.tileSize, 32);
  assert.strictEqual(specLB.renderWidth, 36);
  assert.strictEqual(specLB.renderHeight, 36);
  assert.strictEqual(specLB.footAnchorX, 16);
  assert.strictEqual(specLB.footAnchorY, 30);
  assert.strictEqual(specLB.tier, 'walk_24');
  assert.strictEqual(specLB.walkFrames, 4);

  const owCtx = makeTracingCtx();
  TSG.ActorAnim.drawOverworldActor(owCtx, { id: 'liubei', color: '#3fb950' }, 'left', 1, 100, 100, 2, { moving: true });
  assert.ok(owCtx._drawImages.length >= 1 || owCtx._rects.length > 40, '主角应使用地图行走点阵');
  // 城内老人 NPC 走 24×24 新四向精灵（离屏烘焙 drawImage 或直接像素绘制，规格 36×36）
  const npcCtx = makeTracingCtx();
  TSG.ActorAnim.drawOverworldActor(npcCtx, { id: 'elder', color: '#8f9db5' }, 'down', 0, 64, 64, 2, { roleKind: 'info' });
  assert.ok(npcCtx._drawImages.length >= 1 || npcCtx._rects.length > 40, '城内居民应渲染高精度 24×24 四向像素小人');
  if (npcCtx._drawImages.length >= 1) {
    const npcCall = npcCtx._drawImages[0];
    assert.strictEqual(npcCall[npcCall.length - 2], 36, 'NPC 绘制宽度必须统一为 36px');
    assert.strictEqual(npcCall[npcCall.length - 1], 36, 'NPC 绘制高度必须统一为 36px');
  }
  // 验证交互时 NPC 自动转向
  TSG.TownWalkScene.enter(fresh, TSG.TOWNS.taoyuan);
  const npcInfo = TSG.TownWalkScene.npcs.find((n) => n.kind === 'info');
  assert.ok(npcInfo, '桃园村必须有 info NPC');
  TSG.TownWalkScene.dir = 'right';
  TSG.TownWalkScene.interactWithNpc(npcInfo);
  assert.strictEqual(npcInfo.dir, 'left', '对话时 NPC 应自动转向面向玩家');

  // ── Item 15: 客栈休息防重复扣费 ──
  const innParty = TSG.createGeneral('liubei', 5);
  const innState = TSG.Save.normalize({
    chapterIdx: 0,
    gold: 500,
    sp: 999,
    party: [innParty],
    reserves: [],
    townOwners: { zhuojun: 'shu' },
    items: {},
    gearBag: [],
  });
  innState.sp = TSG.getMaxSP(innParty, innState);
  innParty.soldiers = innParty.maxSoldiers;
  innParty.wounded = false;
  assert.strictEqual(TSG.needsInnRest(innState).needed, false);

  TSG.TownWalkScene.enter(innState, TSG.TOWNS.zhuojun);
  const goldBefore1 = innState.gold;
  TSG.TownWalkScene.openService('inn');
  assert.strictEqual(innState.gold, goldBefore1, 'TownWalk 满血满SP时严禁扣费');
  assert.ok(TSG.TownWalkScene.dialogQueue[0].text.includes('您已经不需要休息了'), 'TownWalk 必须提示您已经不需要休息了');

  TSG.TownScene.enter(innState, TSG.TOWNS.zhuojun, false);
  TSG.TownScene.mode = 'menu';
  TSG.TownScene.idx = 0;
  const goldBefore2 = innState.gold;
  TSG.TownScene.handleKey('confirm');
  assert.strictEqual(innState.gold, goldBefore2, 'TownScene 满血满SP时严禁扣费');
  assert.ok(TSG.TownScene.message.includes('您已经不需要休息了'), 'TownScene 必须提示您已经不需要休息了');

  // 损兵后正常扣费并恢复
  innParty.soldiers = Math.max(1, innParty.maxSoldiers - 100);
  TSG.TownScene.mode = 'menu';
  TSG.TownScene.idx = 0;
  TSG.TownScene.handleKey('confirm');
  assert.ok(innState.gold < goldBefore2, '损兵后休息必须正常扣费');
  assert.strictEqual(innParty.soldiers, innParty.maxSoldiers, '休息后兵力应回满');

  // ── Item 16: 残兵战斗逻辑修正 ──
  const remnantAttacker = TSG.createGeneral('shanzei', 3);
  remnantAttacker.soldiers = 5;
  const fullDefender = TSG.createGeneral('liubei', 3);
  const sf5 = B.getSoldierStrengthFactor(remnantAttacker);
  assert.ok(sf5.isRemnant && sf5.isCriticalRemnant && sf5.remnantMult <= 0.15, '5兵残兵折损因子必须显著衰减');
  const remSt = TSG.Save.normalize({
    chapterIdx: 0,
    gold: 300,
    party: [fullDefender],
    reserves: [],
    formation: 'san',
  });
  B.start(remSt, [remnantAttacker], { isSiege: false, skipRivalDialogue: true }, () => {});
  // 模拟战中被打残至 5 兵（避开 B.start 最低开场 10 兵钳位）
  remnantAttacker.soldiers = 5;
  let maxRemnantDmg = 0;
  for (let i = 0; i < 40; i++) {
    const r = B.calcPhysDamage(remnantAttacker, fullDefender, 'enemy', 0, 0);
    if (r.dmg > maxRemnantDmg) maxRemnantDmg = r.dmg;
  }
  assert.ok(maxRemnantDmg <= 10, `5兵残兵最高伤害不得超过 10（实际 ${maxRemnantDmg}）`);
  // 普通残兵溃散判定（多轮抽样应触发至少一次）
  let routedCount = 0;
  for (let i = 0; i < 50; i++) {
    if (B.checkResidualRout(remnantAttacker, 'enemy')) routedCount++;
  }
  assert.ok(routedCount >= 10, '5兵普通敌兵应能高频触发军心溃散');

  // ── Item 17: 阵法人数门槛（满 5 人成阵） ──
  const p3 = [TSG.createGeneral('liubei', 12), TSG.createGeneral('guanyu', 12), TSG.createGeneral('zhangfei', 12)];
  const s3 = TSG.Save.normalize({ chapterIdx: 0, gold: 500, party: p3, reserves: [TSG.createGeneral('zhaoyun', 12), TSG.createGeneral('zhugeliang', 12)], formation: 'yulin' });
  assert.strictEqual(s3.formation, 'san', 'Save.normalize 必须将不足5人存档强置为散开阵');
  assert.strictEqual(TSG.canUseFormation(s3, 'yulin').ok, false);
  assert.ok(TSG.canUseFormation(s3, 'yulin').reason.includes('5 人'));
  assert.strictEqual(TSG.getEffectiveFormation(s3).id, 'san');
  // 即使强行写入 state.formation='yulin'，战斗内也必须中和为 san
  s3.formation = 'yulin';
  B.start(s3, [TSG.createGeneral('shanzei', 5)], { isSiege: false, skipRivalDialogue: true }, () => {});
  assert.strictEqual(B.getEffectiveFormation().id, 'san', '不足5人战斗内必须强制散开阵');
  B.phase = 'subForm';
  B.subIdx = TSG.FORMATION_ORDER.indexOf('yulin');
  B.handleKey('confirm');
  assert.ok(B.msgQueue[B.msgQueue.length - 1].text.includes('5 人'), '战斗切阵不足5人必须提示');
  // 世界菜单切阵拦截
  TSG.WorldScene.state = s3;
  TSG.WorldScene.mode = 'menu';
  TSG.WorldScene.menuIdx = 3;
  TSG.WorldScene.handleKey('confirm');
  assert.strictEqual(s3.formation, 'san');
  assert.ok(TSG.WorldScene.message.includes('5 人'));
  // 凑满 5 人后可启用阵法；调离回 4 人时自动恢复 san
  s3.party.push(s3.reserves.shift(), s3.reserves.shift());
  assert.strictEqual(s3.party.length, 5);
  assert.strictEqual(TSG.canUseFormation(s3, 'yulin').ok, true);
  s3.formation = 'yulin';
  assert.strictEqual(TSG.getEffectiveFormation(s3).id, 'yulin');
  TSG.TownScene.enter(s3, TSG.TOWNS.zhuojun, false);
  TSG.TownScene.mode = 'formation';
  TSG.TownScene.subIdx = 4;
  TSG.TownScene.swapIdx = 4;
  TSG.TownScene.handleKey('confirm');
  assert.strictEqual(s3.party.length, 4);
  assert.strictEqual(s3.formation, 'san', '调离至不足5人必须自动恢复散开阵');

  // ── Item 18: 早期血量/兵力曲线回收 ──
  const wildLv2State = TSG.Save.normalize({ chapterIdx: 0, gold: 300, party: [TSG.createGeneral('liubei', 2)], reserves: [] });
  const wLv2Enemy = TSG.createGeneral('shanzei', 2);
  B.start(wildLv2State, [wLv2Enemy], { isSiege: false, skipRivalDialogue: true }, () => {});
  assert.ok(wLv2Enemy.maxSoldiers < 350, `Lv.2 野怪兵力必须 < 350（实际 ${wLv2Enemy.maxSoldiers}）`);
  const qfEnemy = TSG.createGeneral('chengyuanzhi', 4);
  B.start(wildLv2State, [qfEnemy], { isSiege: true, townId: 'qingfeng', skipRivalDialogue: true }, () => {});
  assert.ok(qfEnemy.maxSoldiers < 950, `清风寨主将兵力必须 < 950（实际 ${qfEnemy.maxSoldiers}）`);
  const gzBoss = TSG.createGeneral('zhangjiao', 5);
  B.start(wildLv2State, [gzBoss], { isSiege: true, townId: 'guangzong', skipRivalDialogue: true }, () => {});
  assert.ok(gzBoss.maxSoldiers < 1800, `广宗张角普通难度兵力必须 < 1800（实际 ${gzBoss.maxSoldiers}）`);

  // ── Item 19: 武器锁定规则（防具不设限） ──
  // 校验全部 TSG.GENERALS 初始配装 100% 符合武器锁定
  Object.keys(TSG.GENERALS).forEach((gid) => {
    const tpl = TSG.GENERALS[gid];
    if (tpl.weapon) {
      const chk = TSG.canUnitEquipItem(tpl, tpl.weapon);
      assert.ok(chk.ok, `武将 ${gid}(${tpl.name}) 默认武器 ${tpl.weapon} 违反锁定规则: ${chk.reason}`);
    }
  });
  const gy = TSG.createGeneral('guanyu', 5);
  assert.strictEqual(TSG.canUnitEquipItem(gy, 'qinglongdao').ok, true, '关羽应可装备青龙偃月刀');
  for (const badW of ['duanjian', 'tieqiang', 'luorigong', 'baiyushan']) {
    const badChk = TSG.canUnitEquipItem(gy, badW);
    assert.strictEqual(badChk.ok, false, `关羽不得装备 ${badW}`);
    assert.ok(badChk.reason.includes('关羽') && badChk.reason.includes('刀'));
  }
  // 防具全槽位不限
  for (const armorId of ['fengchikui', 'huangjinkai', 'xuantiedun', 'chitu', 'sunzi']) {
    assert.strictEqual(TSG.canUnitEquipItem(gy, armorId).ok, true, `防具/宝物 ${armorId} 不得限制`);
  }
  // 装备面板置灰并展示原因
  const eqState = TSG.Save.normalize({
    chapterIdx: 0,
    gold: 300,
    party: [gy],
    reserves: [],
    gearBag: [{ id: 'tieqiang', plus: 0 }, { id: 'gangdao', plus: 0 }],
  });
  const eqCtx = makeTracingCtx();
  R.drawEquipScreen(eqCtx, 44, 52, 872, 536, eqState, { focus: 'bag', genIdx: 0, slotIdx: 0, bagIdx: 0 });
  assert.ok(eqCtx._texts.some((t) => t.text.includes('铁枪') && t.text.includes('[不可用]')), '不可用武器须标注 [不可用]');
  assert.ok(eqCtx._texts.some((t) => t.text.includes('不可装备') && t.text.includes('关羽仅限装备[刀]')), '详情区须渲染不可装备原因');
  // TownScene 拦截穿戴
  TSG.TownScene.enter(eqState, TSG.TOWNS.zhuojun, false);
  TSG.TownScene.mode = 'equip';
  TSG.TownScene.equipUI = { focus: 'bag', genIdx: 0, slotIdx: 0, bagIdx: 0 };
  TSG.TownScene.handleKey('confirm');
  assert.strictEqual(gy.equip.weapon, 'huanshoudao', '拦截后原武器不得改变');
  assert.strictEqual(eqState.gearBag.length, 2, '拦截后背包数量不得减少');
  assert.ok(TSG.TownScene.message.includes('关羽仅限装备[刀]'));

  console.log('verify_020_1226_debug_part2 PASS ' + JSON.stringify({
    item13_roster: `total=${initCounts.total}, init=${initCounts.seen}, after=${afterList.length}`,
    item14_overworld: `spec=${specLB.renderWidth}x${specLB.renderHeight}, tier=${specLB.tier}, npcTurn=${npcInfo.dir}`,
    item15_inn: `fullBlocked=true, damagedCharged=true`,
    item16_remnant: `5兵maxDmg=${maxRemnantDmg}, routHits=${routedCount}/50`,
    item17_formation: `minParty=5, saveReset=san, battleBlock=true, dropAutoReset=san`,
    item18_earlyHp: `wildLv2=${wLv2Enemy.maxSoldiers}, qingfeng=${qfEnemy.maxSoldiers}, guangzong=${gzBoss.maxSoldiers}`,
    item19_weaponLock: `allGeneralsValid=true, guanyuBladeOnly=true, armorFree=true`,
  }));
}

main();
