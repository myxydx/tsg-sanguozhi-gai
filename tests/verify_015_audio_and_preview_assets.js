'use strict';

/**
 * Task 15 · 8 首 Lyria BGM 双音源加固、预览验收墙升级与资产干跑管线校验脚本（零依赖 Node.js）
 * 覆盖：
 *  15.1 getAudioAudit() 8 通道规范（-14 LUFS / 0.45s Crossfade / 13 曲合成回退）、
 *       file:// 下缺 MP3 静默回退（含 epitaph -> chronicle 与 ending_if -> epilogue 修复）、
 *       模拟 MP3 就绪后的 HD 播放与 setAudioMode('synth' <-> 'hd') 无缝切换
 *  15.2/15.3/15.4 preview/asset_review.html 原型底图页签/规范栏/零 fetch/零像素读取校验，
 *       promote_preview_dryrun.json 校验（DRY_RUN、overwritesLive=0、validationErrorCount=0、task15PendingCount 准确），
 *       正式 assets/ 零修改
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function loadInto(ctx, relPath) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), 'utf8'), ctx, { filename: relPath });
}

function makeAudioSandbox(mockBehavior) {
  const createdAudio = [];
  const intervals = [];
  let nextId = 1;
  const mem = new Map();
  const sandbox = {
    window: null,
    TSG: {},
    location: { protocol: 'file:', search: '' },
    localStorage: {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => { mem.set(k, String(v)); },
      removeItem: (k) => { mem.delete(k); },
    },
    Audio: function (src) {
      const el = {
        src,
        loop: false,
        volume: 0,
        paused: false,
        currentTime: 0,
        onerror: null,
        oncanplay: null,
        pause() { el.paused = true; },
        play() {
          if (mockBehavior === 'fail') {
            if (typeof el.onerror === 'function') el.onerror(new Error('missing mp3'));
            return Promise.reject(new Error('missing mp3'));
          }
          if (mockBehavior === 'ready') {
            el.paused = false;
            if (typeof el.oncanplay === 'function') el.oncanplay();
            return Promise.resolve();
          }
          return Promise.resolve();
        },
      };
      createdAudio.push(el);
      return el;
    },
    setInterval(fn) {
      const id = nextId++;
      intervals.push({ id, fn });
      return id;
    },
    clearInterval(id) {
      const idx = intervals.findIndex((x) => x.id === id);
      if (idx >= 0) intervals.splice(idx, 1);
    },
    setTimeout(fn) { if (typeof fn === 'function') fn(); return nextId++; },
    clearTimeout() {},
    Date, Math, JSON, Object, Array, Number, String, Boolean, Error, Promise,
    console: { log() {}, info() {}, warn() {}, error() {} },
    __createdAudio: createdAudio,
    __intervals: intervals,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  loadInto(sandbox, 'src/config.js');
  loadInto(sandbox, 'src/engine/storage_adapter.js');
  loadInto(sandbox, 'src/engine/audio.js');
  return sandbox;
}

function main() {
  // 15.1 · 8 通道规范与 file:// 静默回退（含 epitaph / ending_if）
  const failEnv = makeAudioSandbox('fail');
  const auFail = failEnv.TSG.Audio;
  const audit = auFail.getAudioAudit();
  assert.strictEqual(audit.totalChannels, 8, 'Expected 8 audio channels');
  assert.strictEqual(audit.targetLufs, -14, 'Expected -14 LUFS spec');
  assert.strictEqual(audit.crossfadeSec, 0.45, 'Expected 0.45s crossfade');
  assert.ok(audit.fallbackSynthTracks >= 13, `Expected >=13 synth tracks, got ${audit.fallbackSynthTracks}`);
  assert.strictEqual(audit.channels.length, 8);

  const testTracks = ['title', 'chronicle', 'world', 'dungeon', 'battle', 'boss', 'epilogue', 'ending_if', 'epitaph'];
  for (const name of testTracks) {
    auFail.audioMode = 'hd';
    auFail.resetHdStatus();
    auFail.playBGM(name, true);
    assert.strictEqual(auFail.bgmName, name, `Logical bgmName should stay ${name}`);
    assert.ok(auFail.bgmTimer, `Missing MP3 for ${name} must silently fall back to synth timer`);
  }

  // 验证模拟 MP3 就绪后的双音源即时切换与 resetHdStatus
  const readyEnv = makeAudioSandbox('ready');
  const auReady = readyEnv.TSG.Audio;
  auReady.setAudioMode('synth');
  auReady.playBGM('epitaph', true);
  assert.ok(auReady.bgmTimer, 'Synth mode must run synth timer for epitaph');
  auReady.setAudioMode('hd');
  assert.ok(auReady._hdCurrent && auReady._hdCurrentPath === 'assets/audio/bgm_epitaph.mp3', 'Switching to hd must attempt bgm_epitaph.mp3 immediately');
  assert.strictEqual(auReady._hdCurrent.loop, true, 'HD audio element must loop seamlessly');
  auReady.setAudioMode('synth');
  assert.ok(auReady.bgmTimer, 'Switching back to synth must restore synth timer cleanly');

  // 验证预览验收墙（零异步拉取 / 零像素读取 / 规范栏 / 原型底图页签）
  const reviewHtml = fs.readFileSync(path.join(ROOT, 'preview', 'asset_review.html'), 'utf8');
  for (const tok of ['data-tab="archetypes"', '-14 LUFS', '0.45s', 'btnAudioModeToggle', 'portrait_variants.js']) {
    assert.ok(reviewHtml.includes(tok), `asset_review.html missing ${tok}`);
  }
  assert.strictEqual(/\bfetch\s*\(/.test(reviewHtml), false, 'asset_review.html must not contain fetch()');
  assert.strictEqual(/\bgetImageData\s*\(/.test(reviewHtml), false, 'asset_review.html must not contain pixel buffer read');

  // 15.2 · 8 张原型底图 169×169 校验
  const archIds = [
    'arch_general_heavy', 'arch_general_light', 'arch_general_old', 'arch_strategist',
    'arch_civil_official', 'arch_scribe', 'arch_frontier', 'arch_commoner',
  ];
  function getJpegDim(fp) {
    const buf = fs.readFileSync(fp);
    if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
    let i = 2;
    while (i < buf.length - 8) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
    return null;
  }
  for (const ak of archIds) {
    const fp = path.join(ROOT, 'preview', 'output', 'portraits', 'archetypes', ak + '.jpg');
    assert.ok(fs.existsSync(fp), `Missing archetype preview ${ak}.jpg`);
    assert.deepStrictEqual(getJpegDim(fp), { w: 169, h: 169 }, `${ak}.jpg must be 169x169 JPEG`);
  }

  // 15.3 · 20 名 Task 14 名人立绘校验（18 新在 preview/output，tianyu 在 preview/output，chengong 在 preview/output）
  const task14Named = [
    'xunyou', 'zhongyao', 'cuiyan', 'manchong', 'duji',
    'chengyu', 'tianyu', 'mazhong', 'zhangyi_ni', 'luoxian',
    'qiaozhou', 'lvkai', 'zhangzhao', 'guyong', 'buzhi',
    'heqi', 'zhuhuan', 'chengong', 'zhanglu', 'kebineng',
  ];
  for (const pid of task14Named) {
    const fp = path.join(ROOT, 'preview', 'output', 'portraits', pid + '.jpg');
    assert.ok(fs.existsSync(fp), `Missing Task 14 portrait preview ${pid}.jpg`);
    assert.deepStrictEqual(getJpegDim(fp), { w: 169, h: 169 }, `${pid}.jpg must be 169x169 JPEG`);
  }

  // 15.4 · 原 12 项配额缺口校验（10 张 96×48 RGBA PNG + 2 张 1440×960 JPG）
  const newSprites = ['simayi', 'simazhao', 'simayan', 'dengai', 'zhonghui', 'sunce', 'taishici', 'ganning', 'lumeng', 'luxun'];
  for (const sid of newSprites) {
    const fp = path.join(ROOT, 'preview', 'output', 'battle', sid + '_2f.png');
    assert.ok(fs.existsSync(fp), `Missing sprite preview ${sid}_2f.png`);
    const buf = fs.readFileSync(fp);
    assert.strictEqual(buf.readUInt32BE(16), 96, `${sid}_2f.png width must be 96`);
    assert.strictEqual(buf.readUInt32BE(20), 48, `${sid}_2f.png height must be 48`);
    assert.strictEqual(buf[25], 6, `${sid}_2f.png must be RGBA (colorType=6)`);
  }
  for (const bid of ['battle_hulao', 'ending_shuhan']) {
    const fp = path.join(ROOT, 'preview', 'output', 'bg', bid + '.jpg');
    assert.ok(fs.existsSync(fp), `Missing bg preview ${bid}.jpg`);
    assert.deepStrictEqual(getJpegDim(fp), { w: 1440, h: 960 }, `${bid}.jpg must be 1440x960 JPEG`);
  }

  // 验证 promote_preview_dryrun.json 与正式 assets/ 保护
  const dryPath = path.join(ROOT, 'tests', 'reports', 'promote_preview_dryrun.json');
  assert.ok(fs.existsSync(dryPath), 'promote_preview_dryrun.json must exist');
  const dry = JSON.parse(fs.readFileSync(dryPath, 'utf8'));
  assert.strictEqual(dry.mode, 'DRY_RUN');
  assert.strictEqual(dry.overwritesLive, 0, 'Dry-run must never overwrite live assets');
  assert.strictEqual(dry.validationErrorCount, 0, 'Dry-run must have 0 validation errors');
  assert.strictEqual(dry.task15TargetTotal, 109);
  assert.strictEqual(dry.totalCandidates, 109, 'All 109 preview assets must be ready');
  assert.strictEqual(dry.portraits, 66);
  assert.strictEqual(dry.archetypes, 8);
  assert.strictEqual(dry.battle2f, 30);
  assert.strictEqual(dry.bg, 5);
  assert.strictEqual(dry.quotaPendingCount, 0);
  assert.strictEqual(dry.task15PendingCount, 0);

  console.log('verify_015_audio_and_preview_assets PASS', JSON.stringify({
    audio_channels: audit.totalChannels,
    target_lufs: audit.targetLufs,
    crossfade_sec: audit.crossfadeSec,
    fallback_synth_tracks: audit.fallbackSynthTracks,
    epitaph_and_ending_if_fallback: 'PASS',
    review_wall_upgraded: 'PASS',
    task14_portraits_20: 'PASS',
    archetypes_8: 'PASS',
    quota_12_closed: 'PASS',
    preview_dryrun: `${dry.totalCandidates}/${dry.task15TargetTotal} (pending=${dry.task15PendingCount}, overwritesLive=${dry.overwritesLive}, errors=${dry.validationErrorCount})`,
  }));
}

main();
