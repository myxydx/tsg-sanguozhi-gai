'use strict';

/**
 * 预览资产一键入库工具（默认 dry-run 只读预览，仅显式传 --apply 才写入 assets/ 与注册表）
 * 用法：
 *   node tools/promote_preview_assets.js                     # dry-run 报告
 *   node tools/promote_preview_assets.js --only=liubei,lvbu  # 仅预览指定 ID
 *   node tools/promote_preview_assets.js --apply [--version=1.0.11]
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    apply: false,
    version: null,
    only: null,
    types: new Set(['portraits', 'battle', 'bg']),
  };
  for (const a of argv) {
    if (a === '--apply') opts.apply = true;
    else if (a.startsWith('--version=')) opts.version = a.slice(10).trim();
    else if (a.startsWith('--only=')) opts.only = new Set(a.slice(7).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
    else if (a.startsWith('--types=')) opts.types = new Set(a.slice(8).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  }
  return opts;
}

function scanCategory(cat, ext, suffix) {
  const srcDir = path.join(ROOT, 'preview', 'output', cat);
  const dstDir = path.join(ROOT, 'assets', cat);
  if (!fs.existsSync(srcDir)) return [];
  return fs.readdirSync(srcDir)
    .filter((f) => f.toLowerCase().endsWith(ext) && (!suffix || f.toLowerCase().endsWith(suffix)))
    .sort()
    .map((f) => {
      const id = path.basename(f, ext).toLowerCase();
      return {
        category: cat,
        id,
        key: id,
        baseId: suffix ? id.slice(0, -suffix.length + ext.length) : id,
        src: path.join(srcDir, f),
        dst: path.join(dstDir, f),
        relDst: `assets/${cat}/${f}`,
        existsInLive: fs.existsSync(path.join(dstDir, f)),
      };
    });
}

function insertEntriesIntoObject(code, varName, entries) {
  if (!entries.length) return code;
  const re = new RegExp(`(var\\s+${varName}\\s*=\\s*\\{)([\\s\\S]*?)(\\n\\s*\\};)`);
  const m = code.match(re);
  if (!m) throw new Error(`Cannot locate object var ${varName} in src/engine/assets.js`);
  const existing = new Map();
  const lineRe = /^\s*([a-zA-Z0-9_]+)\s*:\s*'([^']+)'\s*,?\s*$/gm;
  let lm;
  while ((lm = lineRe.exec(m[2])) !== null) {
    existing.set(lm[1], lm[2]);
  }
  for (const e of entries) existing.set(e.key, e.relDst);
  const sortedKeys = Array.from(existing.keys()).sort();
  const body = sortedKeys.map((k) => `    ${k}: '${existing.get(k)}',`).join('\n');
  return code.replace(re, `${m[1]}\n${body}${m[3]}`);
}

function updatePendingPortraitIds(code, promotedPortraitIds) {
  const re = /(var\s+PENDING_PORTRAIT_IDS\s*=\s*\[)([^\]]*)(\];)/;
  const m = code.match(re);
  if (!m) return code;
  const ids = m[2].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
  const set = new Set(promotedPortraitIds);
  const remaining = ids.filter((id) => !set.has(id));
  const rendered = remaining.map((id) => `'${id}'`).join(', ');
  return code.replace(re, `${m[1]}${rendered}${m[3]}`);
}

function bumpConfigVersion(newVer) {
  if (!newVer) return null;
  const cfgPath = path.join(ROOT, 'src', 'config.js');
  let code = fs.readFileSync(cfgPath, 'utf8');
  if (/window\.TSG_ASSET_VERSION\s*=/.test(code)) {
    code = code.replace(/window\.TSG_ASSET_VERSION\s*=\s*'[^']*'/, `window.TSG_ASSET_VERSION = '${newVer}'`);
  } else {
    code += `\nwindow.TSG_ASSET_VERSION = '${newVer}';\n`;
  }
  fs.writeFileSync(cfgPath, code, 'utf8');
  const assetsPath = path.join(ROOT, 'src', 'engine', 'assets.js');
  let aCode = fs.readFileSync(assetsPath, 'utf8');
  aCode = aCode.replace(/return '1\.\d+\.\d+';/, `return '${newVer}';`);
  fs.writeFileSync(assetsPath, aCode, 'utf8');
  return newVer;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const all = [
    ...(opts.types.has('portraits') ? scanCategory('portraits', '.jpg', null) : []),
    ...(opts.types.has('battle') ? scanCategory('battle', '.png', '_2f.png') : []),
    ...(opts.types.has('bg') ? scanCategory('bg', '.jpg', null) : []),
  ];
  const selected = opts.only
    ? all.filter((item) => opts.only.has(item.id) || opts.only.has(item.baseId))
    : all;

  const grouped = { portraits: [], battle: [], bg: [] };
  for (const item of selected) grouped[item.category].push(item);

  const report = {
    mode: opts.apply ? 'APPLY' : 'DRY_RUN',
    totalCandidates: selected.length,
    portraits: grouped.portraits.length,
    battle2f: grouped.battle.length,
    bg: grouped.bg.length,
    overwritesLive: selected.filter((x) => x.existsInLive).length,
    versionBump: opts.version || null,
  };

  if (!opts.apply) {
    console.log('PROMOTE_DRY_RUN', JSON.stringify(report, null, 2));
    console.log('Sample items:', selected.slice(0, 10).map((x) => x.relDst).join(', '));
    console.log('Run with --apply to copy into assets/, update src/engine/assets.js MANIFEST, and refresh matrix.');
    return;
  }

  for (const item of selected) {
    fs.mkdirSync(path.dirname(item.dst), { recursive: true });
    fs.copyFileSync(item.src, item.dst);
  }

  const assetsPath = path.join(ROOT, 'src', 'engine', 'assets.js');
  let aCode = fs.readFileSync(assetsPath, 'utf8');
  aCode = insertEntriesIntoObject(aCode, 'PORTRAIT_FILES', grouped.portraits);
  aCode = insertEntriesIntoObject(aCode, 'CORE_BATTLE_FILES', grouped.battle);
  aCode = insertEntriesIntoObject(aCode, 'BG_FILES', grouped.bg);
  aCode = updatePendingPortraitIds(aCode, grouped.portraits.map((x) => x.key));
  fs.writeFileSync(assetsPath, aCode, 'utf8');

  if (opts.version) bumpConfigVersion(opts.version);

  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'export_asset_matrix.js')], { stdio: 'inherit' });
  console.log('PROMOTE_APPLIED', JSON.stringify(report, null, 2));
}

main();
