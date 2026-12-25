'use strict';

/**
 * Task 11.1 · 全量资产盘点与缺口表自动导出工具（零依赖 Node.js）
 * 输出：
 *  1. docs/ASSET_PRODUCTION_MATRIX.csv（全量武将立绘 + 2帧精灵 + 12 背景 + 8 BGM）
 *  2. preview/asset_review_data.js（供 file:// 下 preview/asset_review.html 零 fetch 读取）
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function csvCell(v) {
  const s = v === undefined || v === null ? '' : String(v);
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function existsRel(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function main() {
  const sandbox = {
    window: null,
    TSG: {},
    Date: Date,
    Math: Math,
    console: { log() {}, warn() {}, error() {}, info() {} },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/roster_catalog_200.js',
    'src/engine/assets.js',
    'src/engine/audio.js',
  ].forEach((f) => loadInto(sandbox, f));

  const TSG = sandbox.TSG;
  const catalog = TSG.Assets.CATALOG;
  const gens = TSG.GENERALS || {};
  const ext = TSG.ROSTER_EXT || {};

  const SIDE_NAMES = {
    huangyueying: { name: '黄月英', faction: 'shu', source: 'side_workshop' },
    tianchou: { name: '田畴', faction: 'shu', source: 'side_reed_lake' },
  };

  const BG_META = {
    title_main: { name: '标题主视觉', group: 'base' },
    battle_siege: { name: '攻城战背景', group: 'base' },
    battle_cave: { name: '地宫岩洞背景', group: 'base' },
    battle_plain: { name: '平原野战背景', group: 'base' },
    battle_forest: { name: '林地伏击背景', group: 'base' },
    battle_mountain: { name: '山地险道背景', group: 'base' },
    battle_water: { name: '水域江战背景', group: 'base' },
    battle_hulao: { name: '虎牢关战役背景', group: 'campaign' },
    battle_chibi: { name: '赤壁火战背景', group: 'campaign' },
    battle_wuzhang: { name: '五丈原秋风背景', group: 'campaign' },
    battle_jianye: { name: '建业归晋行宫背景', group: 'campaign' },
    ending_shuhan: { name: '季汉终章全景背景', group: 'campaign' },
  };

  const BGM_META = {
    bgm_title: { name: '标题曲（苍茫羽调）', synthKey: 'title' },
    bgm_chronicle: { name: '竹简/朝堂/议事', synthKey: 'chronicle' },
    bgm_world: { name: '九州大地图/城池', synthKey: 'world' },
    bgm_dungeon: { name: '地宫秘境探索', synthKey: 'dungeon' },
    bgm_battle: { name: '常规/赤壁战斗', synthKey: 'battle' },
    bgm_boss: { name: '决战/Boss 战', synthKey: 'boss' },
    bgm_ending_hist: { name: '正史/IF 结局曲', synthKey: 'epilogue' },
    bgm_epitaph: { name: '挽歌铭文专曲', synthKey: 'epitaph' },
  };

  const ARCHETYPE_NAMES = {
    arch_general_heavy: '重甲武将原型底图',
    arch_general_light: '轻骑锐将原型底图',
    arch_general_old: '宿将老臣原型底图',
    arch_strategist: '军师谋士原型底图',
    arch_civil_official: '文官治吏原型底图',
    arch_scribe: '学士史官原型底图',
    arch_frontier: '边疆部帅原型底图',
    arch_commoner: '乡野士民原型底图',
  };

  const task14Resolved = new Set(
    (TSG.Assets.TASK14_PORTRAIT_IDS || []).map((tid) => TSG.Assets.resolveAssetId(tid))
  );

  const rows = [];
  const reviewData = {
    generatedAt: new Date().toISOString(),
    assetVersion: TSG.Assets.getAssetVersion(),
    portraits: [],
    archetypes: [],
    battle2f: [],
    backgrounds: [],
    audio: [],
    summary: {
      portraits: { total: 0, ready: 0, previewReady: 0, pendingP1: 0, missing: 0 },
      archetypes: { total: 0, ready: 0, previewReady: 0, missing: 0 },
      battle2f: { total: 0, ready: 0, previewReady: 0, missing: 0 },
      backgrounds: { total: 0, ready: 0, previewReady: 0, missing: 0 },
      audio: { total: 0, ready: 0, previewReady: 0, missing: 0 },
    },
  };

  // 1. 武将立绘与 2 帧精灵缺口
  const portraitKeys = Object.keys(catalog.portraits).sort((a, b) => {
    const tRank = { T1: 1, T2: 2, T3: 3 };
    const ta = tRank[catalog.portraits[a].tier] || 9;
    const tb = tRank[catalog.portraits[b].tier] || 9;
    if (ta !== tb) return ta - tb;
    return a.localeCompare(b);
  });

  for (const id of portraitKeys) {
    const pc = catalog.portraits[id];
    const rcMeta = TSG.RosterCatalog && TSG.RosterCatalog.getById ? TSG.RosterCatalog.getById(id) : null;
    const gMeta = gens[id] || ext[id] || SIDE_NAMES[id] || rcMeta || {};
    const name = gMeta.name || id;
    const faction = gMeta.faction || 'other';
    const sourcePool = gens[id] && ext[id] ? 'generals+roster_ext'
      : (gens[id] ? 'generals' : (ext[id] ? 'roster_ext' : (SIDE_NAMES[id] ? SIDE_NAMES[id].source : (rcMeta ? ('roster_catalog_' + rcMeta.roleTier) : 'catalog'))));

    const diskReady = existsRel(pc.path);
    const previewPath = 'preview/output/portraits/' + id + '.jpg';
    const previewReady = !diskReady && existsRel(previewPath);
    const pStatus = diskReady ? 'ready' : (previewReady ? 'preview_ready' : (pc.status === 'pending_p1' ? 'pending_p1' : 'missing'));

    const bKey = id + '_2f';
    const bc = catalog.battle[bKey];
    const bNeeded = !!bc;
    const bDiskReady = bNeeded && existsRel(bc.path);
    const bPreviewPath = 'preview/output/battle/' + bKey + '.png';
    const bPreviewReady = bNeeded && !bDiskReady && existsRel(bPreviewPath);
    const bStatus = !bNeeded ? 'not_required' : (bDiskReady ? 'ready' : (bPreviewReady ? 'preview_ready' : 'missing'));

    reviewData.summary.portraits.total++;
    if (pStatus === 'ready') reviewData.summary.portraits.ready++;
    else if (pStatus === 'preview_ready') reviewData.summary.portraits.previewReady++;
    else if (pStatus === 'pending_p1') reviewData.summary.portraits.pendingP1++;
    else reviewData.summary.portraits.missing++;

    reviewData.portraits.push({
      id, name, faction, tier: pc.tier, sourcePool,
      status: pStatus,
      targetPath: pc.path,
      previewPath: previewReady ? previewPath : (diskReady ? pc.path : null),
    });

    if (bNeeded) {
      reviewData.summary.battle2f.total++;
      if (bStatus === 'ready') reviewData.summary.battle2f.ready++;
      else if (bStatus === 'preview_ready') reviewData.summary.battle2f.previewReady++;
      else reviewData.summary.battle2f.missing++;
      reviewData.battle2f.push({
        id, key: bKey, name, faction, tier: bc.tier,
        status: bStatus,
        targetPath: bc.path,
        previewPath: bPreviewReady ? bPreviewPath : (bDiskReady ? bc.path : null),
      });
    }

    const noteParts = [];
    if (pStatus === 'pending_p1') noteParts.push('P1暂缓清单');
    if (SIDE_NAMES[id]) noteParts.push('支线预登记');
    if (id === 'chengong') noteParts.push('Task14核对(别名chen_gong)');
    else if (id === 'tianyu') noteParts.push('Task14核对');
    else if (task14Resolved.has(id)) noteParts.push('Task14新增正史名人');

    rows.push([
      'portrait_and_sprite', pc.tier, id, name, faction, sourcePool,
      pStatus, pc.path,
      bNeeded ? 'yes' : 'no', bStatus, bNeeded ? bc.path : '',
      '', '',
      noteParts.join(';'),
    ]);
  }

  // 1b. 通用原型底图（8 张）
  for (const ak of Object.keys(catalog.archetypes || {})) {
    const aEntry = catalog.archetypes[ak];
    const diskReady = existsRel(aEntry.path);
    const previewPath = 'preview/output/portraits/archetypes/' + ak + '.jpg';
    const previewReady = !diskReady && existsRel(previewPath);
    const status = diskReady ? 'ready' : (previewReady ? 'preview_ready' : 'missing');

    reviewData.summary.archetypes.total++;
    if (status === 'ready') reviewData.summary.archetypes.ready++;
    else if (status === 'preview_ready') reviewData.summary.archetypes.previewReady++;
    else reviewData.summary.archetypes.missing++;

    reviewData.archetypes.push({
      id: ak, name: ARCHETYPE_NAMES[ak] || ak, tier: aEntry.tier,
      status, targetPath: aEntry.path,
      previewPath: previewReady ? previewPath : (diskReady ? aEntry.path : null),
    });

    rows.push([
      'archetype_base', aEntry.tier, ak, ARCHETYPE_NAMES[ak] || ak, 'shared', 'task14_archetype',
      '', '', 'no', 'not_required', '',
      status, aEntry.path,
      'Task14非名人原型微调底图',
    ]);
  }

  // 2. 背景图（7 基础 + 5 标志性战役 = 12）
  for (const bk of Object.keys(catalog.bg)) {
    const entry = catalog.bg[bk];
    const meta = BG_META[bk] || { name: bk, group: 'bg' };
    const diskReady = existsRel(entry.path);
    const previewPath = 'preview/output/bg/' + bk + '.jpg';
    const previewReady = !diskReady && existsRel(previewPath);
    const status = diskReady ? 'ready' : (previewReady ? 'preview_ready' : 'missing');

    reviewData.summary.backgrounds.total++;
    if (status === 'ready') reviewData.summary.backgrounds.ready++;
    else if (status === 'preview_ready') reviewData.summary.backgrounds.previewReady++;
    else reviewData.summary.backgrounds.missing++;

    reviewData.backgrounds.push({
      id: bk, name: meta.name, group: meta.group, tier: entry.tier,
      status, targetPath: entry.path,
      previewPath: previewReady ? previewPath : (diskReady ? entry.path : null),
    });

    rows.push([
      'background', entry.tier, bk, meta.name, 'shared', meta.group,
      '', '', 'no', 'not_required', '',
      status, entry.path,
      meta.group === 'campaign' ? '标志性战役扩展背景' : '基础背景',
    ]);
  }

  // 3. 高清原声 BGM（6 SPEC_07 + 2 结局/挽歌 = 8）
  for (const ak of Object.keys(catalog.audio)) {
    const entry = catalog.audio[ak];
    const meta = BGM_META[ak] || { name: ak, synthKey: 'title' };
    const diskReady = existsRel(entry.path);
    const previewPath = 'preview/output/audio/' + ak + '.mp3';
    const previewReady = !diskReady && existsRel(previewPath);
    const status = diskReady ? 'ready' : (previewReady ? 'preview_ready' : 'missing');

    reviewData.summary.audio.total++;
    if (status === 'ready') reviewData.summary.audio.ready++;
    else if (status === 'preview_ready') reviewData.summary.audio.previewReady++;
    else reviewData.summary.audio.missing++;

    reviewData.audio.push({
      id: ak, name: meta.name, group: entry.group, tier: entry.tier,
      synthKey: meta.synthKey,
      status, targetPath: entry.path,
      previewPath: previewReady ? previewPath : (diskReady ? entry.path : null),
    });

    rows.push([
      'audio_bgm', entry.tier, ak, meta.name, 'shared', entry.group,
      '', '', 'no', 'not_required', '',
      status, entry.path,
      'synth回退:' + meta.synthKey,
    ]);
  }

  const header = [
    'asset_category', 'tier', 'id', 'name', 'faction', 'source_pool',
    'portrait_status', 'portrait_target',
    'battle_2f_needed', 'battle_2f_status', 'battle_2f_target',
    'extra_status', 'extra_target', 'notes',
  ];
  const csvLines = [header.map(csvCell).join(',')].concat(rows.map((r) => r.map(csvCell).join(',')));
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs', 'ASSET_PRODUCTION_MATRIX.csv'), csvLines.join('\n') + '\n', 'utf8');

  fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
  const jsOut = '// Auto-generated by tools/export_asset_matrix.js (zero-fetch file:// data bundle)\n' +
    'window.TSG_ASSET_REVIEW_DATA = ' + JSON.stringify(reviewData, null, 2) + ';\n';
  fs.writeFileSync(path.join(ROOT, 'preview', 'asset_review_data.js'), jsOut, 'utf8');

  console.log('ASSET_MATRIX_EXPORTED', JSON.stringify(reviewData.summary));
}

main();
