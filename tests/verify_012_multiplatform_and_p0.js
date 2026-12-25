'use strict';

/**
 * Task 12 · P0 去污名化合入、多端适配闭环与发版前加固综合验收脚本（零依赖 Node.js）
 * 覆盖：
 *  12.1 src/data/story.js 16 条 P0 清零（全 6 文件 P0=0）
 *  12.2 移动端 CSS safe-area / overscroll-behavior / touch-action + 390x844/375x667 热区与对白零遮挡
 *  12.3 多输入源热切换（Keyboard/Gamepad/Mouse/Touch）零焦点重置 + 6 视口整数缩放校验
 *  12.4 preview/output/ 71/83 dry-run 尺寸/透明度校验与 12 项配额待补清单
 *  12.5 跨端存档 v1->v2 往返迁移、剪贴板兜底、桌面端暂存与商店截图清单校验
 */

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeSandbox() {
  const mem = new Map();
  const controlsBar = { textContent: '' };
  const fakePads = { list: [] };
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
  };
  const sandbox = {
    window: null,
    TSG: {},
    localStorage: storage,
    location: { protocol: 'file:', search: '' },
    navigator: {
      maxTouchPoints: 0,
      getGamepads: () => fakePads.list,
      clipboard: {
        _text: '',
        writeText(t) { this._text = String(t); return Promise.resolve(); },
      },
    },
    document: {
      hidden: false,
      getElementById: () => null,
      querySelector: (sel) => (sel === '.controls-bar' ? controlsBar : null),
      createElement: () => ({
        width: 960, height: 640, style: {},
        getContext: () => ({
          imageSmoothingEnabled: false,
          setTransform() {}, save() {}, restore() {}, fillRect() {}, drawImage() {},
          beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {},
          arc() {}, fill() {}, stroke() {}, fillText() {},
        }),
        addEventListener() {},
      }),
      addEventListener() {},
    },
    Date, Math, JSON, Object, Array, Number, String, Boolean, RegExp, Error, Promise,
    setTimeout: () => 1,
    clearTimeout() {},
    requestAnimationFrame: () => 1,
    console: { log() {}, info() {}, warn() {}, error() {} },
    __mem: mem,
    __controlsBar: controlsBar,
    __setPads: (arr) => { fakePads.list = arr; },
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  vm.createContext(sandbox);
  [
    'src/config.js',
    'src/data/skills.js',
    'src/data/items.js',
    'src/data/generals.js',
    'src/data/roster_ext.js',
    'src/data/dungeons.js',
    'src/data/maps.js',
    'src/data/story.js',
    'src/data/story_assets.js',
    'src/engine/storage_adapter.js',
    'src/engine/audio.js',
    'src/engine/save.js',
    'src/engine/assets.js',
    'src/engine/touch.js',
    'src/engine/gamepad.js',
    'src/engine/buffs.js',
    'src/engine/battle.js',
    'src/scenes/main.js',
  ].forEach((f) => loadInto(sandbox, f));
  return sandbox;
}

