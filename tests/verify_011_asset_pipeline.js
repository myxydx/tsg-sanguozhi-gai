'use strict';

/**
 * Task 11 · 全量视听素材工程化管线综合验收脚本（零依赖 Node.js）
 * 覆盖：
 *  1. TSG.Assets.CATALOG 扩容（67 立绘含 huangyueying/tianchou/5 P1，36 战斗 *_2f，12 背景，8 BGM）
 *  2. 缺失/planned 资产严格零 404 静默降级 + registerReadyAsset() + setAssetVersion() 动态版本号
 *  3. TSG.Audio.getAudioAudit() 8 首 BGM 通道 + epitaph / ending_if 合成器无报错回退
 *  4. docs/ASSET_PRODUCTION_MATRIX.csv & preview/asset_review_data.js 完整性
 *  5. tools/process_portraits.js & tools/process_sprites_2f.js --self-test 全绿
 *  6. preview/asset_review.html 4 页签 / 1x-2x / 导出清单 / 零 fetch / 零 getImageData
 *  7. tests/reports/text_audit_latest.json 全 6 文件扫描与分类校验
 */

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeSandbox(protocol) {
  const requested = [];
  const sandbox = {
    window: null,
    TSG: {},
    TSG_ASSET_VERSION: '1.0.9',
    location: { protocol: protocol || 'https:', search: '' },
    Image: function () {
      const self = this;
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
      Object.defineProperty(this, 'src', {
        get() { return self._src; },
        set(v) { self._src = String(v); requested.push(self._src); },
      });
    },
    document: {
      createElement: () => ({ width: 64, height: 64, getContext: () => ({ imageSmoothingEnabled: false, fillRect() {}, drawImage() {}, save() {}, restore() {} }) }),
    },
    Date: Date,
    Math: Math,
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    console: { log() {}, info() {}, warn() {}, error() {} },
    __requested: requested,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function main() {
  // 1. CATALOG 容量与预登记校验（Task 14.2 扩展至 85 立绘 + 8 原型底图）
  const httpsEnv = makeSandbox('https:');
  ['src/config.js', 'src/data/generals.js', 'src/data/roster_ext.js', 'src/data/roster_catalog_200.js', 'src/engine/assets.js', 'src/engine/audio.js'].forEach((f) => loadInto(httpsEnv, f));
  const A = httpsEnv.TSG.Assets;
  const catSum = A.getCatalogSummary();
  assert.strictEqual(catSum.portraits.total, 85, `Expected 85 catalog portraits, got ${catSum.portraits.total}`);
  assert.strictEqual(catSum.portraits.ready, 85);
  assert.strictEqual(catSum.portraits.pendingP1, 0);
  assert.strictEqual(catSum.archetypes.total, 8, `Expected 8 archetype bases, got ${catSum.archetypes.total}`);
  assert.strictEqual(catSum.archetypes.ready, 8);
  assert.strictEqual(catSum.battle.total, 36, `Expected 36 catalog battle 2f sprites, got ${catSum.battle.total}`);
  assert.strictEqual(catSum.battle.ready, 36);
  assert.strictEqual(catSum.bg.total, 12, `Expected 12 catalog backgrounds, got ${catSum.bg.total}`);
  assert.strictEqual(catSum.bg.ready, 12);
  assert.strictEqual(catSum.audio.total, 8, `Expected 8 catalog BGM tracks, got ${catSum.audio.total}`);
  assert.strictEqual(catSum.audio.ready, 0);

  for (const id of ['huangyueying', 'tianchou', 'menghuo', 'tianyu', 'lukang', 'wudang', 'qiangdi']) {
    const entry = A.getCatalogEntry('portraits', id);
    assert.ok(entry, `CATALOG must register ${id}`);
    assert.strictEqual(entry.isReady, true, `${id} must be ready after --apply`);
  }

  // 2. 未登记资产严格零 404 + registerReadyAsset + 动态版本号
  httpsEnv.__requested.length = 0;
  assert.strictEqual(A.get('portraits', '__unregistered_portrait__'), null);
  assert.strictEqual(A.get('battle', '__unregistered_2f__'), null);
  assert.strictEqual(A.get('bg', '__unregistered_bg__'), null);
  assert.strictEqual(httpsEnv.__requested.length, 0, 'Unregistered assets must send 0 Image requests');

  assert.strictEqual(A.setAssetVersion('1.0.16'), '1.0.16');
  assert.strictEqual(A.withVersion('assets/portraits/huangyueying.jpg'), 'assets/portraits/huangyueying.jpg?v=1.0.16');
  const fileEnv = makeSandbox('file:');
  ['src/config.js', 'src/engine/assets.js'].forEach((f) => loadInto(fileEnv, f));
  fileEnv.TSG.Assets.setAssetVersion('1.0.16');
  assert.strictEqual(fileEnv.TSG.Assets.withVersion('assets/portraits/huangyueying.jpg'), 'assets/portraits/huangyueying.jpg');

  // 热登记后状态切为 ready
  const prevRev = A._assetRevision;
  assert.strictEqual(A.registerReadyAsset('portraits', '__unregistered_portrait__', 'assets/portraits/__unregistered_portrait__.jpg'), true);
  assert.strictEqual(A.getCatalogEntry('portraits', '__unregistered_portrait__').isReady, true);
  assert.ok(A._assetRevision > prevRev);

  // 3. 8 首 BGM 通道与合成器回退
  const au = httpsEnv.TSG.Audio;
  const audit = au.getAudioAudit();
  assert.strictEqual(audit.totalChannels, 8, 'Audio audit must report 8 BGM channels');
  assert.strictEqual(audit.coreFiles.length, 6);
  assert.strictEqual(audit.extendedFiles.length, 2);
  assert.ok(audit.hdTracks['assets/audio/bgm_ending_hist.mp3']);
  assert.ok(audit.hdTracks['assets/audio/bgm_epitaph.mp3']);
  au.audioMode = 'synth';
  au.playBGM('epitaph', true);
  assert.strictEqual(au.bgmName, 'epitaph');
  au.playBGM('ending_if', true);
  assert.strictEqual(au.bgmName, 'ending_if');

  // 4. 资产缺口矩阵 CSV 与 preview 数据包校验
  const csvPath = path.join(ROOT, 'docs', 'ASSET_PRODUCTION_MATRIX.csv');
  assert.ok(fs.existsSync(csvPath), 'ASSET_PRODUCTION_MATRIX.csv must exist');
  const csvLines = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
  assert.strictEqual(csvLines.length, 1 + 85 + 8 + 12 + 8, `Expected 114 CSV lines (header+85+8+12+8), got ${csvLines.length}`);
  assert.ok(fs.existsSync(path.join(ROOT, 'preview', 'asset_review_data.js')), 'preview/asset_review_data.js must exist');

  // 5. 离线洗图脚本自测
  const pOut = execFileSync(process.execPath, [path.join(ROOT, 'tools', 'process_portraits.js'), '--self-test'], { encoding: 'utf8' });
  assert.ok(pOut.includes('SELF_TEST_PASS'), 'process_portraits self-test must pass');
  const sOut = execFileSync(process.execPath, [path.join(ROOT, 'tools', 'process_sprites_2f.js'), '--self-test'], { encoding: 'utf8' });
  assert.ok(sOut.includes('SELF_TEST_PASS'), 'process_sprites_2f self-test must pass');

  // 6. 本地预览页校验（4 页签 / 1x-2x / 导出 / 零 fetch / 零 getImageData）
  const html = fs.readFileSync(path.join(ROOT, 'preview', 'asset_review.html'), 'utf8');
  for (const token of ['data-tab="portraits"', 'data-tab="battle2f"', 'data-tab="backgrounds"', 'data-tab="audio"', 'btnSpeedToggle', 'btnExportJson', 'btnExportCsv']) {
    assert.ok(html.includes(token), `asset_review.html missing ${token}`);
  }
  assert.strictEqual(/\bfetch\s*\(/.test(html), false, 'asset_review.html must not call fetch()');
  assert.strictEqual(/\bgetImageData\s*\(/.test(html), false, 'asset_review.html must not call getImageData()');

  // 7. 9 文件文案扫描报告校验（含 Task 14.4/16.4 新增名册与羁绊对白）
  const taPath = path.join(ROOT, 'tests', 'reports', 'text_audit_latest.json');
  assert.ok(fs.existsSync(taPath), 'text_audit_latest.json must exist');
  const ta = JSON.parse(fs.readFileSync(taPath, 'utf8'));
  assert.strictEqual(ta.readOnly, true);
  assert.strictEqual(ta.filesScanned.length, 15);
  assert.strictEqual(ta.summary.p0Count, 0, 'Must keep 0 P0 findings across all 7 files');
  assert.ok(ta.summary.p1Count > 0, 'Scanner must still report P1 context findings');

  console.log('verify_011_asset_pipeline PASS', JSON.stringify({
    catalog: catSum,
    zero_404_planned_fallback: 'pass',
    dynamic_version_refresh: 'pass',
    audio_8_channels: 'pass',
    csv_rows: csvLines.length - 1,
    batch_processors_selftest: 'pass',
    preview_wall_offline: 'pass',
    text_audit_findings: ta.summary.totalFindings,
  }));
}

main();
