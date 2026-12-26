/*
 * export_task19_matrices.js
 * Exports:
 *  - docs/TASK19_APPEARANCE_MATRIX.csv (deduped actually appearing units; unseen roster stays hidden)
 *  - docs/TASK19_CHAPTER_TOWN_DEPS.csv (10 chapters & all towns dependency matrix)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadTSG() {
  const ctx = {
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, RegExp, Error,
    localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    navigator: { userAgent: 'node' },
    document: { body: { appendChild() {} }, createElement() { return { style: {}, appendChild() {}, addEventListener() {} }; }, getElementById() { return null; } },
    window: null,
  };
  ctx.window = ctx;
  ctx.TSG = {};
  const scripts = [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/engine/assets.js',
    'src/engine/story_state.js',
    'src/data/act1_events.js',
    'src/data/act2_events.js',
    'src/data/act3_events.js',
    'src/data/act4_events.js',
    'src/engine/story_flow.js',
    'src/data/story_cutscenes_full.js',
    'src/engine/cutscene_player.js',
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  return ctx.TSG;
}

function csvEsc(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const TSG = loadTSG();
const townChapter = {};
(TSG.CHAPTERS || []).forEach((ch, idx) => {
  (ch.targets || []).forEach(tid => { townChapter[tid] = idx + 1; });
});

// 1. Appearance Matrix (deduped)
const map = new Map();
function touch(id, opts) {
  if (!id) return;
  const tpl = (TSG.GENERALS && TSG.GENERALS[id]) || {};
  if (!map.has(id)) {
    const pPath = path.join(ROOT, 'assets/portraits', id + '.jpg');
    const sPath = path.join(ROOT, 'assets/battle', id + '_2f.png');
    const hasPortrait = fs.existsSync(pPath);
    const hasSprite2f = fs.existsSync(sPath);
    const existing = [
      hasPortrait ? ('assets/portraits/' + id + '.jpg') : '',
      hasSprite2f ? ('assets/battle/' + id + '_2f.png') : '',
    ].filter(Boolean).join('|');
    const fallback = hasSprite2f
      ? 'hd_2f'
      : (hasPortrait ? 'portrait+proc_24' : 'variant_archetype+proc_24');
    map.set(id, {
      id,
      name: opts.name || tpl.name || id,
      first_chapter: opts.chapter || 99,
      playable: !!(opts.playable || tpl.recruitable),
      groups: new Set(),
      existing_path: existing || 'none',
      fallback_source: fallback,
      appearance_count: 0,
    });
  }
  const rec = map.get(id);
  if (opts.chapter && opts.chapter < rec.first_chapter) rec.first_chapter = opts.chapter;
  if (opts.playable) rec.playable = true;
  if (opts.group) rec.groups.add(opts.group);
  rec.appearance_count += (opts.inc || 1);
}

// Protagonist & recruited brothers
touch('liubei', { chapter: 1, playable: true, group: 'party_start' });
touch('guanyu', { chapter: 1, playable: true, group: 'taoyuan_zhuojun' });
touch('zhangfei', { chapter: 1, playable: true, group: 'taoyuan_zhuojun' });

// Garrisons, storyJoin, hiddenGeneral
Object.values(TSG.TOWNS || {}).forEach(tw => {
  const ch = townChapter[tw.id] || (tw.recLv <= 5 ? 1 : tw.recLv <= 10 ? 2 : tw.recLv <= 14 ? 3 : tw.recLv <= 17 ? 4 : tw.recLv <= 20 ? 5 : tw.recLv <= 22 ? 6 : tw.recLv <= 25 ? 7 : tw.recLv <= 28 ? 8 : tw.recLv <= 30 ? 9 : 10);
  (tw.garrison || []).forEach(g => touch(g.id, { chapter: ch, group: 'siege:' + tw.id }));
  if (tw.storyJoin && tw.storyJoin.id) touch(tw.storyJoin.id, { chapter: ch, playable: true, group: 'join:' + tw.id });
  if (tw.hiddenGeneral) touch(tw.hiddenGeneral, { chapter: ch, playable: true, group: 'hidden:' + tw.id });
});

// Name -> ID index for cutscene speakers
const nameToId = {};
Object.keys(TSG.GENERALS || {}).forEach(id => {
  const n = TSG.GENERALS[id] && TSG.GENERALS[id].name;
  if (n && !nameToId[n]) nameToId[n] = id;
});
// Cutscenes (EV_01..EV_12)
((TSG.STORY_CUTSCENES_FULL && TSG.STORY_CUTSCENES_FULL.scenes) || []).forEach(sc => {
  const actMatch = /ACT_(\d)/.exec(sc.act || '');
  const chApprox = actMatch ? Number(actMatch[1]) * 2 - 1 : 1;
  (sc.beats || []).forEach(b => {
    if (!b || !b.speaker || b.speaker === '旁白' || b.role === 'narrator') return;
    const gid = nameToId[b.speaker] || ('npc:' + b.speaker);
    touch(gid, { name: b.speaker, chapter: Math.max(1, chApprox), group: 'cutscene:' + sc.id });
  });
});

// ACT_1..4 events speakers
[TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS, TSG.ACT4_EVENTS].forEach((act, ai) => {
  const chApprox = ai === 0 ? 1 : (ai === 1 ? 6 : (ai === 2 ? 7 : 9));
  ((act && act.events) || []).forEach(ev => {
    (ev.dialogue_beats || ev.dialogue || []).forEach(b => {
      if (!b || !b.speaker || b.speaker === '旁白' || b.speaker === '系统') return;
      const gid = nameToId[b.speaker] || ('npc:' + b.speaker);
      touch(gid, { name: b.speaker, chapter: chApprox, group: 'event:' + ev.id });
    });
  });
});

const appRows = Array.from(map.values()).sort((a, b) => a.first_chapter - b.first_chapter || b.appearance_count - a.appearance_count || a.id.localeCompare(b.id));
const appHeader = 'id,name,first_chapter,playable,same_screen_group,existing_path,fallback_source,appearance_count';
const appLines = [appHeader].concat(appRows.map(r => [
  r.id, r.name, r.first_chapter === 99 ? '' : r.first_chapter, r.playable ? 'true' : 'false',
  Array.from(r.groups).slice(0, 6).join(';'),
  r.existing_path, r.fallback_source, r.appearance_count,
].map(csvEsc).join(',')));
fs.writeFileSync(path.join(ROOT, 'docs/TASK19_APPEARANCE_MATRIX.csv'), appLines.join('\n') + '\n', 'utf8');

// 2. Chapter & Town Dependency Matrix
const preMap = { guangzong: 'EV_03', sishui: 'EV_05', guandu: 'EV_08', wuzhang: 'EV_10' };
const postMap = { guangzong: 'EV_04', hulao: 'EV_06', luoyang: 'EV_06', xuzhou: 'EV_07' };
const actEventsByTown = {};
[TSG.ACT1_EVENTS, TSG.ACT2_EVENTS, TSG.ACT3_EVENTS, TSG.ACT4_EVENTS].forEach(act => {
  ((act && act.events) || []).forEach(ev => {
    const cands = (TSG.StoryFlow.getEventTownCandidates && TSG.StoryFlow.getEventTownCandidates(ev)) || [];
    cands.forEach(tid => {
      actEventsByTown[tid] = actEventsByTown[tid] || [];
      actEventsByTown[tid].push(ev.id);
    });
  });
});

const depHeader = 'chapterIdx,townId,name,type,recLv,defaultOwner,garrison,preSiegeCutscene,postSiegeCutscene,storyEvents,if_gate_note';
const townRows = Object.values(TSG.TOWNS || {}).sort((a, b) => ((townChapter[a.id] || 99) - (townChapter[b.id] || 99)) || (a.recLv || 0) - (b.recLv || 0));
const depLines = [depHeader].concat(townRows.map(tw => {
  const chIdx = townChapter[tw.id] ? (townChapter[tw.id] - 1) : '';
  const gar = (tw.garrison || []).map(g => g.id + ':' + g.lv).join('|');
  const note = tw.id === 'wuzhang' ? 'triggers_EV10_and_IF_route_split'
    : (tw.id === 'changan' ? 'legacy_owned_safe;IF_target'
    : (tw.id === 'jianye' ? 'final_siege;check_ending_mutex'
    : (tw.id === 'guangzong' ? 'must_not_trigger_EV08_or_FivePasses' : '')));
  return [
    chIdx, tw.id, tw.name, tw.type, tw.recLv || 1, tw.defaultOwner,
    gar, preMap[tw.id] || '', postMap[tw.id] || '',
    (actEventsByTown[tw.id] || []).join(';'), note,
  ].map(csvEsc).join(',');
}));
fs.writeFileSync(path.join(ROOT, 'docs/TASK19_CHAPTER_TOWN_DEPS.csv'), depLines.join('\n') + '\n', 'utf8');

const missing2f = appRows.filter(r => !r.id.startsWith('npc:') && !r.existing_path.includes('_2f.png'));
const missingPortrait = appRows.filter(r => !r.id.startsWith('npc:') && !r.existing_path.includes('.jpg'));
console.log(JSON.stringify({
  appearanceRows: appRows.length,
  uniqueBattleUnits: appRows.filter(r => !r.id.startsWith('npc:')).length,
  missing2fCount: missing2f.length,
  missingPortraitCount: missingPortrait.length,
  townRows: townRows.length,
  sampleCh1Missing2f: missing2f.filter(r => r.first_chapter <= 2).map(r => r.id),
}, null, 2));
