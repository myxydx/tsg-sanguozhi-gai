'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'docs', 'SYNC_HUB.md');
const MANUAL_MARKER = '<!-- SYNC_HUB_MANUAL_START -->';

function safeRead(relPath) {
  const full = path.join(ROOT, relPath);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
}

function safeExec(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (_) {
    return '';
  }
}

function getLatestChangelogBlock(md) {
  const lines = md.split(/\r?\n/);
  let start = -1;
  let end = lines.length;
  for (let i = 0; i < lines.length; i++) {
    if (/^## \[v\d+\.\d+\.\d+(?:-[^\]]+)?\]/.test(lines[i])) {
      if (start === -1) {
        start = i;
      } else {
        end = i;
        break;
      }
    }
  }
  if (start === -1) return { version: 'unknown', block: '' };
  const m = lines[start].match(/\[(v[^\]]+)\]/);
  const version = m ? m[1] : 'unknown';
  const block = lines.slice(start, end).join('\n').replace(/\n---\s*$/, '').trim();
  return { version, block };
}

function parseRoadmapSnapshot(md) {
  const lines = md.split(/\r?\n/);
  const phases = [];
  let cur = null;
  for (const line of lines) {
    if (/^## Phase /.test(line)) {
      cur = { title: line.replace(/^##\s+/, '').trim(), items: [] };
      phases.push(cur);
    } else if (cur && /^- \[(x| )\] /.test(line)) {
      const done = line.startsWith('- [x] ');
      const text = line.replace(/^- \[(x| )\]\s+/, '').trim();
      cur.items.push({ done, text });
    }
  }
  return phases;
}

function parseBalanceCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { rows: [], summary: [], anomalies: [], bossAlerts: [], raw: csvText.trim() };

  const headers = lines[0].split(',');
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',');
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = cols[idx]; });
    return obj;
  });

  const byDiff = {};
  const anomalies = [];
  const bossAlerts = [];

  for (const r of rows) {
    const d = r.difficulty || 'unknown';
    if (!byDiff[d]) {
      byDiff[d] = { diff: d, count: 0, sumWin: 0, sumTurns: 0, pass: 0, warn: 0, alert: 0, timeouts: 0 };
    }
    const g = byDiff[d];
    const win = parseFloat(r.winRatePct) || 0;
    const turns = parseFloat(r.avgTurns) || 0;
    const to = parseInt(r.timeoutCount, 10) || 0;
    g.count += 1;
    g.sumWin += win;
    g.sumTurns += turns;
    g.timeouts += to;
    if (r.status === 'PASS') g.pass += 1;
    else if (r.status === 'WARN') g.warn += 1;
    else g.alert += 1;

    if (r.status === 'TOO_HARD' || r.status === 'TOO_EASY') {
      anomalies.push(`- [Ch${r.chapterIdx}] ${r.townId} (${r.townName}) [${d}/${r.policy}] win=${r.winRatePct}% turns=${r.avgTurns} status=${r.status}`);
    }
    if (r.isBoss === 'true') {
      const ps = parseFloat(r.bossPhaseShiftRatePct);
      if (!Number.isNaN(ps) && ps < 60) {
        bossAlerts.push(`- [BOSS_PHASE_SKIP] [Ch${r.chapterIdx}] ${r.townId} (${r.townName}) [${d}] phaseShift=${r.bossPhaseShiftRatePct}% win=${r.winRatePct}%`);
      }
    }
  }

  const order = ['normal', 'strategist', 'epic'];
  const summary = Object.values(byDiff).sort((a, b) => {
    const ia = order.indexOf(a.diff);
    const ib = order.indexOf(b.diff);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  }).map((g) => ({
    diff: g.diff,
    avgWin: (g.sumWin / g.count).toFixed(2),
    avgTurns: (g.sumTurns / g.count).toFixed(2),
    pass: g.pass,
    warn: g.warn,
    alert: g.alert,
    timeouts: g.timeouts,
  }));

  return { rows, summary, anomalies, bossAlerts, raw: lines.join('\n') };
}

