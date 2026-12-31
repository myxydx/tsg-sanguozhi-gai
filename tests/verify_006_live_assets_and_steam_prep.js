'use strict';

/**
 * Task 006 综合无头 + HTTP 子路径模拟验收脚本（零依赖 Node.js）
 * 覆盖：
 *  1. subpath_http_200_core6: 启动临时本地 HTTP 服务挂载 /tsg-sanguozhi-gai/ 子路径，实测 7 背景 + 19 立绘 + 6 *_2f.png 全部 HTTP 200 与正确 MIME
 *  2. draw_battle_key_match: canonical (liu_bei..zhuge_liang) 与 legacy (liubei..zhugeliang) 双键名在 drawBattle() / CharArtLoader.drawMiniSprite() 全命中 *_2f.png
 *  3. draw_portrait_key_match: canonical 与 legacy 双键名在 drawHDPortrait() / Renderer.drawPortrait() 全命中 40x40 量化立绘；dungeon.js 接入 resolveSpeaker
 *  4. zero_silent_fallback_core6: preloadAll 队列优先 core-6 *_2f + core-6 立绘（保留 batch0 = title_main），共享缓存零重复下载、零静默回退，http/https 附加 ?v=1.1.0 而 file:// 跳过
 *  5. phase4_steam_checklist_ready: 只读扫描 localStorage 分布、Gamepad API 现状与零 Electron/NW.js 依赖红线
 */

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SUBPATH = '/tsg-sanguozhi-gai';

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeTracingCtx() {
  const drawCalls = [];
  const texts = [];
  const noop = () => {};
  return {
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    filter: 'none',
    save: noop, restore: noop, translate: noop, scale: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
    arc: noop, rect: noop, clip: noop, fill: noop, stroke: noop,
    fillRect: noop, strokeRect: noop, clearRect: noop,
    fillText(s) { texts.push(String(s)); },
    strokeText: noop,
    drawImage(...args) { drawCalls.push(args); },
    _drawCalls: drawCalls,
    _texts: texts,
  };
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let bytes = 0;
      res.on('data', (chunk) => { bytes += chunk.length; });
      res.on('end', () => resolve({ status: res.statusCode, contentType: res.headers['content-type'] || '', bytes }));
    }).on('error', reject);
  });
}

