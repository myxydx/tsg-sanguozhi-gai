'use strict';
// L1/L2: include the selected tests/verify_*.js paths in --files.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const option = key => process.argv.slice(2).find(a => a.startsWith(key + '='))?.slice(key.length + 1);
const tier = option('--tier') || 'L0';
const files = [...new Set((option('--files') || '').split(',').map(f => f.trim()).filter(Boolean))];
const full = tier === 'L3';
const verify = (full ? fs.readdirSync(path.join(root, 'tests')).sort() : files)
  .filter(f => /^verify_[\w.-]+\.js$/.test(path.basename(f)))
  .map(f => path.basename(f) === f ? 'tests/' + f : path.normalize(f));
if (!/^L[0-3]$/.test(tier) || (tier === 'L0' && !files.length) ||
    (!full && tier !== 'L0' && !verify.length)) {
  console.error('Usage: node tools/check.js --tier=L0|L1|L2|L3 --files=src/config.js,tests/verify_example.js');
  process.exit(2);
}
const jobs = [];
if (tier === 'L0' || tier === 'L1') {
  for (const f of files) {
    const name = tier === 'L1' && verify.includes('tests/' + f) ? 'tests/' + f : f;
    jobs.push(['--check', path.resolve(root, name)]);
  }
}
if (tier !== 'L0') for (const f of verify) jobs.push([path.resolve(root, f)]);
if (tier === 'L2' || full) jobs.push(['tests/sim_balance.js', '--runs=30', '--seed=42']);
if (full) jobs.push(['tests/sim_balance_sub_bosses.js'], ['tests/e2e_playthrough_bot.js'],
  ['tools/audit_cutscenes.js'], ['tools/scan_text_audit.js']);
let passed = 0;
for (const args of jobs) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 16 << 20 });
  if (r.status === 0) { passed++; continue; }
  console.error(args.join(' '), r.error?.stack || r.stderr || r.stdout || r.signal);
}
const ok = passed === jobs.length;
console.log(tier + (ok ? ' PASS' : ' FAIL') + ' (' + passed + '/' + jobs.length + ')');
process.exitCode = ok ? 0 : 1;
