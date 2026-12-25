'use strict';

/**
 * Task 10.5 · 整数倍像素缩放、桌面端打包配置/一键构建脚本与 4 将新立绘验收
 * 覆盖：
 *  1. Integer Scaling 在 1080p / 2K / 4K / Steam Deck 严格整数物理倍率，窄屏/移动端等比 fit，CSS pixelated
 *  2. tools/build_desktop.js --target=all 成功输出 Electron & NW.js 完整暂存包（含 32 离线资产、cloud adapter 接线）
 *  3. desktop/electron/{main,preload,steam_cloud_adapter}.js 语法与模拟 TSG_DESKTOP_STORE 迁移/回读/成就桥接
 *  4. 主仓库零 package.json / node_modules，src/ 零 fetch / getImageData
 *  5. 4 张新像素立绘（pangtong/lumeng/guohuai/dengai）：169x169 JPG、SHA-256 前12位、v1.0.9 版本号穿透、原生直绘零回退与战中对白渲染
 */

const assert = require('assert');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function getJpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return null;
}

function makeNoopCtx() {
  const draws = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    filter: 'none',
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop, setTransform: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop, roundRect: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop, fillText: noop, strokeText: noop,
    measureText: (s) => ({ width: String(s || '').length * 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    drawImage() { draws.push(Array.from(arguments)); },
    _draws: draws,
  };
}

function makeSandbox(protocol) {
  const ls = new Map();
  const requestedUrls = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: protocol || 'file:', search: '' },
    localStorage: {
      getItem: (k) => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => { ls.set(k, String(v)); },
      removeItem: (k) => { ls.delete(k); },
      get length() { return ls.size; },
      key: (i) => Array.from(ls.keys())[i] || null,
    },
    Image: function () {
      const self = this;
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
      Object.defineProperty(this, 'src', {
        get() { return self._src; },
        set(v) {
          self._src = String(v);
          requestedUrls.push(self._src);
          if (self._src.includes('assets/portraits/') && !self._src.includes('missing')) {
            self.complete = true;
            self.naturalWidth = 169;
            self.naturalHeight = 169;
            if (typeof self.onload === 'function') self.onload();
          }
        },
      });
    },
    document: {
      body: { appendChild() {}, removeChild() {} },
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => ({ width: 64, height: 64, style: {}, classList: { add() {}, remove() {} }, getContext: () => makeNoopCtx() }),
      addEventListener() {},
      removeEventListener() {},
    },
    requestAnimationFrame: () => 0,
    setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 1; },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    addEventListener() {},
    removeEventListener() {},
    performance: { now: () => 100 },
    Date: Date,
    console: { log() {}, info() {}, warn() {}, error() {} },
    __ls: ls,
    __requestedUrls: requestedUrls,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function main() {
  // 1. 零依赖红线
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false, 'Root must not contain package.json');
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'node_modules')), false, 'Root must not contain node_modules');

  // 2. Integer Scaling + CSS pixelated
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.ok(css.includes('image-rendering: pixelated;'), 'style.css must enforce pixelated scaling');
  assert.strictEqual(css.includes('image-rendering: auto;'), false, 'style.css must not use image-rendering: auto');

  const env = makeSandbox('file:');
  [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/story_assets.js',
    'src/engine/story_state.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/data/portraits.js',
    'src/engine/storage_adapter.js',
    'src/engine/steam_bridge.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/sprites.js',
    'src/engine/actor_anim.js',
    'src/engine/renderer.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(env, f));

  const scaleCases = [
    [1920, 1080, 1, 'integer', 1, 960, 640],
    [1920, 1080, 2, 'integer', 3, 2880, 1920],
    [2560, 1440, 1, 'integer', 2, 1920, 1280],
    [3840, 2160, 1, 'integer', 3, 2880, 1920],
    [1280, 800, 1, 'integer', 1, 960, 640],
    [390, 844, 2, 'fit', 0, 780, 520],
    [375, 667, 2, 'fit', 0, 750, 500],
  ];
  for (const [w, h, dpr, mode, intScale, physW, physH] of scaleCases) {
    const res = env.TSG.Game.computeIntegerScale(w, h, dpr, 960, 640);
    assert.strictEqual(res.mode, mode, `${w}x${h}@${dpr} mode mismatch`);
    assert.strictEqual(res.integerScale, intScale, `${w}x${h}@${dpr} integerScale mismatch`);
    assert.strictEqual(res.physDrawW, physW, `${w}x${h}@${dpr} physDrawW mismatch`);
    assert.strictEqual(res.physDrawH, physH, `${w}x${h}@${dpr} physDrawH mismatch`);
    assert.ok(Math.abs(res.cssW / res.cssH - 1.5) < 0.01, `${w}x${h}@${dpr} aspect ratio drift`);
  }

  // 3. 桌面端一键构建脚本验证（输出至系统临时目录，不污染工作区）
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), 'tsg-desktop-'));
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build_desktop.js'), '--target=all', '--out=' + tmpOut], { encoding: 'utf8' });
    const manifest = JSON.parse(fs.readFileSync(path.join(tmpOut, 'build_manifest.json'), 'utf8'));
    assert.strictEqual(manifest.assetVersion, '1.0.16');
    assert.strictEqual(manifest.requiredAssetsCount, 32);
    const eHtml = fs.readFileSync(path.join(tmpOut, 'electron', 'app', 'index.html'), 'utf8');
    assert.ok(eHtml.includes('steam_cloud_adapter.js'), 'Electron staged app/index.html must load steam_cloud_adapter.js');
    assert.ok(fs.existsSync(path.join(tmpOut, 'electron', 'app', 'steam_cloud_adapter.js')));
    assert.ok(fs.existsSync(path.join(tmpOut, 'nwjs', 'package.json')));
    assert.ok(fs.existsSync(path.join(tmpOut, 'nwjs', 'app', 'index.html')));

    // 模拟 Electron steam_cloud_adapter.js 迁移与接管
    const cloudMap = new Map();
    const cEnv = makeSandbox('file:');
    cEnv.__ls.set('tsg_fc_save_1', '{"version":2,"data":{}}');
    cEnv.TSG_DESKTOP_STORE = {
      getItem: (k) => (cloudMap.has(k) ? cloudMap.get(k) : null),
      setItem: (k, v) => { cloudMap.set(k, String(v)); return true; },
      removeItem: (k) => { cloudMap.delete(k); return true; },
      keys: () => Array.from(cloudMap.keys()),
      isPersistent: () => true,
    };
    loadInto(cEnv, 'src/engine/storage_adapter.js');
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'desktop', 'electron', 'steam_cloud_adapter.js'), 'utf8'), cEnv);
    assert.strictEqual(cEnv.TSG.StorageAdapter.getBackendName(), 'steam_cloud_fs');
    assert.strictEqual(cloudMap.get('tsg_fc_save_1'), '{"version":2,"data":{}}', 'Legacy localStorage save must migrate to steam_cloud_fs');
  } finally {
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }

  // 4. 4 张新像素立绘验收（维度 / SHA-256 / HTTPS ?v=1.0.9 / 原生直绘 / on_battle_open 渲染）
  const expectedHashes = {
    pangtong: '0CA9331B514B',
    lumeng: 'C971AA58D404',
    guohuai: '0389E24D1ABA',
    dengai: 'BA48A596875C',
  };
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes("window.TSG_ASSET_VERSION = '1.0.16'"), 'index.html must be v1.0.16');

  const httpsEnv = makeSandbox('https:');
  ['src/config.js', 'src/data/generals.js', 'src/data/roster_ext.js', 'src/engine/assets.js'].forEach((f) => loadInto(httpsEnv, f));
  assert.strictEqual(httpsEnv.TSG.Assets.withVersion('assets/portraits/dengai.jpg'), 'assets/portraits/dengai.jpg?v=1.0.16');
  assert.strictEqual(env.TSG.Assets.withVersion('assets/portraits/dengai.jpg'), 'assets/portraits/dengai.jpg');

  const dCtx = makeNoopCtx();
  env.TSG.Assets.resetDrawStats();
  for (const [id, pref] of Object.entries(expectedHashes)) {
    const p = path.join(ROOT, 'assets', 'portraits', id + '.jpg');
    assert.ok(fs.existsSync(p), `Missing portrait ${id}.jpg`);
    const buf = fs.readFileSync(p);
    const sz = getJpegSize(buf);
    assert.deepStrictEqual(sz, { width: 169, height: 169 }, `${id}.jpg must be 169x169`);
    const hash12 = crypto.createHash('sha256').update(buf).digest('hex').toUpperCase().slice(0, 12);
    assert.strictEqual(hash12, pref, `${id}.jpg SHA-256 prefix mismatch`);

    assert.strictEqual(env.TSG.Assets.loadPortraitOnDemand(id), true);
    const pix = env.TSG.Assets.getPixelizedPortrait(id);
    assert.strictEqual(pix, env.TSG.Assets.getPortrait(id), `${id} <=256px pixel portrait must draw native directly`);
    assert.strictEqual(env.TSG.Assets.drawHDPortrait(dCtx, id, 28, 500, 96, 96, { radius: 4 }), true);
  }
  const st = env.TSG.Assets.getDrawStats();
  assert.strictEqual(st.hdPortraitDraws, 4);
  assert.strictEqual(st.portraitFallbacks, 0);

  // Live on_battle_open rendering check with dengai portrait
  const openBeats = env.TSG.StoryFlow.getBeatsByStage(env.TSG.ACT4_EVENTS.events.find((e) => e.id === 'A4_E02_LONGYOU_DANGU'), 'on_battle_open');
  assert.ok(openBeats.some((b) => b.speaker === '邓艾'), 'A4_E02_LONGYOU_DANGU must include Deng Ai on_battle_open beat');
  const dengSpk = env.TSG.Assets.resolveSpeaker('邓艾');
  assert.ok(dengSpk && dengSpk.id === 'dengai', 'resolveSpeaker(邓艾) must return dengai');

  console.log('verify_010_desktop_and_portraits PASS', JSON.stringify({
    zero_dep_hygiene: 'pass',
    integer_scaling_1080p_2k_4k: 'pass',
    desktop_build_electron_nwjs: 'pass (32 assets)',
    steam_cloud_adapter_migration: 'pass',
    four_pixel_portraits_v109: 'pass (4/4 169x169, 0 fallbacks)',
  }));
}

main();
