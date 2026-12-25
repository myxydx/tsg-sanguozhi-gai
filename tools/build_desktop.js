'use strict';

/**
 * 零依赖桌面端打包暂存脚本（Electron / NW.js）
 * 严禁在主仓库根目录生成 package.json 或 node_modules/。
 * 用法：
 *   node tools/build_desktop.js [--target=electron|nwjs|all] [--out=dist/desktop]
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

const REQUIRED_BG = [
  'title_main.jpg',
  'battle_siege.jpg',
  'battle_cave.jpg',
  'battle_plain.jpg',
  'battle_forest.jpg',
  'battle_mountain.jpg',
  'battle_water.jpg',
];

const REQUIRED_PORTRAITS = [
  'liubei.jpg', 'guanyu.jpg', 'zhangfei.jpg', 'zhaoyun.jpg', 'caocao.jpg', 'zhugeliang.jpg',
  'pangtong.jpg', 'weiyan.jpg', 'zhangjiao.jpg', 'zhouyu.jpg', 'simayi.jpg', 'simayan.jpg',
  'zhangliao.jpg', 'zhugejin.jpg', 'luxun.jpg', 'lumeng.jpg', 'xiahouba.jpg', 'guohuai.jpg', 'dengai.jpg',
];

const REQUIRED_BATTLE_2F = [
  'liubei_2f.png', 'guanyu_2f.png', 'zhangfei_2f.png',
  'zhaoyun_2f.png', 'caocao_2f.png', 'zhugeliang_2f.png',
];

const NEW_PORTRAITS = ['pangtong.jpg', 'lumeng.jpg', 'guohuai.jpg', 'dengai.jpg'];

function parseArgs(argv) {
  let target = 'all';
  let outDir = path.join(ROOT, 'dist', 'desktop');
  for (const arg of argv) {
    if (arg.startsWith('--target=')) target = arg.slice('--target='.length).toLowerCase();
    else if (arg.startsWith('--out=')) outDir = path.resolve(arg.slice('--out='.length));
  }
  if (!['electron', 'nwjs', 'all'].includes(target)) {
    throw new Error('Invalid --target: ' + target);
  }
  return { target, outDir };
}

function sha256Prefix(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase().slice(0, 12);
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function walkJsFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJsFiles(p, out);
    else if (entry.name.endsWith('.js')) out.push(p);
  }
}

function validateSource() {
  if (fs.existsSync(path.join(ROOT, 'package.json'))) {
    throw new Error('Repository root must NOT contain package.json');
  }
  if (fs.existsSync(path.join(ROOT, 'node_modules'))) {
    throw new Error('Repository root must NOT contain node_modules/');
  }

  for (const f of REQUIRED_BG) {
    const p = path.join(ROOT, 'assets', 'bg', f);
    if (!fs.existsSync(p)) throw new Error('Missing required BG asset: ' + f);
  }
  for (const f of REQUIRED_PORTRAITS) {
    const p = path.join(ROOT, 'assets', 'portraits', f);
    if (!fs.existsSync(p)) throw new Error('Missing required portrait asset: ' + f);
  }
  for (const f of REQUIRED_BATTLE_2F) {
    const p = path.join(ROOT, 'assets', 'battle', f);
    if (!fs.existsSync(p)) throw new Error('Missing required battle 2f asset: ' + f);
  }

  const srcFiles = [];
  walkJsFiles(path.join(ROOT, 'src'), srcFiles);
  for (const f of srcFiles) {
    const code = fs.readFileSync(f, 'utf8');
    if (/\bfetch\s*\(/.test(code)) throw new Error('Forbidden fetch() detected in ' + f);
    if (/\bgetImageData\s*\(/.test(code)) throw new Error('Forbidden getImageData() detected in ' + f);
  }

  for (const rel of ['desktop/electron/main.js', 'desktop/electron/preload.js', 'desktop/electron/steam_cloud_adapter.js']) {
    const p = path.join(ROOT, rel);
    new vm.Script(fs.readFileSync(p, 'utf8'), { filename: rel });
  }
}

function stageApp(appDst, injectCloudAdapter) {
  fs.rmSync(appDst, { recursive: true, force: true });
  fs.mkdirSync(appDst, { recursive: true });
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (injectCloudAdapter) {
    const anchor = '<script src="src/engine/storage_adapter.js"></script>';
    if (!html.includes(anchor)) {
      throw new Error('Cannot find storage_adapter.js anchor in index.html');
    }
    html = html.replace(anchor, anchor + '\n  <script src="steam_cloud_adapter.js"></script>');
  }
  fs.writeFileSync(path.join(appDst, 'index.html'), html, 'utf8');
  fs.copyFileSync(path.join(ROOT, 'style.css'), path.join(appDst, 'style.css'));
  copyDirRecursive(path.join(ROOT, 'src'), path.join(appDst, 'src'));
  copyDirRecursive(path.join(ROOT, 'assets'), path.join(appDst, 'assets'));
}

function main() {
  const { target, outDir } = parseArgs(process.argv.slice(2));
  validateSource();

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const vMatch = html.match(/TSG_ASSET_VERSION\s*=\s*'([^']+)'/);
  const assetVersion = vMatch ? vMatch[1] : 'unknown';

  const portraitHashes = {};
  for (const f of NEW_PORTRAITS) {
    portraitHashes[f.replace('.jpg', '')] = sha256Prefix(path.join(ROOT, 'assets', 'portraits', f));
  }

  const builtTargets = [];
  if (target === 'electron' || target === 'all') {
    const eDir = path.join(outDir, 'electron');
    fs.rmSync(eDir, { recursive: true, force: true });
    fs.mkdirSync(eDir, { recursive: true });
    for (const f of ['package.json', 'main.js', 'preload.js']) {
      fs.copyFileSync(path.join(ROOT, 'desktop', 'electron', f), path.join(eDir, f));
    }
    stageApp(path.join(eDir, 'app'), true);
    fs.copyFileSync(path.join(ROOT, 'desktop', 'electron', 'steam_cloud_adapter.js'), path.join(eDir, 'app', 'steam_cloud_adapter.js'));
    builtTargets.push({
      target: 'electron',
      dir: eDir,
      commands: ['npm install', 'npm start', 'npm run dist:win'],
    });
  }

  if (target === 'nwjs' || target === 'all') {
    const nDir = path.join(outDir, 'nwjs');
    fs.rmSync(nDir, { recursive: true, force: true });
    fs.mkdirSync(nDir, { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'desktop', 'nwjs', 'package.json'), path.join(nDir, 'package.json'));
    stageApp(path.join(nDir, 'app'), false);
    builtTargets.push({
      target: 'nwjs',
      dir: nDir,
      commands: ['nw .'],
    });
  }

  const manifest = {
    assetVersion,
    requiredAssetsCount: REQUIRED_BG.length + REQUIRED_PORTRAITS.length + REQUIRED_BATTLE_2F.length,
    bgCount: REQUIRED_BG.length,
    portraitCount: REQUIRED_PORTRAITS.length,
    battle2fCount: REQUIRED_BATTLE_2F.length,
    newPortraitSha256Prefix12: portraitHashes,
    targets: builtTargets,
    builtAt: new Date().toISOString(),
  };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'build_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log('DESKTOP_BUILD_OK', JSON.stringify(manifest));
}

main();