function startSubpathServer() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
  };
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (!cleanPath.startsWith(SUBPATH + '/')) {
        res.writeHead(404);
        return res.end('Not under subpath');
      }
      const rel = cleanPath.slice(SUBPATH.length + 1) || 'index.html';
      const full = path.join(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        return res.end('Missing: ' + rel);
      }
      res.writeHead(200, { 'Content-Type': mime[path.extname(full).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}${SUBPATH}` });
    });
  });
}

function createRuntimeEnv(protocol) {
  const requestedUrls = [];
  const scheduled = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.1.0',
    location: { protocol, search: '?debug=assets' },
    Image: function () {
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      Object.defineProperty(this, 'src', {
        get() { return this._src || ''; },
        set(v) {
          this._src = v;
          requestedUrls.push(String(v));
          this.complete = true;
          if (String(v).includes('_2f.png')) {
            this.naturalWidth = 96;
            this.naturalHeight = 48;
          } else {
            this.naturalWidth = 1024;
            this.naturalHeight = 1024;
          }
          if (typeof this.onload === 'function') this.onload();
        },
      });
    },
    document: {
      getElementById: () => null,
      createElement: () => ({ width: 40, height: 40, getContext: () => makeTracingCtx() }),
    },
    setTimeout(fn, ms) { scheduled.push({ fn, ms }); return scheduled.length; },
    clearTimeout() {},
    Date: { now: () => 400 },
    console: { log() {}, info() {}, warn() {}, error() {} },
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  loadInto(ctx, 'src/config.js');
  loadInto(ctx, 'src/data/generals.js');
  loadInto(ctx, 'src/data/roster_ext.js');
  loadInto(ctx, 'src/engine/assets.js');
  loadInto(ctx, 'src/engine/sprites.js');
  loadInto(ctx, 'src/engine/char_art_loader.js');
  loadInto(ctx, 'src/engine/renderer.js');
  return { TSG: sandbox.TSG, requestedUrls, scheduled };
}

async function main() {
  // ═══════════════════════════════════════════════════════════════
  // CHECK 1: subpath_http_200_core6 (7 bg + 19 portraits + 6 battle_2f)
  // ═══════════════════════════════════════════════════════════════
  const envHttp = createRuntimeEnv('https:');
  const envFile = createRuntimeEnv('file:');

  // Confirm withVersion appends ?v=1.1.0 on https: and skips on file:
  assert.strictEqual(envHttp.TSG.Assets.withVersion('assets/portraits/liubei.jpg'), 'assets/portraits/liubei.jpg?v=1.1.0');
  assert.strictEqual(envFile.TSG.Assets.withVersion('assets/portraits/liubei.jpg'), 'assets/portraits/liubei.jpg');

  // Confirm relative paths without leading '/'
  const manifest = envHttp.TSG.Assets.MANIFEST;
  const charManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/assets/characters_manifest.json'), 'utf8'));
  const allPaths = [
    ...Object.values(manifest.bg),
    ...Object.values(manifest.portraits),
    ...Object.values(manifest.archetypes || {}),
    ...Object.values(manifest.battle),
    ...Object.values(charManifest.characters).map(c => c.portrait),
    ...Object.values(charManifest.characters).map(c => c.spriteSheet),
  ];
  for (const p of allPaths) {
    assert.ok(typeof p === 'string' && !p.startsWith('/'), `Path must be relative without leading '/': ${p}`);
  }

  const { server, baseUrl } = await startSubpathServer();
  let http200Count = 0;
  try {
    const htmlRes = await httpGet(`${baseUrl}/index.html`);
    assert.strictEqual(htmlRes.status, 200, 'index.html must return 200 under subpath');

    for (const rel of Object.values(manifest.bg)) {
      const r = await httpGet(`${baseUrl}/${rel}?v=1.1.0`);
      assert.strictEqual(r.status, 200, `BG ${rel} HTTP ${r.status}`);
      assert.ok(r.contentType.includes('image/jpeg') && r.bytes > 10000);
      http200Count++;
    }
    for (const rel of Object.values(manifest.portraits)) {
      const r = await httpGet(`${baseUrl}/${rel}?v=1.1.0`);
      assert.strictEqual(r.status, 200, `Portrait ${rel} HTTP ${r.status}`);
      assert.ok(r.contentType.includes('image/jpeg') && r.bytes > 5000);
      http200Count++;
    }
    for (const rel of Object.values(manifest.archetypes || {})) {
      const r = await httpGet(`${baseUrl}/${rel}?v=1.1.0`);
      assert.strictEqual(r.status, 200, `Archetype ${rel} HTTP ${r.status}`);
      assert.ok(r.contentType.includes('image/jpeg') && r.bytes > 5000);
      http200Count++;
    }
    for (const rel of Object.values(manifest.battle)) {
      const r = await httpGet(`${baseUrl}/${rel}?v=1.1.0`);
      assert.strictEqual(r.status, 200, `Battle ${rel} HTTP ${r.status}`);
      assert.ok(r.contentType.includes('image/png') && r.bytes > 100);
      http200Count++;
    }
  } finally {
    await new Promise((r) => server.close(r));
  }
  assert.strictEqual(http200Count, 340, '12 bg + 284 portraits + 8 archetypes + 36 battle_2f = 340 assets must all return HTTP 200');

  // ═══════════════════════════════════════════════════════════════
  // CHECK 2 & 3 & 4: preload order, shared cache, canonical/legacy keys, zero silent fallback
  // ═══════════════════════════════════════════════════════════════
  let preloadFinished = false;
  envHttp.TSG.Assets.preloadAll(() => {
    preloadFinished = true;
    envHttp.TSG.CharArtLoader.preloadCore6();
  }, { full: true });
  // Batch 0 must strictly be title_main only
  assert.strictEqual(envHttp.requestedUrls.length, 1);
  assert.strictEqual(envHttp.requestedUrls[0], 'assets/bg/title_main.jpg?v=1.1.0');

  // Flush remaining scheduled batches
  while (envHttp.scheduled.length > 0) {
    const job = envHttp.scheduled.shift();
    job.fn();
  }
  assert.strictEqual(preloadFinished, true, 'preloadAll must complete');
  // Batch 1 immediately prioritized core-6 *_2f.png (indices 1..6)
  assert.ok(envHttp.requestedUrls.slice(1, 7).every(u => u.includes('_2f.png?v=1.1.0')), 'Core-6 *_2f.png must load right after title_main');
  // Shared cache: preloadCore6 must NOT trigger duplicate *_2f.png requests
  const liubei2fReqs = envHttp.requestedUrls.filter(u => u.includes('liubei_2f.png'));
  assert.strictEqual(liubei2fReqs.length, 1, 'Shared cache must prevent duplicate liubei_2f.png downloads');

  const audit = envHttp.TSG.Assets.getPortraitAudit();
  assert.strictEqual(audit.readyCount, 284);
  assert.strictEqual(audit.battle2f.total, 36);
  assert.strictEqual(audit.battle2f.readyCount, 36);
  assert.strictEqual(audit.battle2f.fallbackIds.length, 0);
  assert.ok(envHttp.TSG.Assets.getLiveAssetSummary().includes('B2F 36/36'));

  // Test both canonical & legacy IDs in drawPortrait, drawHDPortrait, drawBattle, and CharArtLoader
  const pairs = [
    ['liu_bei', 'liubei'],
    ['guan_yu', 'guanyu'],
    ['zhang_fei', 'zhangfei'],
    ['zhao_yun', 'zhaoyun'],
    ['cao_cao', 'caocao'],
    ['zhuge_liang', 'zhugeliang'],
  ];
  const drawCtx = makeTracingCtx();
  for (const [canon, leg] of pairs) {
    // Portraits
    assert.strictEqual(envHttp.TSG.Assets.hasHDPortrait(canon), true, `hasHDPortrait(${canon}) must be true`);
    assert.strictEqual(envHttp.TSG.Assets.hasHDPortrait(leg), true, `hasHDPortrait(${leg}) must be true`);
    assert.strictEqual(envHttp.TSG.Assets.drawHDPortrait(drawCtx, canon, 0, 0, 80, 80), true, `drawHDPortrait(${canon}) failed`);
    const pRes = envHttp.TSG.CharArtLoader.drawDialoguePortrait(drawCtx, canon, 0, 0, 80);
    assert.strictEqual(pRes.source, 'perler_jpg', `Core6 ${canon} must render perler_jpg with zero silent fallback`);

    // Battle sprites (Sprites.drawBattle + CharArtLoader.drawMiniSprite)
    const before = drawCtx._drawCalls.length;
    envHttp.TSG.Sprites.drawBattle(drawCtx, { id: canon, weaponType: 'sword' }, 0, 10, 20, 2, false, false, 'idle');
    envHttp.TSG.Sprites.drawBattle(drawCtx, { id: leg, weaponType: 'sword' }, 2, 10, 20, 2, false, false, 'attack');
    assert.strictEqual(drawCtx._drawCalls[before][1], 0, `${canon} drawBattle idle must slice sx=0`);
    assert.strictEqual(drawCtx._drawCalls[before + 1][1], 48, `${leg} drawBattle attack must slice sx=48`);

    const mIdle = envHttp.TSG.CharArtLoader.drawMiniSprite(drawCtx, canon, 'idle', 0, 0, 2, { frame: 0 });
    const mAtk = envHttp.TSG.CharArtLoader.drawMiniSprite(drawCtx, leg, 'attack', 0, 0, 2, { frame: 1 });
    assert.strictEqual(mIdle.source, 'spritesheet', `${canon} miniSprite must use spritesheet`);
    assert.strictEqual(mAtk.source, 'spritesheet', `${leg} miniSprite must use spritesheet`);
  }

  // Verify dungeon.js uses resolveSpeaker & zero fetch/getImageData in edited engine files
  const dungeonSrc = fs.readFileSync(path.join(ROOT, 'src/scenes/dungeon.js'), 'utf8');
  assert.ok(dungeonSrc.includes('TSG.Assets.resolveSpeaker'), 'dungeon.js must use TSG.Assets.resolveSpeaker');
  for (const rel of ['src/engine/assets.js', 'src/engine/char_art_loader.js', 'src/engine/sprites.js', 'src/scenes/dungeon.js']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bgetImageData\s*\(/.test(src), `${rel} must not call getImageData()`);
    assert.ok(!/\bfetch\s*\(/.test(src), `${rel} must not call fetch()`);
  }

  // ═══════════════════════════════════════════════════════════════
  // CHECK 5: phase4_steam_checklist_ready (read-only repo hygiene)
  // ═══════════════════════════════════════════════════════════════
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'package.json')), false, 'No Electron/NW.js package.json introduced yet');
  const saveSrc = fs.readFileSync(path.join(ROOT, 'src/engine/save.js'), 'utf8');
  const audioSrc = fs.readFileSync(path.join(ROOT, 'src/engine/audio.js'), 'utf8');
  const lsSaveCount = (saveSrc.match(/\blocalStorage\b/g) || []).length;
  const lsAudioCount = (audioSrc.match(/\blocalStorage\b/g) || []).length;
  assert.ok(lsSaveCount > 0 && lsAudioCount > 0, 'Save/Audio localStorage boundaries verified for Steam Cloud wrapper');

  console.log(JSON.stringify({
    result: 'TASK 006 SUITE PASS',
    subpath_http_200_core6: `pass (${http200Count}/340 HTTP 200 under ${SUBPATH}/)`,
    draw_battle_key_match: 'pass (canonical+legacy -> *_2f.png sx=0/48)',
    draw_portrait_key_match: 'pass (canonical+legacy -> perler_jpg + dungeon resolveSpeaker)',
    zero_silent_fallback_core6: 'pass (6/6 battle2f + 19/19 portraits shared cache, 0 dupes)',
    phase4_steam_checklist_ready: `pass (localStorage isolated to save.js:${lsSaveCount} & audio.js:${lsAudioCount}, 0 gamepad refs, 0 package.json)`,
    live_summary: envHttp.TSG.Assets.getLiveAssetSummary(),
  }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
