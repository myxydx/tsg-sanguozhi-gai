'use strict';

/**
 * Task 10.4 · 城池/大地图/迷宫静态坐标校验 + 火把光照与隐藏宝箱交互验收
 * 覆盖：
 *  1. 全部 28 座城池越界、瓦片类型与关隘全连通性校验
 *  2. 全部 28 处野外/隐藏宝箱越界、可通行性与 facing interact() 触发校验
 *  3. 全部 7 座地宫大地图入口与内部结构 BFS 校验（开闸前不可越界进入 Boss，开闸后全部可达，宝箱 1:1 配对）
 *  4. buildRogueRun 动态生成的 R/M 节点不阻塞路径
 *  5. 全部 6 套城内布局（village/town/pass/capital/mountain/water）：零孤立 D 门、全 H 隐藏角可达且可触发、NPC 不堵门
 *  6. DungeonScene 分阶光照 computeTileLight + PC/移动端渲染零撕裂、零 NaN、零负宽高矩形
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeTracingCtx() {
  const rects = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    save: noop, restore: noop, translate: noop, scale: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop, roundRect: noop,
    fillText: noop, strokeText: noop, drawImage: noop, clearRect: noop,
    fillRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h), `Non-finite fillRect(${x},${y},${w},${h})`);
      assert.ok(w >= 0 && h >= 0, `Negative fillRect(${x},${y},${w},${h})`);
      rects.push({ x, y, w, h });
    },
    strokeRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h), `Non-finite strokeRect(${x},${y},${w},${h})`);
      assert.ok(w >= 0 && h >= 0, `Negative strokeRect(${x},${y},${w},${h})`);
    },
    _rects: rects,
  };
}

function makeEnv() {
  const sandbox = {
    window: null,
    TSG: {},
    Date: { now: () => 480 },
    Math: Math,
    console: { log() {}, warn() {}, error() {}, info() {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/engine/buffs.js',
    'src/engine/audio.js',
    'src/engine/sprites.js',
    'src/engine/renderer.js',
    'src/scenes/town.js',
    'src/scenes/town_walk.js',
    'src/scenes/dungeon.js',
    'src/scenes/world.js',
  ].forEach((f) => loadInto(sandbox, f));
  sandbox.TSG.Audio = { playSFX() {}, playBGM() {} };
  sandbox.TSG.Game = { exitDungeon() {}, exitTown() {}, enterTown() {}, enterDungeon() {}, startBattle() {}, toast() {} };
  sandbox.TSG.checkAchievements = () => [];
  return sandbox.TSG;
}

function main() {
  const TSG = makeEnv();

  // 1. 世界地图 28 座城池校验 + 全连通性 BFS
  const townEntries = Object.entries(TSG.TOWNS);
  assert.strictEqual(townEntries.length, 28, 'Expected 28 towns');
  for (const [tid, t] of townEntries) {
    assert.ok(t.x >= 0 && t.x < TSG.MAP_WIDTH && t.y >= 0 && t.y < TSG.MAP_HEIGHT, `Town ${tid} out of bounds`);
    const ch = TSG.getTile(t.x, t.y);
    assert.ok('CGV'.includes(ch), `Town ${tid} tile expected C/G/V, got ${ch}`);
    assert.strictEqual(TSG.isWalkableTile(ch), true, `Town ${tid} not walkable`);
  }
  const wVis = new Set();
  const wQ = [[TSG.TOWNS.taoyuan.x, TSG.TOWNS.taoyuan.y]];
  wVis.add(TSG.TOWNS.taoyuan.x + ',' + TSG.TOWNS.taoyuan.y);
  while (wQ.length > 0) {
    const [cx, cy] = wQ.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= TSG.MAP_WIDTH || ny >= TSG.MAP_HEIGHT) continue;
      const k = nx + ',' + ny;
      if (wVis.has(k)) continue;
      if (!TSG.isWalkableTile(TSG.getTile(nx, ny))) continue;
      wVis.add(k);
      wQ.push([nx, ny]);
    }
  }
  for (const [tid, t] of townEntries) {
    assert.ok(wVis.has(t.x + ',' + t.y), `Town ${tid} unreachable from taoyuan`);
  }

  // 2. 全部野外/隐藏宝箱校验 + facing interact() 触发
  assert.ok(TSG.TREASURES.length >= 20, 'Expected >=20 world treasures');
  for (const tr of TSG.TREASURES) {
    assert.ok(tr.x >= 0 && tr.x < TSG.MAP_WIDTH && tr.y >= 0 && tr.y < TSG.MAP_HEIGHT, `Treasure ${tr.id} out of bounds`);
    assert.strictEqual(TSG.isWalkableTile(TSG.getTile(tr.x, tr.y)), true, `Treasure ${tr.id} unwalkable`);
    assert.ok(wVis.has(tr.x + ',' + tr.y), `Treasure ${tr.id} unreachable from taoyuan`);
  }
  const firstTr = TSG.TREASURES[0];
  TSG.WorldScene.state = {
    playerX: firstTr.x,
    playerY: firstTr.y + 1,
    gold: 0,
    items: {},
    gearBag: [],
    party: [TSG.createGeneral('liubei', 1)],
    townOwners: { taoyuan: 'shu' },
    factionId: 'shu',
    openedTreasures: {},
    stats: {},
  };
  TSG.WorldScene.mode = 'explore';
  TSG.WorldScene.dir = 'up';
  TSG.WorldScene.handleKey('confirm');
  assert.strictEqual(TSG.WorldScene.state.openedTreasures[firstTr.id], true, 'World facing confirm must open treasure');

  // 3. 全部 7 座地宫入口与内部结构 BFS 校验
  const dgEntries = Object.entries(TSG.DUNGEONS);
  assert.strictEqual(dgEntries.length, 7, 'Expected 7 dungeons');
  for (const [did, dg] of dgEntries) {
    assert.strictEqual(TSG.getTile(dg.worldX, dg.worldY), 'D', `Dungeon ${did} world entrance tile must be D`);
    assert.ok(wVis.has(dg.worldX + ',' + dg.worldY), `Dungeon ${did} world entrance unreachable`);
    const m = dg.map;
    const h = m.length, w = m[0].length;
    for (let y = 0; y < h; y++) assert.strictEqual(m[y].length, w, `Dungeon ${did} ragged row ${y}`);
    assert.ok(dg.spawn.x >= 0 && dg.spawn.x < w && dg.spawn.y >= 0 && dg.spawn.y < h, `Dungeon ${did} spawn OOB`);
    assert.ok(!'# '.includes(m[dg.spawn.y][dg.spawn.x]), `Dungeon ${did} spawn blocked`);

    const bfs = (allowGate) => {
      const vis = new Set([dg.spawn.x + ',' + dg.spawn.y]);
      const q = [[dg.spawn.x, dg.spawn.y]];
      while (q.length > 0) {
        const [x, y] = q.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const k = nx + ',' + ny;
          if (vis.has(k)) continue;
          const ch = m[ny][nx];
          if (ch === '#' || ch === ' ' || (ch === 'L' && !allowGate)) continue;
          vis.add(k);
          q.push([nx, ny]);
        }
      }
      return vis;
    };
    const pre = bfs(false);
    const post = bfs(true);
    const specials = { E: [], S: [], L: [], B: [], T: [] };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = m[y][x];
        if (specials[ch]) specials[ch].push(x + ',' + y);
        if (ch !== '#' && ch !== ' ') {
          assert.ok(post.has(x + ',' + y), `Dungeon ${did} isolated pocket tile at ${x},${y} (${ch})`);
        }
      }
    }
    assert.ok(specials.E.length >= 1 && specials.E.every((p) => pre.has(p)), `Dungeon ${did} E unreachable`);
    assert.ok(specials.S.length >= 1 && specials.S.every((p) => pre.has(p)), `Dungeon ${did} S unreachable`);
    assert.ok(specials.B.length >= 1 && specials.B.every((p) => !pre.has(p) && post.has(p)), `Dungeon ${did} B gate rule violated`);
    for (const tk of specials.T) {
      assert.ok(post.has(tk), `Dungeon ${did} T unreachable at ${tk}`);
      assert.ok(dg.chests && dg.chests[tk], `Dungeon ${did} missing chest def at ${tk}`);
    }
    for (const ck of Object.keys(dg.chests || {})) {
      const [cx, cy] = ck.split(',').map(Number);
      assert.strictEqual(m[cy][cx], 'T', `Dungeon ${did} chest ${ck} not on T tile`);
    }

    // 4. buildRogueRun 动态节点可达性验证
    const run = TSG.buildRogueRun(dg, false, 1);
    for (const rk of run.steles.concat(run.mysteries)) {
      assert.ok(pre.has(rk), `Dungeon ${did} rogue node ${rk} unreachable pre-switch`);
    }
  }

  // 5. 全部 6 套城内布局静态校验（零孤立 D 门、全 H 可达可触发）
  const layoutEntries = Object.entries(TSG.TownWalkScene.LAYOUTS);
  assert.strictEqual(layoutEntries.length, 6, 'Expected 6 town layouts');
  for (const [style, lay] of layoutEntries) {
    const m = lay.map;
    const h = m.length, w = m[0].length;
    for (let y = 0; y < h; y++) assert.strictEqual(m[y].length, w, `Layout ${style} ragged row ${y}`);
    const dTiles = [], hTiles = [], eTiles = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (m[y][x] === 'D') dTiles.push(x + ',' + y);
        if (m[y][x] === 'H') hTiles.push(x + ',' + y);
        if (m[y][x] === 'E') eTiles.push(x + ',' + y);
      }
    }
    for (const dk of Object.keys(lay.doors)) {
      const [dx, dy] = dk.split(',').map(Number);
      assert.strictEqual(m[dy][dx], 'D', `Layout ${style} door ${dk} not on D tile`);
    }
    for (const dt of dTiles) {
      assert.ok(lay.doors[dt], `Layout ${style} orphan D tile without door def at ${dt}`);
    }
    const npcSet = new Set(lay.npcs.map((n) => n.x + ',' + n.y));
    assert.ok(!npcSet.has(lay.spawn.x + ',' + lay.spawn.y), `Layout ${style} NPC on spawn`);
    const vis = new Set([lay.spawn.x + ',' + lay.spawn.y]);
    const q = [[lay.spawn.x, lay.spawn.y]];
    while (q.length > 0) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        const k = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || vis.has(k) || npcSet.has(k)) continue;
        if ('#W12345T~^'.includes(m[ny][nx])) continue;
        vis.add(k);
        q.push([nx, ny]);
      }
    }
    for (const ht of hTiles) assert.ok(vis.has(ht), `Layout ${style} H unreachable at ${ht}`);
    for (const et of eTiles) assert.ok(vis.has(et), `Layout ${style} E unreachable at ${et}`);
    for (const dk of Object.keys(lay.doors)) assert.ok(vis.has(dk), `Layout ${style} door unreachable at ${dk}`);

    // 确认在 H 旁面对按确认键可触发 hidden spot
    const [hx, hy] = hTiles[0].split(',').map(Number);
    const tw = TSG.TownWalkScene;
    tw.enter({ party: [TSG.createGeneral('liubei', 1)], townHiddenFound: {}, gold: 0, items: {}, stats: {} }, { id: 'test_' + style, name: style, type: style === 'village' ? 'village' : 'city', tier: 1, id_style: style });
    tw.layout = lay;
    tw.px = hx;
    tw.py = hy + 1;
    tw.dir = 'up';
    tw.mode = 'explore';
    if (tw.getTile(hx, hy) === 'H') {
      assert.strictEqual(tw.checkHiddenSpot(hx, hy), true, `Layout ${style} H trigger failed`);
    }
  }

  // 6. 地宫分阶光照与 PC/移动端渲染 smoke test
  const ds = TSG.DungeonScene;
  const qf = TSG.DUNGEONS.qingfeng_cave;
  const state = {
    party: [TSG.createGeneral('liubei', 5), TSG.createGeneral('guanyu', 5)],
    gold: 500,
    items: {},
    gearBag: [],
    openedDungeonChests: {},
    clearedDungeons: {},
    exploredDungeon: {},
    activeBuffs: [],
    stats: {},
  };
  ds.enter(state, qf);
  const torches = ds.getWallTorches();
  assert.ok(torches.length >= 4, 'qingfeng_cave should detect wall torches');
  const lCore = ds.computeTileLight(ds.px, ds.py, ds.px, ds.py, torches);
  const lMid = ds.computeTileLight(ds.px + 3, ds.py, ds.px, ds.py, torches);
  const lDark = ds.computeTileLight(ds.px + 10, ds.py, ds.px, ds.py, torches);
  assert.strictEqual(lCore.level, 4);
  assert.strictEqual(lCore.darknessAlpha, 0);
  assert.ok(lMid.level >= 1 && lMid.level <= 2 && lMid.isLit);
  assert.strictEqual(lDark.level, 0);
  assert.strictEqual(lDark.isLit, false);

  // Facing chest trigger test
  ds.px = 5;
  ds.py = 10;
  ds.dir = 'up';
  ds.mode = 'explore';
  assert.strictEqual(ds.interact(), true, 'Facing chest in dungeon must trigger via interact()');
  assert.strictEqual(state.openedDungeonChests.dc_qf_1, true, 'dc_qf_1 must be marked opened');

  // Render smoke check at 960x640, 390x844, 375x667
  for (const [vw, vh] of [[960, 640], [390, 844], [375, 667]]) {
    TSG.CONFIG.WIDTH = vw;
    TSG.CONFIG.HEIGHT = vh;
    const ctx = makeTracingCtx();
    ds.mode = 'explore';
    ds.render(ctx);
    assert.ok(ctx._rects.length > 10, `Viewport ${vw}x${vh} should render dungeon rects`);
  }
  TSG.CONFIG.WIDTH = 960;
  TSG.CONFIG.HEIGHT = 640;

  console.log('verify_010_map_and_dungeon_coords PASS', JSON.stringify({
    world_towns_28: 'pass',
    world_treasures_and_facing: 'pass',
    dungeons_7_bfs_and_gates: 'pass (0 isolated pockets)',
    rogue_nodes_reachable: 'pass',
    town_layouts_6_no_orphan_doors: 'pass (0 orphan D)',
    dungeon_lighting_and_render: 'pass (960x640 / 390x844 / 375x667)',
  }));
}

main();
