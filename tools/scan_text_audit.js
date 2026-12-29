'use strict';

/**
 * Task 14.4 · 全 7 文件文案去污名化与叙事语境静态扫描器（严格只读，绝不修改任何剧本文件）
 * 覆盖文件：
 *  - data/story/act1_events.json
 *  - data/story/act2_events.json
 *  - data/story/act3_events.json
 *  - data/story/act4_events.json
 *  - src/data/story.js
 *  - src/data/story_assets.js
 *  - src/data/roster_catalog_200.js
 * 分类标签：player_dialogue / code_comment / historical_quote
 * 输出报告：tests/reports/text_audit_latest.json
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const TARGET_FILES = [
  'data/story/act1_events.json',
  'data/story/act2_events.json',
  'data/story/act3_events.json',
  'data/story/act4_events.json',
  'src/data/story.js',
  'src/data/major_events_directing.js',
  ...(process.argv.includes('--campaign') ? ['src/data/sub_bosses_32.js','src/engine/front.js','src/data/pov_stories.js','src/data/allstar_dialogues.js'] : []),
  'src/engine/event_stage.js',
  'src/data/story_assets.js',
  'src/data/roster_catalog_200.js',
  'src/data/town_roster_npcs.js',
  'src/data/battle_rival_dialogues.js',
  'src/data/generals.js',
  'src/config.js',
  'src/data/maps.js',
  'src/data/dungeons.js',
  'src/scenes/reed_lake.js',
  'src/scenes/workshop.js',
];

const RULES = [
  // P0 · 五词核心禁用与黄巾/张角去污名化必改词
  { severity: 'P0', term: '黄巾贼', group: 'core_banned' },
  { severity: 'P0', term: '狗贼', group: 'core_banned' },
  { severity: 'P0', term: '贼寇', group: 'core_banned' },
  { severity: 'P0', term: '逆贼', group: 'core_banned' },
  { severity: 'P0', term: '妖人', group: 'core_banned' },
  { severity: 'P0', term: '山贼', group: 'stigma_qingfeng' },
  { severity: 'P0', term: '毛贼', group: 'stigma_qingfeng' },
  { severity: 'P0', term: '贼人', group: 'stigma_qingfeng' },
  { severity: 'P0', term: '黄巾流寇', group: 'stigma_yellow' },
  { severity: 'P0', term: '妖法', group: 'stigma_zhangjiao' },
  { severity: 'P0', term: '太平妖术', group: 'stigma_zhangjiao' },
  { severity: 'P0', term: '妖阵', group: 'stigma_zhangjiao' },
  { severity: 'P0', term: '乱世病根', group: 'stigma_yellow' },
  { severity: 'P0', term: '妖贼', group: 'core_banned' },
  { severity: 'P0', term: '匪徒', group: 'core_banned' },
  // P0 · 玩家可见系统词泄露
  { severity: 'P0', term: 'Buff', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'buff', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'HP', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'SP', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'Lv', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'Boss', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: 'boss', group: 'system_jargon', wordBoundary: true },
  { severity: 'P0', term: '技能树', group: 'system_jargon' },
  // P1 · 阵营偏见 / 视角 / 史注语境复核
  { severity: 'P1', term: '讨贼', group: 'faction_bias' },
  { severity: 'P1', term: '董胖子', group: 'faction_bias' },
  { severity: 'P1', term: '老贼', group: 'faction_bias' },
  { severity: 'P1', term: '汉贼', group: 'faction_bias' },
  { severity: 'P1', term: '北贼', group: 'faction_bias' },
  { severity: 'P1', term: '蛮王', group: 'ethno_context' },
  { severity: 'P1', term: '夷帅', group: 'ethno_context' },
  { severity: 'P1', term: '恶贼', group: 'faction_bias' },
  { severity: 'P1', term: '奸贼', group: 'faction_bias' },
  { severity: 'P1', term: '僭号', group: 'narrator_framing' },
  { severity: 'P1', term: '火攻', group: 'civilian_cost_check' },
  { severity: 'P1', term: '永保安宁', group: 'narrator_framing' },
  { severity: 'P1', term: '民心归附', group: 'narrator_framing' },
];

function isCommentLine(line, isJs, state) {
  if (!isJs) return false;
  const trimmed = line.trim();
  if (state.inBlockComment) {
    if (trimmed.includes('*/')) state.inBlockComment = false;
    return true;
  }
  if (trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('/*')) {
    if (!trimmed.includes('*/')) state.inBlockComment = true;
    return true;
  }
  return false;
}