function main() {
  const env = makeSandbox();
  const G = env.TSG.Game;
  const Touch = env.TSG.Touch;
  const Pad = env.TSG.Gamepad;
  const Save = env.TSG.Save;

  // 12.1 · 全 7 文件 P0 归零校验（含 Task 14.4 roster_catalog_200.js）
  const { scanAll } = require('../tools/scan_text_audit.js');
  const audit = scanAll();
  assert.strictEqual(audit.filesScanned.length, 7);
  assert.strictEqual(audit.summary.byFile['src/data/story.js'].p0, 0, 'story.js P0 must be 0');
  assert.strictEqual(audit.summary.p0Count, 0, 'All 7 story/roster files must have P0=0');

  // 12.2 · CSS 安全区/防滚动穿透 + 390x844 / 375x667 热区与对白零遮挡
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  for (const token of ['env(safe-area-inset-top)', 'env(safe-area-inset-bottom)', 'overscroll-behavior: none', 'touch-action: manipulation', 'user-select: none']) {
    assert.ok(css.includes(token), `style.css missing ${token}`);
  }
  const a390 = Touch.auditMobileViewport(390, 844);
  const a375 = Touch.auditMobileViewport(375, 667);
  const a844 = Touch.auditMobileViewport(844, 390);
  assert.strictEqual(a390.ok, true, '390x844 audit failed: ' + a390.errors.join('; '));
  assert.strictEqual(a375.ok, true, '375x667 audit failed: ' + a375.errors.join('; '));
  assert.strictEqual(a844.ok, true, '844x390 landscape audit failed: ' + a844.errors.join('; '));
  assert.strictEqual(a390.isPortrait, true);
  assert.strictEqual(a844.isPortrait, false);

  // on_battle_open 期间自动隐藏虚拟十字键与确认/返回圆钮，防止遮挡底部对白框
  Touch.setEnabled(true);
  G.scene = 'battle';
  env.TSG.Battle.active = true;
  env.TSG.Battle.phase = 'openDialogue';
  assert.strictEqual(Touch._shouldShowDpad('battle'), false);
  assert.strictEqual(Touch._shouldShowActionBtns('battle'), false);
  Touch.capsuleExpanded = true;
  Touch.renderOverlay(env.document.createElement('canvas').getContext('2d'), 'battle');
  assert.strictEqual(Touch.capsuleExpanded, false, 'capsuleExpanded must collapse during openDialogue');
  env.TSG.Battle.active = false;

  // 12.3 · 多输入源热切换（Keyboard -> Gamepad -> Mouse -> Touch）与 6 视口缩放
  G.scene = 'battle';
  env.TSG.Battle.cmdIdx = 2;
  assert.strictEqual(G.setInputSource('keyboard'), 'keyboard');
  assert.ok(G.getPromptHints('battle').includes('WASD'));
  assert.strictEqual(G.setInputSource('gamepad'), 'gamepad');
  assert.ok(env.__controlsBar.textContent.includes('[A]'));
  assert.strictEqual(env.TSG.Battle.cmdIdx, 2, 'Switching input source must preserve focus/cmdIdx');
  assert.strictEqual(G.setInputSource('mouse'), 'mouse');
  assert.ok(env.__controlsBar.textContent.includes('左键'));
  assert.strictEqual(G.setInputSource('touch'), 'touch');
  assert.ok(env.__controlsBar.textContent.includes('点触'));
  // Gamepad poll triggers hot switch back to gamepad
  env.__setPads([{ id: 'SteamDeck', connected: true, buttons: [{ pressed: false }], axes: [0, 0] }]);
  Pad.poll(0.016);
  env.__setPads([{ id: 'SteamDeck', connected: true, buttons: [{ pressed: true }], axes: [0, 0] }]);
  Pad.poll(0.016);
  assert.strictEqual(G.lastInputSource, 'gamepad');

  const viewports = [
    [1280, 800, 1],
    [1920, 1080, 1],
    [2560, 1440, 1],
    [3840, 2160, 1],
    [2560, 1080, 1],
    [390, 844, 2],
  ];
  for (const [w, h, dpr] of viewports) {
    const info = G.computeIntegerScale(w, h, dpr, 960, 640);
    assert.ok(info.cssW > 0 && info.cssH > 0, `Invalid scale for ${w}x${h}`);
    assert.ok(Math.abs((info.cssW / info.cssH) - 1.5) < 0.02, `Aspect ratio drift at ${w}x${h}`);
    if (w >= 960 && h >= 640) assert.strictEqual(info.mode, 'integer', `Expected integer scaling at ${w}x${h}`);
    assert.ok(info.offsetX >= 0 && info.offsetY >= 0);
  }

  // 12.4 · 109/109 preview dry-run 报告验证（Task 15 已补齐全部 38 项缺口）
  const dryReportPath = path.join(ROOT, 'tests', 'reports', 'promote_preview_dryrun.json');
  assert.ok(fs.existsSync(dryReportPath), 'promote_preview_dryrun.json must exist');
  const dry = JSON.parse(fs.readFileSync(dryReportPath, 'utf8'));
  assert.strictEqual(dry.mode, 'DRY_RUN');
  assert.strictEqual(dry.validationErrorCount, 0);
  assert.strictEqual(dry.overwritesLive, 0);
  assert.strictEqual(dry.totalCandidates, 109);
  assert.strictEqual(dry.portraits, 66);
  assert.strictEqual(dry.archetypes, 8);
  assert.strictEqual(dry.battle2f, 30);
  assert.strictEqual(dry.bg, 5);
  assert.strictEqual(dry.quotaPendingCount, 0);

  // 12.5 · v1 -> v2 跨端存档导入/导出往返 + 剪贴板兜底 + 桌面暂存 + 截图脚本校验
  const v1Payload = {
    version: 1,
    savedAt: '2026-12-25',
    data: {
      chapterIdx: 0,
      gold: 500,
      party: [env.TSG.createGeneral('liubei', 3)],
      reserve: [],
      playerX: 10,
      playerY: 10,
      townOwners: { taoyuan: 'shu' },
      chronicle: { entries: [], honest: 0, spin: 0, pendingIdx: -1, nextMoraleBonus: 12 },
    },
  };
  const v1Backup = JSON.stringify({ app: 'tsg_fc', version: 1, saves: { 1: v1Payload }, settings: { battleSpeed: 2 } });
  const impRes = G.importSavesFromText(v1Backup);
  assert.strictEqual(impRes.ok, true, 'v1 backup import failed: ' + JSON.stringify(impRes));
  const loaded = Save.load(1);
  assert.ok(loaded && loaded.mapVersion === 2, 'v1 save must auto-migrate to mapVersion 2');
  assert.ok(Array.isArray(loaded.activeBuffs) && loaded.activeBuffs.some((b) => b.id === 'chronicle_morale'), 'v1 nextMoraleBonus must migrate to activeBuffs');
  const expRes = G.exportSavesJSON();
  assert.strictEqual(expRes.ok, true);
  assert.strictEqual(expRes.method, 'clipboard', 'Headless export must fall back cleanly to clipboard');
  assert.ok(env.navigator.clipboard._text.includes('liubei'));

  // Desktop staging check
  const tmpDesktop = fs.mkdtempSync(path.join(os.tmpdir(), 'tsg-t12-desk-'));
  try {
    const out = execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build_desktop.js'), '--target=all', '--out=' + tmpDesktop], { encoding: 'utf8' });
    assert.ok(out.includes('PASS') || out.includes('electron') || fs.existsSync(path.join(tmpDesktop, 'electron')));
  } finally {
    fs.rmSync(tmpDesktop, { recursive: true, force: true });
  }

  // Screenshot manifest check
  const shotManifestPath = path.join(ROOT, 'preview', 'screenshots', 'manifest.json');
  assert.ok(fs.existsSync(shotManifestPath), 'preview/screenshots/manifest.json must exist');
  const sm = JSON.parse(fs.readFileSync(shotManifestPath, 'utf8'));
  assert.strictEqual(sm.shots.length, 6);

  console.log('verify_012_multiplatform_and_p0 PASS', JSON.stringify({
    p0_count_all_6_files: audit.summary.p0Count,
    mobile_viewports: '390x844/375x667/844x390 PASS',
    multi_input_hot_switch: 'keyboard/gamepad/mouse/touch PASS',
    preview_dryrun: `${dry.totalCandidates}/${dry.targetGapTotal} (0 errors, ${dry.quotaPendingCount} quota pending)`,
    save_v1_v2_roundtrip: 'PASS (clipboard fallback verified)',
    screenshots_manifest: `${sm.mode} (${sm.shots.length} shots)`,
  }));
}

main();
