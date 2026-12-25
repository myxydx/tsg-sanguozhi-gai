'use strict';

/**
 * Task 12.5 · 零依赖 Steam 商店页标准画面自动截屏工具
 * 调用本机 Edge / Chrome 无头模式，在 1920x1080 整数缩放视口下截取 6 张核心画面：
 *   title / world / town / battle / battle_open / chronicle
 * 用法：
 *   node tools/capture_store_screenshots.js [--dry-run] [--out=preview/screenshots]
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCENES = ['title', 'world', 'town', 'battle', 'battle_open', 'chronicle'];

const BROWSER_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    outDir: path.join(ROOT, 'preview', 'screenshots'),
    width: 1920,
    height: 1080,
  };
  for (const a of argv) {
    if (a === '--dry-run') opts.dryRun = true;
    else if (a.startsWith('--out=')) opts.outDir = path.resolve(ROOT, a.slice(6));
    else if (a.startsWith('--size=')) {
      const [w, h] = a.slice(7).split('x').map((n) => parseInt(n, 10));
      if (w > 0 && h > 0) { opts.width = w; opts.height = h; }
    }
  }
  return opts;
}

function findBrowser() {
  for (const p of BROWSER_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function getPngDims(buf) {
  if (!buf || buf.length < 24) return null;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.slice(0, 8).equals(sig)) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}

function fileUrlWithCapture(scene) {
  const abs = path.join(ROOT, 'index.html').replace(/\\/g, '/');
  return 'file:///' + abs + '?capture=' + encodeURIComponent(scene);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const browser = findBrowser();
  fs.mkdirSync(opts.outDir, { recursive: true });

  const plan = SCENES.map((scene, idx) => ({
    index: idx + 1,
    scene,
    url: fileUrlWithCapture(scene),
    outFile: path.join(opts.outDir, `store_${String(idx + 1).padStart(2, '0')}_${scene}.png`),
  }));

  if (opts.dryRun || !browser) {
    const manifest = {
      mode: opts.dryRun ? 'DRY_RUN' : 'NO_BROWSER',
      browserFound: browser || null,
      viewport: { width: opts.width, height: opts.height },
      shots: plan.map((p) => ({ index: p.index, scene: p.scene, file: path.basename(p.outFile), status: 'planned' })),
    };
    fs.writeFileSync(path.join(opts.outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
    console.log('CAPTURE_STORE_SCREENSHOTS', JSON.stringify(manifest));
    return;
  }

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsg-shot-profile-'));
  const results = [];
  try {
    for (const p of plan) {
      execFileSync(browser, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--allow-file-access-from-files',
        `--user-data-dir=${profileDir}`,
        `--window-size=${opts.width},${opts.height}`,
        '--virtual-time-budget=3500',
        `--screenshot=${p.outFile}`,
        p.url,
      ], { timeout: 30000, stdio: 'pipe' });
      const buf = fs.readFileSync(p.outFile);
      const dims = getPngDims(buf);
      if (!dims || dims.width !== opts.width || dims.height !== opts.height) {
        throw new Error(`Invalid screenshot ${p.outFile}: ${JSON.stringify(dims)}`);
      }
      results.push({ index: p.index, scene: p.scene, file: path.basename(p.outFile), width: dims.width, height: dims.height, bytes: buf.length, status: 'captured' });
    }
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true });
  }

  const manifest = {
    mode: 'CAPTURED',
    browser,
    viewport: { width: opts.width, height: opts.height },
    capturedAt: new Date().toISOString(),
    shots: results,
  };
  fs.writeFileSync(path.join(opts.outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log('CAPTURE_STORE_SCREENSHOTS', JSON.stringify({ mode: manifest.mode, count: results.length, outDir: opts.outDir }));
}

main();
