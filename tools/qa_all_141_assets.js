/**
 * tools/qa_all_141_assets.js
 * 离线全量巡检 assets/portraits (86)、assets/battle (43)、assets/bg (12) 共 141 项正式视觉资产
 * 零外部依赖，直接解析 PNG IHDR / JPEG SOF 头部宽高与魔数，输出 tests/reports/qa_141_latest.json
 */
const fs = require('fs');
const path = require('path');

function readPngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), fmt: 'PNG' };
}

function readJpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), fmt: 'JPEG' };
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    i += 2 + len;
  }
  return null;
}

function inspectDir(dir, expectedKind) {
  const files = fs.readdirSync(dir).filter(f => !f.startsWith('.') && fs.statSync(path.join(dir, f)).isFile()).sort();
  const results = [];
  for (const f of files) {
    const fp = path.join(dir, f);
    const buf = fs.readFileSync(fp);
    const dim = readPngSize(buf) || readJpegSize(buf);
    const issues = [];
    if (!dim) issues.push('invalid_image_header');
    if (dim) {
      if (expectedKind === 'portrait' && (dim.w < 64 || dim.h < 64 || Math.abs(dim.w - dim.h) > 4)) {
        issues.push('non_square_portrait:' + dim.w + 'x' + dim.h);
      }
      if (expectedKind === 'battle' && (dim.w < 64 || dim.h < 32 || dim.w / dim.h < 1.5)) {
        issues.push('unexpected_2f_aspect:' + dim.w + 'x' + dim.h);
      }
      if (expectedKind === 'bg' && (dim.w < 240 || dim.h < 135)) {
        issues.push('bg_too_small:' + dim.w + 'x' + dim.h);
      }
    }
    results.push({
      file: path.join(dir, f).replace(/\\/g, '/'),
      kind: expectedKind,
      bytes: buf.length,
      w: dim ? dim.w : 0,
      h: dim ? dim.h : 0,
      fmt: dim ? dim.fmt : 'UNKNOWN',
      status: issues.length === 0 ? 'PASS' : 'WARN',
      issues,
    });
  }
  return results;
}

const all = [
  ...inspectDir('assets/portraits', 'portrait'),
  ...inspectDir('assets/battle', 'battle'),
  ...inspectDir('assets/bg', 'bg'),
];
const passCount = all.filter(r => r.status === 'PASS').length;
const warnItems = all.filter(r => r.status !== 'PASS');
const report = {
  generatedAt: new Date().toISOString(),
  totalChecked: all.length,
  passCount,
  warnCount: warnItems.length,
  errorCount: all.filter(r => r.issues.includes('invalid_image_header')).length,
  counts: {
    portraits: all.filter(r => r.kind === 'portrait').length,
    battle: all.filter(r => r.kind === 'battle').length,
    bg: all.filter(r => r.kind === 'bg').length,
  },
  warnItems,
};
fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/qa_141_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('QA_141_DONE', JSON.stringify({
  totalChecked: report.totalChecked,
  passCount: report.passCount,
  warnCount: report.warnCount,
  errorCount: report.errorCount,
  counts: report.counts,
}));
