/**
 * tools/audit_script_graph.js (Epic E11 + E5 · 合并 #13, #14, #15, #20, #28, #29, #30)
 * 零依赖全库剧本语义、字库统计、口吻指纹与行宽溢出静态校验器
 */
const fs = require('fs');
const vm = require('vm');

global.window = global;
['src/config.js', 'src/data/story.js', 'src/data/major_events_directing.js', 'src/data/pov_stories.js', 'src/data/allstar_dialogues.js'].forEach(f => {
  if (fs.existsSync(f)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
});

const allBeats = [];
function collect(source, id, beats) {
  if (!Array.isArray(beats)) return;
  beats.forEach((b, idx) => {
    if (!b) return;
    const sp = Array.isArray(b) ? (b[0] || '旁白') : (b.speaker || '旁白');
    const tx = Array.isArray(b) ? (b[1] || '') : (b.text || '');
    if (tx) allBeats.push({ source, id, idx, speaker: sp, text: String(tx) });
  });
}

// 1. Main story events + preludes
if (TSG.STORY_EVENTS) {
  Object.keys(TSG.STORY_EVENTS).forEach(k => {
    const ev = TSG.STORY_EVENTS[k];
    if (ev && ev.beats) collect('story', k, ev.beats);
  });
}
if (TSG.BATTLE_PRELUDES) {
  Object.keys(TSG.BATTLE_PRELUDES).forEach(k => {
    const p = TSG.BATTLE_PRELUDES[k];
    if (p && p.beats) collect('prelude', k, p.beats);
  });
}
if (Array.isArray(TSG.ACT_EVENTS)) {
  TSG.ACT_EVENTS.forEach(ev => { if (ev && ev.beats) collect('act', ev.id || 'act', ev.beats); });
}
// 2. Major battle directing scripts
const dirMap = TSG.MAJOR_EVENT_DIRECTING || TSG.MAJOR_EVENTS_DIRECTING || TSG.BATTLE_DIRECTING;
if (dirMap && typeof dirMap === 'object') {
  Object.keys(dirMap).forEach(k => {
    const sc = dirMap[k];
    if (!sc || typeof sc !== 'object') return;
    ['prelude', 'openingCue', 'midBattleCue', 'victoryCue', 'wave2', 'wave3'].forEach(stage => {
      if (sc[stage] && Array.isArray(sc[stage].lines)) collect('directing', k + ':' + stage, sc[stage].lines);
    });
  });
}
// 3. POV & AllStar
if (Array.isArray(TSG.POV_STORIES)) {
  TSG.POV_STORIES.forEach(p => collect('pov', p.id, p.beats));
}
if (Array.isArray(TSG.ALLSTAR_DIALOGUES)) {
  TSG.ALLSTAR_DIALOGUES.forEach(d => collect('allstar', d.id, d.beats));
}

const cjkSet = new Set();
const speakerStats = {};
const overflowBeats = [];
let halfPunctCount = 0;

for (const b of allBeats) {
  for (const ch of b.text) {
    if (/[\u4e00-\u9fff]/.test(ch)) cjkSet.add(ch);
  }
  if (/\.\.\.|--|,\s|;\s/.test(b.text)) halfPunctCount++;
  if (b.text.length > 52) {
    overflowBeats.push({ source: b.source, id: b.id, speaker: b.speaker, len: b.text.length, preview: b.text.slice(0, 32) + '…' });
  }
  const st = speakerStats[b.speaker] || (speakerStats[b.speaker] = { lines: 0, chars: 0, excl: 0, quest: 0 });
  st.lines++;
  st.chars += b.text.length;
  if (b.text.includes('！')) st.excl++;
  if (b.text.includes('？')) st.quest++;
}

const voiceFingerprints = Object.keys(speakerStats)
  .map(sp => {
    const s = speakerStats[sp];
    return {
      speaker: sp,
      lines: s.lines,
      avgLen: +(s.chars / s.lines).toFixed(1),
      exclPct: Math.round((s.excl / s.lines) * 100),
      questPct: Math.round((s.quest / s.lines) * 100),
    };
  })
  .filter(x => x.lines >= 8)
  .sort((a, b) => b.lines - a.lines)
  .slice(0, 15);

const report = {
  generatedAt: new Date().toISOString(),
  totalBeats: allBeats.length,
  uniqueCJKChars: cjkSet.size,
  halfPunctCount,
  overflowBeatCount: overflowBeats.length,
  voiceFingerprints,
  topOverflows: overflowBeats.sort((a, b) => b.len - a.len).slice(0, 12),
};

fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/script_graph_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('SCRIPT_GRAPH_DONE', JSON.stringify({
  totalBeats: report.totalBeats,
  uniqueCJKChars: report.uniqueCJKChars,
  halfPunctCount: report.halfPunctCount,
  overflowBeatCount: report.overflowBeatCount,
  topSpeakers: voiceFingerprints.slice(0, 6),
}));
