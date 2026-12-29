/**
 * tools/audit_integrity.js (合并 #1 + #21 + #24)
 * 离线校验 index.html 全部 <script> 存在性/大小写匹配 + 全量视觉/音频资产 SHA-256 指纹清单
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]);
const scriptErrors = [];
const seenScripts = new Set();

for (const s of scripts) {
  if (seenScripts.has(s)) scriptErrors.push('duplicate_script:' + s);
  seenScripts.add(s);
  if (!fs.existsSync(s)) {
    scriptErrors.push('missing_script:' + s);
  } else {
    // Verify exact filename casing on disk (critical for Linux/case-sensitive file://)
    const dir = path.dirname(s);
    const base = path.basename(s);
    if (!fs.readdirSync(dir).includes(base)) {
      scriptErrors.push('case_mismatch:' + s);
    }
  }
}

const assetDirs = ['assets/portraits', 'assets/battle', 'assets/bg', 'assets/audio'];
const hashes = {};
const dupHashes = [];
const byHash = {};

for (const d of assetDirs) {
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).sort()) {
    if (f.startsWith('.')) continue;
    const fp = path.join(d, f).replace(/\\/g, '/');
    if (!fs.statSync(fp).isFile()) continue;
    const buf = fs.readFileSync(fp);
    const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
    hashes[fp] = { bytes: buf.length, sha256_16: sha };
    if (byHash[sha]) dupHashes.push([byHash[sha], fp]);
    else byHash[sha] = fp;
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  scriptCount: scripts.length,
  scriptErrorCount: scriptErrors.length,
  scriptErrors,
  totalFingerprintedAssets: Object.keys(hashes).length,
  duplicateContentPairs: dupHashes.length,
  hashes,
};
fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/asset_integrity_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('INTEGRITY_AUDIT_DONE', JSON.stringify({
  scripts: report.scriptCount,
  scriptErrors: report.scriptErrorCount,
  assets: report.totalFingerprintedAssets,
  dupContentPairs: report.duplicateContentPairs,
}));
if (scriptErrors.length > 0) process.exit(1);
