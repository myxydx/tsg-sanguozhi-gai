'use strict';
// Runs from the project root. Existing tests regenerate their usual local reports.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const checks = fs.readdirSync(__dirname).filter(x=>/^verify_.*\.js$/.test(x)).sort();
checks.push('e2e_playthrough_bot.js');
for (const file of checks) {
  const r = spawnSync(process.execPath,[path.join(__dirname,file)],{cwd:path.dirname(__dirname),stdio:'inherit'});
  if (r.status !== 0) throw r.error || new Error(file+' failed');
}
console.log('PASS '+(checks.length-1)+' checks and both endings');