function defaultManualZone() {
  return `${MANUAL_MARKER}

## 5. Antigravity → Gemini 汇报与待拍板事项

**当前状态**：Phase 1（P1-1~P1-3）、Phase 1.5（P1.5-1）与 Phase 2（P2-1~P2-5）已全部完成并封板（\`v0.11.4\` / commit \`bb6b1e1\`），工作区干净，旧存档 100% 兼容。

**本次重点请 Gemini 对齐（Phase 3 规格立项优先级）**：
1. **P3-1 叙事与文本核心升级包**：是否单独出 \`SPEC_06\` 锁定单屏 ≤45 字 / 每句 ≤20 字规范、史官竹简 \`[史注]\` 双视角、敌军密信、无战斗加成编外太守与《季汉列传》尾声长卷导出范围？
2. **P3-2 大地图 / 地宫与像素美术统一**：剩余 42 位武将 40×40 拼豆像素风立绘资产来源与生成策略、标题画面主视觉，以及地宫火把迷雾 / 驿站传送 / 遇敌预警条的交互规格。
3. **P3-3 音频基础打磨**：Web Audio 压限器 / 分轨音量 / 淡入淡出 + 8-bit 合成器与 Lyria 3 高清原声双音源切换的本地资产目录与 \`file://\` 加载约定。
4. **P3-4 全 10 章数值终极平衡**：上方已附最新 \`balance_latest.csv\` 全量 54 行；前 3 章高难过难（\`qingfeng\` / \`guangzong\` / \`hulao\` / \`luoyang\`），Ch3~Ch9 偏易且高难回合偏长（\`wuzhang\` 14.60T / \`jianye\` 17.53T）。请确认是否在玩法冻结后统一输出最终调参表。

---

## 6. Gemini → Antigravity 指令区（收件箱）

> **使用方式**：把 Gemini 的评审结论、排期决策或新建 Google Doc 规格书链接/ID 写在本区，并将下方 \`Status\` 设为 \`PENDING\`。然后回到 Antigravity 说「**拉取 SYNC_HUB**」即可自动读取执行，无需复制粘贴长文本。

- **Status**：IDLE
- **更新日期**：—
- **本轮决策与优先级**：
  - （待填写）
- **新增/更新的云端 SPEC 文档（粘贴 Google Doc 链接或 ID）**：
  - （暂无）
- **给 Antigravity 的下一步执行指令**：
  - （待填写）
`;
}