function classifyLine(line, isJs, commentState) {
  if (isCommentLine(line, isJs, commentState)) return 'code_comment';
  if (/正史有云|正史里|史载|史笔|裴注|《三国志|《三国演义|《华阳国志|《后汉书|《资治通鉴|^\s*history\s*:|^\s*bio\s*:|"source"\s*:|source\s*:|"basis"\s*:\s*"history"|basis\s*:\s*'history'/.test(line)) {
    return 'historical_quote';
  }
  if (/\b(bio|bioShort)\s*:/.test(line)) return 'biography';
  if (/\bintro\s*:/.test(line)) return 'chapter_intro';
  return 'player_dialogue';
}

function matchesRule(line, rule) {
  if (rule.wordBoundary) {
    const escaped = rule.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(?:^|[^A-Za-z0-9_])' + escaped + '(?:$|[^A-Za-z0-9_])');
    return re.test(line);
  }
  return line.includes(rule.term);
}

function scanAll() {
  const findings = [], reviewed = [];
  const byFile = {};
  const byCategory = { player_dialogue: 0, code_comment: 0, historical_quote: 0, biography: 0, chapter_intro: 0 };
  const p0ByTerm = {};
  let p0Count = 0;
  let p1Count = 0;
  let p0DialogueCount = 0;

  for (const rel of TARGET_FILES) {
    const full = path.join(ROOT, rel);
    const content = fs.readFileSync(full, 'utf8');
    const lines = content.split(/\r?\n/);
    const isJs = rel.endsWith('.js');
    const isJson = rel.endsWith('.json');
    const commentState = { inBlockComment: false };
    byFile[rel] = { total: 0, p0: 0, p1: 0, player_dialogue: 0, code_comment: 0, historical_quote: 0, biography: 0, chapter_intro: 0 };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNo = i + 1;
      const category = classifyLine(line, isJs, commentState);
      for (const rule of RULES) {
        if (!matchesRule(line, rule)) continue;
        // 忽略结构字段名与代码注释中的工程术语（如 boss: [...] 或注释里的 Buff/Boss），但污名化 P0 词全量扫描
        if (rule.group === 'system_jargon' && (category === 'code_comment' || /^\s*boss\s*:/.test(line))) {
          continue;
        }
        // JSON 字段名如 "basis": "history" 忽略，仅在非结构 key 文本或值命中时记录
        if (isJson && rule.term === 'SP' && !/"text"\s*:|"epitaph"\s*:|"farewell"\s*:|"premonition"\s*:/.test(line)) {
          continue;
        }
        // 经复核的引语和战术术语单列，保留出处，不豁免同词的其他语境。
        if (rule.severity === 'P1' && (
            (rule.term === '汉贼' && /诸葛亮.*汉贼不两立，王业不偏安/.test(line)) ||
            (rule.term === '火攻' && /赤壁火攻名帅|火攻水战，破曹军铁索连环/.test(line)))) {
          reviewed.push({file:rel,line:lineNo,term:rule.term,category});
        }
        findings.push({
          file: rel,
          line: lineNo,
          severity: rule.severity,
          group: rule.group,
          category,
          term: rule.term,
          snippet: line.trim().slice(0, 140),
        });
        byFile[rel].total++;
        byFile[rel][category]++;
        byCategory[category]++;
        if (rule.severity === 'P0') {
          p0Count++;
          byFile[rel].p0++;
          p0ByTerm[rule.term] = (p0ByTerm[rule.term] || 0) + 1;
          if (category === 'player_dialogue') p0DialogueCount++;
        } else {
          p1Count++;
          byFile[rel].p1++;
        }
      }
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    readOnly: true,
    filesScanned: TARGET_FILES.slice(),
    summary: {
      totalFindings: findings.length,
      pendingCount: findings.length - reviewed.length,
      p0Count,
      p0DialogueCount,
      p1Count,
      byCategory,
      byFile,
      p0ByTerm,
    },
    findings,
    reviewed,
  };
}

function main() {
  const report = scanAll();
  const outDir = path.join(ROOT, 'tests', 'reports');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, process.argv.includes('--campaign') ? 'text_audit_campaign.json' : 'text_audit_latest.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('TEXT_AUDIT_DONE', JSON.stringify({
    outPath,
    files: report.filesScanned.length,
    totalFindings: report.summary.totalFindings,
    p0Count: report.summary.p0Count,
    p0DialogueCount: report.summary.p0DialogueCount,
    p1Count: report.summary.p1Count,
    byCategory: report.summary.byCategory,
    p0ByTerm: report.summary.p0ByTerm,
  }));
}

if (require.main === module) {
  main();
} else {
  module.exports = { scanAll, TARGET_FILES, RULES };
}
