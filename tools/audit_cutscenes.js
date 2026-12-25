'use strict';

/**
 * Task 18.3 · 桃园结义与全 30 事件过场巡检脚本（零依赖 Node.js，离线只读）
 * 输出：tests/reports/cutscene_audit_latest.json
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeMockCtx() {
  const drawImages = [];
  const texts = [];
  return {
    _drawImages: drawImages,
    _texts: texts,
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1,
    globalCompositeOperation: 'source-over', font: '14px sans-serif',
    textAlign: 'left', textBaseline: 'top', imageSmoothingEnabled: false,
    save() {}, restore() {}, translate() {}, scale() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, rect() {}, roundRect() {}, clip() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    fillText(t) { texts.push(String(t || '')); },
    strokeText() {},
    measureText(t) { return { width: String(t || '').length * 12 }; },
    drawImage() { drawImages.push(Array.from(arguments)); },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    setLineDash() {},
  };
}

function main() {
  const ctx = makeMockCtx();
  const env = {
    window: null,
    TSG: {},
    document: {
      body: { classList: { add() {}, remove() {} }, appendChild() {} },
      documentElement: { style: { setProperty() {} } },
      getElementById() { return { width: 960, height: 640, style: {}, getContext: () => ctx, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 640 }) }; },
      createElement(tag) { return tag === 'canvas' ? { width: 64, height: 64, getContext: () => makeMockCtx() } : { style: {}, addEventListener() {}, appendChild() {} }; },
      querySelectorAll() { return []; },
      addEventListener() {},
    },
    location: { protocol: 'file:', href: 'file:///index.html', search: '' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { userAgent: 'node-audit', maxTouchPoints: 0 },
    Image: function () { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, RegExp, Error,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    addEventListener() {}, removeEventListener() {},
  };
  env.window = env;
  vm.createContext(env);

  const loadList = [
    'src/config.js', 'src/data/skills.js', 'src/data/items.js', 'src/data/generals.js',
    'src/data/roster_ext.js', 'src/data/roster_catalog_200.js', 'src/data/dungeons.js',
    'src/data/maps.js', 'src/data/story.js', 'src/data/story_assets.js',
    'src/engine/story_state.js', 'src/data/act1_events.js', 'src/data/act2_events.js',
    'src/data/act3_events.js', 'src/data/act4_events.js', 'src/engine/story_flow.js',
    'src/data/portraits.js', 'src/engine/storage_adapter.js', 'src/engine/audio.js',
    'src/engine/save.js', 'src/engine/assets.js', 'src/engine/portrait_variants.js',
    'src/engine/sprites.js', 'src/engine/renderer.js', 'src/scenes/town_walk.js',
    'src/scenes/main.js',
  ];
  for (const f of loadList) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), env, { filename: f });
  }

  const TSG = env.TSG;
  const issues = [];
  let totalEvents = 0;
  let totalBeats = 0;
  let narratorChecks = 0;
  let speakerChecks = 0;

  function checkLine(source, line) {
    totalBeats++;
    if (!line || !line.text || typeof line.text !== 'string' || !line.text.trim()) {
      issues.push({ source, kind: 'missing_text', speaker: line && line.speaker });
      return;
    }
    const isNarrator = !line.speaker || line.speaker === '旁白' || line.speaker === '系统';
    ctx._drawImages.length = 0;
    ctx._texts.length = 0;
    TSG.Game.banterTitle = source;
    TSG.Game.banterQueue = [line];
    TSG.Game.renderBanterOverlay(ctx, 960, 640, TSG.Renderer);

    if (isNarrator) {
      narratorChecks++;
      if (ctx._drawImages.length > 0) {
        issues.push({ source, kind: 'narrator_drew_portrait', speaker: line.speaker });
      }
      const townRes = TSG.TownWalkScene.resolveNpcPortrait(line.speaker, TSG.TOWNS.taoyuan, {});
      if (townRes !== null) {
        issues.push({ source, kind: 'town_walk_narrator_portrait', speaker: line.speaker });
      }
    } else {
      speakerChecks++;
      if (ctx._drawImages.length === 0) {
        issues.push({ source, kind: 'speaker_missing_portrait', speaker: line.speaker });
      }
    }
  }

  // 1. 序幕、结义与招募对话
  for (const [label, arr] of [
    ['OPENING_DIALOG', TSG.OPENING_DIALOG || []],
    ['RECRUIT_ZHANGFEI_DIALOG', TSG.RECRUIT_ZHANGFEI_DIALOG || []],
    ['RECRUIT_GUANYU_DIALOG', TSG.RECRUIT_GUANYU_DIALOG || []],
    ['PEACH_GARDEN_OATH_DIALOG', TSG.PEACH_GARDEN_OATH_DIALOG || []],
  ]) {
    for (const line of arr) checkLine(label, line);
  }

  // 2. 四幕全部 30 个事件
  for (const act of ['act1', 'act2', 'act3', 'act4']) {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, `data/story/${act}_events.json`), 'utf8'));
    for (const ev of data.events || []) {
      totalEvents++;
      for (const b of ev.dialogue || []) checkLine(ev.id, b);
      for (const b of ev.dialogue_beats || []) checkLine(ev.id + ':' + (b.stage || 'beat'), b);
    }
  }

  // 3. 幕间双立绘对话 INTERLUDES & 尾声 EPILOGUE_SLIDES
  for (const il of TSG.INTERLUDES || []) {
    for (const l of il.lines || []) checkLine('INTERLUDE:' + (il.title || ''), l);
  }
  for (const sl of TSG.EPILOGUE_SLIDES || []) {
    checkLine('EPILOGUE:' + (sl.title || ''), sl);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    peachGardenFix: 'Narrator (旁白) explicitly returns null in TownWalkScene.resolveNpcPortrait and renderBanterOverlay; single-layer FC frame eliminates double strokeRect & radius clip mismatch; 15 event civilian/officer speakers deterministically resolve via PortraitVariants.',
    totalEvents,
    totalBeats,
    narratorChecks,
    speakerChecks,
    brokenCount: issues.filter((i) => i.kind === 'missing_text' || i.kind === 'speaker_missing_portrait').length,
    misalignedCount: issues.filter((i) => i.kind === 'narrator_drew_portrait' || i.kind === 'town_walk_narrator_portrait').length,
    issues,
  };

  const outPath = path.join(ROOT, 'tests', 'reports', 'cutscene_audit_latest.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('CUTSCENE_AUDIT_DONE', JSON.stringify({
    totalEvents: report.totalEvents,
    totalBeats: report.totalBeats,
    narratorChecks: report.narratorChecks,
    speakerChecks: report.speakerChecks,
    brokenCount: report.brokenCount,
    misalignedCount: report.misalignedCount,
  }));
  if (report.brokenCount > 0 || report.misalignedCount > 0) {
    console.error('ISSUES:', report.issues);
    process.exit(1);
  }
}

main();