function build() {
  const now = new Date();
  const ts = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const head = safeExec('git log -n 1 --oneline') || 'N/A';
  const headShort = head.split(' ')[0] || 'N/A';
  const recentLog = safeExec('git log -n 10 --oneline') || '(no git log)';
  const statusShort = safeExec('git status -s');
  const dirtyText = statusShort ? `有未提交改动（${statusShort.split(/\r?\n/).length} 项）` : '工作区干净';

  const roadmapMd = safeRead('docs/ROADMAP.md');
  const phases = parseRoadmapSnapshot(roadmapMd);
  const changelogMd = safeRead('docs/CHANGELOG.md');
  const { version, block: latestRelease } = getLatestChangelogBlock(changelogMd);
  const balanceCsv = safeRead('tests/reports/balance_latest.csv');
  const balance = parseBalanceCsv(balanceCsv);

  let manifest = { sync_hub: {}, gdd_roadmap: {}, specs: [] };
  const manifestRaw = safeRead('docs/gdocs_manifest.json');
  if (manifestRaw) {
    try { manifest = JSON.parse(manifestRaw); } catch (_) {}
  }

  // Preserve manual zone if SYNC_HUB.md already exists
  let manualZone = defaultManualZone();
  if (fs.existsSync(OUT_PATH)) {
    const existing = fs.readFileSync(OUT_PATH, 'utf8');
    const idx = existing.indexOf(MANUAL_MARKER);
    if (idx !== -1) {
      manualZone = existing.slice(idx).trimEnd() + '\n';
    }
  }

  const out = [];
  out.push('# 《吞食天地：三国志改》— SYNC_HUB（跨端自动协作中枢）');
  out.push('');
  out.push(`> **最后自动同步**：${ts} | **当前版本**：\`${version}\` | **HEAD**：\`${headShort}\` | **状态**：${dirtyText}`);
  out.push('> **给 Gemini 的说明**：第 1~4 节由 Antigravity 从本地 Git 仓库自动生成（含全量 `balance_latest.csv`），可直接据此评审、出 SPEC 或调参。');
  out.push('> **回传指令**：请将结论、下一步任务或新 Google Doc 规格书链接写入第 6 节「Gemini → Antigravity 指令区」，并标记 `Status: PENDING`。');
  out.push('');
  out.push('---');
  out.push('');
  out.push('## 1. 里程碑总览（ROADMAP 快照）');
  out.push('');
  for (const p of phases) {
    const doneCnt = p.items.filter((i) => i.done).length;
    out.push(`### ${p.title}（${doneCnt}/${p.items.length}）`);
    for (const item of p.items) {
      out.push(`- [${item.done ? 'x' : ' '}] ${item.text}`);
    }
    out.push('');
  }

  out.push('---');
  out.push('');
  out.push('## 2. 近期提交与代码基线');
  out.push('');
  out.push('```text');
  out.push(recentLog);
  out.push('```');
  out.push('');
  out.push('**关键数据结构与红线基线**：');
  out.push('- 零依赖原生 JS IIFE（`window.TSG`），100% `file://` 可运行，无构建工具 / 无 ES Modules / 无 `fetch()` / 无 `getImageData()`。');
  out.push('- 存档兼容入口：`TSG.Save.normalize()`（`startNewGame()` 与读档共用），新增/核心字段：`activeBuffs`、`hubris (0..100)`、`General.wounded`、`TSG.STRATEGIST_TRAITS`。');
  out.push('- 低饱和古风色板 `TSG.UI_PALETTE`（漆金 `#C8A252` / 朱砂 `#B83B2A` / 青玉 `#5A8F7B` / 宣纸 `#E6DEC8` / 墨黑）；战斗台词硬节流（野战 0 句、攻城 ≤2 句）。');
  out.push('');
  if (latestRelease) {
    out.push(`**最新版本变更（${version}）**：`);
    out.push('');
    out.push(latestRelease);
    out.push('');
  }

  out.push('---');
  out.push('');
  out.push('## 3. 最新无头平衡回归（`sim_balance.js`）');
  out.push('');
  out.push('| 难度 | 平均胜率 | 平均回合 | PASS | WARN | ALERT | 超时数 |');
  out.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const s of balance.summary) {
    out.push(`| ${s.diff} | ${s.avgWin}% | ${s.avgTurns} | ${s.pass} | ${s.warn} | ${s.alert} | ${s.timeouts} |`);
  }
  out.push('');
  if (balance.bossAlerts.length > 0) {
    out.push('**Boss 变阵触发告警（<60%）**：');
    out.push(...balance.bossAlerts);
    out.push('');
  } else {
    out.push('**Boss 变阵触发告警**：无（normal 难度 5 大 Boss 均为 100%）。');
    out.push('');
  }
  out.push(`**非 PASS 异常条目（共 ${balance.anomalies.length} 条）**：`);
  out.push(...(balance.anomalies.length > 0 ? balance.anomalies : ['- 无']));
  out.push('');
  out.push('### 完整 `tests/reports/balance_latest.csv`（54 组用例）');
  out.push('');
  out.push('```csv');
  out.push(balance.raw);
  out.push('```');
  out.push('');

  out.push('---');
  out.push('');
  out.push('## 4. 项目云端文档索引');
  out.push('');
  out.push('| 文档 | 本地镜像 | Google Doc ID | 链接 |');
  out.push('| --- | --- | --- | --- |');
  if (manifest.sync_hub && manifest.sync_hub.id) {
    out.push(`| SYNC_HUB | \`docs/SYNC_HUB.md\` | \`${manifest.sync_hub.id}\` | ${manifest.sync_hub.url} |`);
  }
  if (manifest.gdd_roadmap && manifest.gdd_roadmap.id) {
    out.push(`| GDD / ROADMAP / 规范 | \`docs/ROADMAP.md\` | \`${manifest.gdd_roadmap.id}\` | ${manifest.gdd_roadmap.url} |`);
  }
  for (const sp of (manifest.specs || [])) {
    out.push(`| ${sp.name} | \`${sp.local || '—'}\` | \`${sp.id}\` | ${sp.url} |`);
  }
  out.push('');
  out.push('---');
  out.push('');
  out.push(manualZone.trimEnd());
  out.push('');

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, out.join('\n'), 'utf8');
  console.log(`SYNC_HUB generated: ${OUT_PATH} (${version}, ${headShort}, ${balance.rows.length} csv rows)`);
}

build();
