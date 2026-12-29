/**
 * tools/audit_code_graph.js (Epic E1 · 合并 #1 + #16 + S4)
 * 零依赖离线静态符号交叉引用图谱分析器：
 * 扫描 src/ 下全部 JS 文件的 TSG.<Symbol> 定义与引用，定位 0 引用孤儿符号、高频耦合热文件与模块依赖图。
 */
const fs = require('fs');
const path = require('path');

const files = [];
function walk(d) {
  for (const f of fs.readdirSync(d).sort()) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.js')) files.push(p.replace(/\\/g, '/'));
  }
}
walk('src');

const defs = {};   // symbol -> [file]
const refs = {};   // symbol -> Set(file)
const fileDeps = {}; // file -> Set(targetFile)

for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  const defRe = /\bTSG\.([A-Za-z0-9_]+)\s*=(?!=)/g;
  let m;
  while ((m = defRe.exec(txt))) {
    const sym = m[1];
    if (!defs[sym]) defs[sym] = [];
    if (!defs[sym].includes(f)) defs[sym].push(f);
  }
  const refRe = /\bTSG\.([A-Za-z0-9_]+)\b/g;
  while ((m = refRe.exec(txt))) {
    const sym = m[1];
    if (!refs[sym]) refs[sym] = new Set();
    refs[sym].add(f);
  }
}

// Check test/tool usage too so we distinguish runtime-unused vs globally-unused
const extFiles = [];
['tests', 'tools'].forEach(d => {
  if (!fs.existsSync(d)) return;
  for (const f of fs.readdirSync(d)) {
    if (f.endsWith('.js')) extFiles.push(path.join(d, f).replace(/\\/g, '/'));
  }
});
const extText = extFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');

const orphanSymbols = [];
const multiDefSymbols = [];
for (const sym of Object.keys(defs).sort()) {
  const defFiles = defs[sym];
  if (defFiles.length > 1) multiDefSymbols.push({ symbol: sym, files: defFiles });
  const refFiles = refs[sym] ? [...refs[sym]] : [];
  const externalRefs = refFiles.filter(rf => !defFiles.includes(rf));
  if (externalRefs.length === 0) {
    orphanSymbols.push({
      symbol: sym,
      definedIn: defFiles,
      usedInTests: extText.includes('TSG.' + sym),
    });
  }
}

for (const f of files) {
  fileDeps[f] = new Set();
  for (const sym of Object.keys(defs)) {
    if (refs[sym] && refs[sym].has(f)) {
      for (const df of defs[sym]) {
        if (df !== f) fileDeps[f].add(df);
      }
    }
  }
}

const topCoupled = files.map(f => ({
  file: f,
  lines: fs.readFileSync(f, 'utf8').split(/\r?\n/).length,
  dependsOnCount: fileDeps[f].size,
})).sort((a, b) => b.dependsOnCount - a.dependsOnCount).slice(0, 10);

const report = {
  generatedAt: new Date().toISOString(),
  totalSrcFiles: files.length,
  totalDefinedSymbols: Object.keys(defs).length,
  multiDefCount: multiDefSymbols.length,
  runtimeOrphanCount: orphanSymbols.length,
  trulyUnusedCount: orphanSymbols.filter(o => !o.usedInTests).length,
  topCoupled,
  multiDefSymbols: multiDefSymbols.slice(0, 15),
  trulyUnusedSymbols: orphanSymbols.filter(o => !o.usedInTests).slice(0, 25),
};

fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/code_graph_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('CODE_GRAPH_DONE', JSON.stringify({
  files: report.totalSrcFiles,
  symbols: report.totalDefinedSymbols,
  multiDef: report.multiDefCount,
  runtimeOrphan: report.runtimeOrphanCount,
  trulyUnused: report.trulyUnusedCount,
  topCoupled: topCoupled.slice(0, 5),
}));
