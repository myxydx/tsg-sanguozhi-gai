'use strict';

/**
 * 预览资产一键入库与 dry-run 校验工具（默认 dry-run 只读预览，仅显式传 --apply 才写入 assets/ 与注册表）
 * 用法：
 *   node tools/promote_preview_assets.js [--dry-run] [--report=tests/reports/promote_preview_dryrun.json]
 *   node tools/promote_preview_assets.js --only=liubei,lvbu
 *   node tools/promote_preview_assets.js --apply [--version=1.0.11]
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const QUOTA_PENDING_BATTLE_2F = [
  'simayi', 'simazhao', 'simayan', 'dengai', 'zhonghui',
  'sunce', 'taishici', 'ganning', 'lumeng', 'luxun',
];
const QUOTA_PENDING_BG = ['battle_hulao', 'ending_shuhan'];
const TASK14_NEW_PORTRAITS = [
  'xunyou', 'zhongyao', 'cuiyan', 'manchong', 'duji',
  'chengyu', 'mazhong', 'zhangyi_ni', 'luoxian', 'qiaozhou',
  'lvkai', 'zhangzhao', 'guyong', 'buzhi', 'heqi',
  'zhuhuan', 'zhanglu', 'kebineng',
];
const TASK14_ARCHETYPES = [
  'arch_general_heavy', 'arch_general_light', 'arch_general_old', 'arch_strategist',
  'arch_civil_official', 'arch_scribe', 'arch_frontier', 'arch_commoner',
];

function parseArgs(argv) {
  const opts = {
    apply: false,
    version: null,
    only: null,
    reportPath: null,
    types: new Set(['portraits', 'archetypes', 'battle', 'bg']),
  };
  for (const a of argv) {
    if (a === '--apply') opts.apply = true;
    else if (a === '--dry-run') opts.apply = false;
    else if (a.startsWith('--version=')) opts.version = a.slice(10).trim();
    else if (a.startsWith('--report=')) opts.reportPath = path.resolve(ROOT, a.slice(9).trim());
    else if (a.startsWith('--only=')) opts.only = new Set(a.slice(7).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
    else if (a.startsWith('--types=')) opts.types = new Set(a.slice(8).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  }
  return opts;
}

function getJpegSize(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    i += 2 + len;
  }
  return null;
}

function getPngMeta(buf) {
  if (!buf || buf.length < 26) return null;
  const expected = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.slice(0, 8).equals(expected)) return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25],
  };
}

function validatePreviewItem(item) {
  const buf = fs.readFileSync(item.src);
  if (item.category === 'portraits' || item.category === 'archetypes') {
    const dim = getJpegSize(buf);
    if (!dim || dim.width !== 169 || dim.height !== 169) {
      return { ok: false, error: `Expected 169x169 JPEG, got ${JSON.stringify(dim)}` };
    }
    return { ok: true, width: dim.width, height: dim.height, format: 'jpeg', bytes: buf.length };
  }
  if (item.category === 'battle') {
    const meta = getPngMeta(buf);
    if (!meta || meta.width !== 96 || meta.height !== 48 || meta.colorType !== 6) {
      return { ok: false, error: `Expected 96x48 RGBA PNG (colorType=6), got ${JSON.stringify(meta)}` };
    }
    return { ok: true, width: meta.width, height: meta.height, colorType: meta.colorType, format: 'png_rgba', bytes: buf.length };
  }
  if (item.category === 'bg') {
    const dim = getJpegSize(buf);
    if (!dim || dim.width !== 1440 || dim.height !== 960) {
      return { ok: false, error: `Expected 1440x960 JPEG, got ${JSON.stringify(dim)}` };
    }
    return { ok: true, width: dim.width, height: dim.height, format: 'jpeg', bytes: buf.length };
  }
  return { ok: false, error: 'Unknown category ' + item.category };
}

function scanCategory(cat, ext, suffix) {
  const subRel = cat === 'archetypes' ? path.join('portraits', 'archetypes') : cat;
  const srcDir = path.join(ROOT, 'preview', 'output', subRel);
  const dstDir = path.join(ROOT, 'assets', subRel);
  const relPrefix = cat === 'archetypes' ? 'assets/portraits/archetypes' : `assets/${cat}`;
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
        relDst: `${relPrefix}/${f}`,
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
  while ((lm = lineRe.exec(m[2])) !== null) existing.set(lm[1], lm[2]);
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
  const htmlPath = path.join(ROOT, 'index.html');
  let hCode = fs.readFileSync(htmlPath, 'utf8');
  hCode = hCode.replace(/window\.TSG_ASSET_VERSION\s*=\s*'[^']*'/, `window.TSG_ASSET_VERSION = '${newVer}'`);
  fs.writeFileSync(htmlPath, hCode, 'utf8');
  return newVer;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const all = [
    ...(opts.types.has('portraits') ? scanCategory('portraits', '.jpg', null) : []),
    ...(opts.types.has('archetypes') ? scanCategory('archetypes', '.jpg', null) : []),
    ...(opts.types.has('battle') ? scanCategory('battle', '.png', '_2f.png') : []),
    ...(opts.types.has('bg') ? scanCategory('bg', '.jpg', null) : []),
  ];
  const selected = opts.only
    ? all.filter((item) => opts.only.has(item.id) || opts.only.has(item.baseId))
    : all;

  const grouped = { portraits: [], archetypes: [], battle: [], bg: [] };
  const validationErrors = [];
  const validatedItems = [];
  for (const item of selected) {
    grouped[item.category].push(item);
    const v = validatePreviewItem(item);
    validatedItems.push({ relDst: item.relDst, category: item.category, id: item.id, existsInLive: item.existsInLive, ...v });
    if (!v.ok) validationErrors.push({ relDst: item.relDst, error: v.error });
  }

  const readyPortraitSet = new Set(grouped.portraits.map((x) => x.id));
  const readyArchetypeSet = new Set(grouped.archetypes.map((x) => x.id));
  const readyBattleSet = new Set(grouped.battle.map((x) => x.baseId));
  const readyBgSet = new Set(grouped.bg.map((x) => x.id));
  const pendingPortraits14 = TASK14_NEW_PORTRAITS.filter((id) => !readyPortraitSet.has(id));
  const pendingArchetypes = TASK14_ARCHETYPES.filter((id) => !readyArchetypeSet.has(id));
  const pendingBattle2f = QUOTA_PENDING_BATTLE_2F.filter((id) => !readyBattleSet.has(id));
  const pendingBg = QUOTA_PENDING_BG.filter((id) => !readyBgSet.has(id));

  const report = {
    mode: opts.apply ? 'APPLY' : 'DRY_RUN',
    totalCandidates: selected.length,
    targetGapTotal: 83,
    task15TargetTotal: 109,
    portraits: grouped.portraits.length,
    archetypes: grouped.archetypes.length,
    battle2f: grouped.battle.length,
    bg: grouped.bg.length,
    overwritesLive: selected.filter((x) => x.existsInLive).length,
    validationErrorCount: validationErrors.length,
    validationErrors,
    quotaPendingCount: pendingBattle2f.length + pendingBg.length,
    quotaPending: {
      battle2f: pendingBattle2f,
      bg: pendingBg,
    },
    task15PendingCount: pendingPortraits14.length + pendingArchetypes.length + pendingBattle2f.length + pendingBg.length,
    task15Pending: {
      portraits: pendingPortraits14,
      archetypes: pendingArchetypes,
      battle2f: pendingBattle2f,
      bg: pendingBg,
    },
    versionBump: opts.version || null,
    items: validatedItems,
  };

  if (opts.reportPath) {
    fs.mkdirSync(path.dirname(opts.reportPath), { recursive: true });
    fs.writeFileSync(opts.reportPath, JSON.stringify(report, null, 2), 'utf8');
  }

  if (validationErrors.length > 0) {
    console.error('PROMOTE_VALIDATION_FAILED', JSON.stringify(validationErrors, null, 2));
    process.exit(1);
  }

  if (!opts.apply) {
    const brief = Object.assign({}, report);
    delete brief.items;
    console.log('PROMOTE_DRY_RUN', JSON.stringify(brief, null, 2));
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
  aCode = insertEntriesIntoObject(aCode, 'LIVE_ARCHETYPE_FILES', grouped.archetypes);
  aCode = insertEntriesIntoObject(aCode, 'CORE_BATTLE_FILES', grouped.battle);
  aCode = insertEntriesIntoObject(aCode, 'BG_FILES', grouped.bg);
  aCode = updatePendingPortraitIds(aCode, grouped.portraits.map((x) => x.key));
  fs.writeFileSync(assetsPath, aCode, 'utf8');

  if (opts.version) bumpConfigVersion(opts.version);

  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'export_asset_matrix.js')], { stdio: 'inherit' });
  console.log('PROMOTE_APPLIED', JSON.stringify({ totalCandidates: report.totalCandidates, versionBump: report.versionBump }));
}

main();
