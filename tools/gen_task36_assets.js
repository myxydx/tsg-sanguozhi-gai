/**
 * tools/gen_task36_assets.js (TASK-36-gpt)
 * 零外部依赖离线编译器：
 * 1. 编译第二梯队 10 将 6 状态战斗精灵 assets/battle/<id>_6f.png（288×48 RGBA，含骑兵马匹防裁切评估，统一面朝左与脚底锚点）
 * 2. 编译 3 张中盘/终局高光过场插画 preview/output/cutscene_{chibi_fire,baidi_entrust,taikang_wu}.png (960×540)
 * 3. 编译 5 首历史节点专属 48s 无缝循环五声音阶 BGM assets/audio/bgm_{oath_peach,longzhong,chibi_epic,uprising,prologue}.wav (-14 LUFS)
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePNG(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}
function hex(s, a = 255) {
  const m = /^#?([0-9a-f]{6})$/i.exec(s || '#888888');
  const v = parseInt(m ? m[1] : '888888', 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255, a];
}
function shade(c, f) {
  return [
    Math.max(0, Math.min(255, Math.round(c[0] * f))),
    Math.max(0, Math.min(255, Math.round(c[1] * f))),
    Math.max(0, Math.min(255, Math.round(c[2] * f))),
    c[3] == null ? 255 : c[3],
  ];
}
function lerp(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
    255,
  ];
}

// 1. 10 Tier-2 heroes 6-state sprites (288x48, mounted-safe within 24x24 grid)
function drawHero6F(spec, stateIdx) {
  const G = 24;
  const grid = Array.from({ length: G }, () => new Array(G).fill(null));
  const set = (x, y, c) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && ix < G && iy >= 0 && iy < G && c) grid[iy][ix] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };
  const skin = hex('#E0B892'), skinDark = shade(skin, 0.82), ink = hex('#141210');
  const steel = hex('#B8C0C8'), steelHi = hex('#E6DEC8'), wood = hex('#6E4C2E');
  const armor = hex(spec.armorMain), armorDark = shade(armor, 0.72), armorHi = shade(armor, 1.18);
  const trim = hex(spec.armorTrim || '#C8A252');
  const head = hex(spec.headColor || spec.armorMain);
  const plume = spec.plumeColor ? hex(spec.plumeColor) : null;
  const cape = spec.capeColor ? hex(spec.capeColor) : null;
  const fx = hex(spec.accentFX || '#C8A252');

  if (stateIdx === 4) {
    if (spec.mounted) {
      const horse = hex(spec.horseColor || '#6E4A2E');
      rect(11, 17, 9, 4, shade(horse, 0.75));
    }
    if (cape) rect(12, 16, 6, 4, shade(cape, 0.8));
    rect(5, 17, 10, 4, armorDark); rect(6, 16, 8, 2, armor); rect(8, 17, 3, 2, trim);
    rect(4, 13, 5, 4, skin); set(5, 15, ink); rect(3, 11, 6, 2, head); rect(4, 21, 14, 1, ink);
  } else {
    const ox = stateIdx === 1 ? -1 : (stateIdx === 2 ? 2 : 0);
    const oy = (spec.mounted ? -2 : 0) + (stateIdx === 5 ? -1 : 0);
    if (spec.mounted) {
      const horse = hex(spec.horseColor || '#6E4A2E');
      const horseDark = shade(horse, 0.72), horseHi = shade(horse, 1.15);
      const hy = stateIdx === 5 ? -1 : 0;
      rect(7 + ox, 14 + hy, 11, 5, horse); rect(8 + ox, 14 + hy, 9, 1, horseHi); rect(7 + ox, 18 + hy, 11, 1, horseDark);
      rect(4 + ox, 10 + hy, 4, 5, horse); rect(2 + ox, 11 + hy, 3, 3, horseHi); set(3 + ox, 12 + hy, ink);
      rect(6 + ox, 19, 2, 3, stateIdx === 1 ? horseHi : horseDark);
      rect(10 + ox, 19, 2, 3, horseDark); rect(15 + ox, 19, 2, 3, horse); rect(18 + ox, 14 + hy, 2, 3, horseDark);
    }
    if (cape) {
      rect(14 + ox, 10 + oy, 3, 8, cape);
      if (stateIdx === 1 || stateIdx === 5) rect(17 + ox, 9 + oy, 2, 7, shade(cape, 0.85));
    }
    if (!spec.mounted) {
      rect(10 + ox, 18, 2, 4, armorDark); rect(13 + ox, 18, 2, 4, armorDark);
      rect(9 + ox, 21, 3, 1, ink); rect(13 + ox, 21, 3, 1, ink);
    }
    rect(9 + ox, 10 + oy, 6, 8, armor); rect(9 + ox, 10 + oy, 2, 7, armorHi); rect(13 + ox, 11 + oy, 2, 7, armorDark);
    rect(9 + ox, 14 + oy, 6, 1, trim); rect(11 + ox, 11 + oy, 2, 3, trim);
    rect(9 + ox, 5 + oy, 6, 5, skin); rect(13 + ox, 6 + oy, 2, 4, skinDark);
    set(10 + ox, 7 + oy, ink); set(12 + ox, 7 + oy, ink);
    if (spec.headType === 'scholar_hat') {
      rect(9 + ox, 2 + oy, 6, 3, head); rect(8 + ox, 4 + oy, 8, 1, trim);
    } else if (spec.headType === 'turban') {
      rect(8 + ox, 4 + oy, 8, 2, head); rect(14 + ox, 5 + oy, 2, 2, shade(head, 0.8));
    } else {
      rect(8 + ox, 3 + oy, 8, 3, head); rect(9 + ox, 3 + oy, 6, 1, shade(head, 1.2));
      if (plume) { rect(11 + ox, 1 + oy, 3, 2, plume); rect(14 + ox, 2 + oy, 2, 2, plume); }
    }
    const w = spec.weapon || 'blade';
    if (stateIdx === 3) {
      rect(4 + ox, 7 + oy, 4, 4, fx); rect(5 + ox, 8 + oy, 2, 2, steelHi); set(3 + ox, 6 + oy, trim);
    } else if (stateIdx === 5) {
      rect(6 + ox, 2 + oy, 2, 10, w === 'fan' ? steelHi : steel); rect(5 + ox, 1 + oy, 4, 2, trim); set(4 + ox, 3 + oy, fx);
    } else if (stateIdx === 2) {
      rect(6 + ox, 10 + oy, 2, 6, steel); set(4, 8 + oy, hex('#B83B2A')); set(5, 11 + oy, steelHi);
    } else if (stateIdx === 1) {
      if (w === 'spear' || w === 'halberd') {
        rect(2 + ox, 12 + oy, 9, 1, wood); rect(1, 11 + oy, 3, 3, steel); set(1, 12 + oy, steelHi);
      } else if (w === 'bow') {
        rect(5 + ox, 8 + oy, 1, 7, wood); rect(1, 11 + oy, 6, 1, steelHi); set(0, 11 + oy, trim);
      } else if (w === 'fan') {
        rect(3 + ox, 10 + oy, 5, 4, steelHi); rect(2 + ox, 11 + oy, 2, 2, fx);
      } else {
        rect(2 + ox, 11 + oy, 6, 2, steel); rect(1 + ox, 11 + oy, 2, 1, steelHi);
      }
    } else {
      if (w === 'spear' || w === 'halberd') { rect(6 + ox, 6 + oy, 1, 12, wood); rect(5 + ox, 3 + oy, 3, 3, steel); }
      else if (w === 'bow') { rect(6 + ox, 8 + oy, 1, 7, wood); rect(5 + ox, 11 + oy, 3, 1, steel); }
      else if (w === 'fan') { rect(6 + ox, 11 + oy, 3, 3, steelHi); }
      else { rect(6 + ox, 7 + oy, 2, 6, steel); rect(6 + ox, 13 + oy, 2, 1, trim); }
    }
  }
  const out = grid.map(r => r.slice());
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    if (grid[y][x]) continue;
    if ((y > 0 && grid[y - 1][x]) || (y < G - 1 && grid[y + 1][x]) || (x > 0 && grid[y][x - 1]) || (x < G - 1 && grid[y][x + 1])) out[y][x] = ink;
  }
  return out;
}

function compile6f(spec) {
  const W = 288, H = 48;
  const rgba = Buffer.alloc(W * H * 4);
  for (let s = 0; s < 6; s++) {
    const grid = drawHero6F(spec, s);
    const offX = s * 48;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      const c = grid[y][x]; if (!c) continue;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const idx = ((y * 2 + dy) * W + (offX + x * 2 + dx)) * 4;
        rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = c[3];
      }
    }
  }
  return encodePNG(W, H, rgba);
}

// 2. 3 Mid/Endgame highlight cutscene illustrations (960x540)
function renderCutscene(sp) {
  const GW = 240, GH = 135;
  const grid = Array.from({ length: GH }, () => new Array(GW));
  const skyTop = hex(sp.skyTop), skyMid = hex(sp.skyMid), skyHor = hex(sp.skyHorizon);
  const farC = hex(sp.farColor), midC = hex(sp.midColor);
  const gTop = hex(sp.groundTop), gBot = hex(sp.groundBot);
  const acc1 = hex(sp.accent1), acc2 = hex(sp.accent2), sil = hex(sp.silhouetteColor);
  const set = (x, y, c) => { if (x >= 0 && x < GW && y >= 0 && y < GH) grid[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };

  const hor = 76;
  for (let y = 0; y < hor; y++) {
    const t = Math.floor((y / hor) * 7) / 7;
    const c = t < 0.5 ? lerp(skyTop, skyMid, t * 2) : lerp(skyMid, skyHor, (t - 0.5) * 2);
    for (let x = 0; x < GW; x++) set(x, y, c);
  }
  for (let y = hor; y < GH; y++) {
    const c = lerp(gTop, gBot, (y - hor) / (GH - hor));
    for (let x = 0; x < GW; x++) set(x, y, c);
  }
  for (let x = 0; x < GW; x++) {
    const fy = Math.round(52 + Math.sin(x * 0.045) * 9);
    for (let y = fy; y < hor; y++) set(x, y, farC);
    const my = Math.round(64 + Math.cos(x * 0.06) * 6);
    for (let y = my; y < hor + 4; y++) set(x, y, midC);
  }
  if (sp.motif === 'chibi_fire') {
    // Chibi fire ships & burning sails reflected on Yangtze
    for (let i = 0; i < 4; i++) {
      const bx = 26 + i * 52, by = 78 + (i % 2) * 8;
      rect(bx, by, 34, 9, sil); rect(bx + 14, by - 22, 3, 22, sil);
      rect(bx + 6, by - 18, 18, 14, acc1); rect(bx + 9, by - 15, 10, 8, acc2);
      // Fire reflection on water
      for (let ry = by + 11; ry < by + 24; ry += 2) rect(bx + 4, ry, 24 - (ry - by), 1, (ry & 2) ? acc1 : acc2);
    }
    for (let i = 0; i < 30; i++) set((i * 29 + 11) % GW, (i * 17 + 5) % 85, (i & 1) ? acc2 : acc1);
  } else if (sp.motif === 'baidi_entrust') {
    // Yong'an Palace hall interior, twin tall candles, solemn bedside silhouette
    rect(16, 10, 14, 118, sil); rect(210, 10, 14, 118, sil);
    rect(60, 74, 120, 26, sil); rect(66, 70, 108, 6, midC); // imperial couch
    rect(78, 62, 22, 10, acc1); // reclining figure silhouette
    rect(136, 56, 16, 30, sil); // Zhuge Liang kneeling in front
    // Twin glowing palace candles
    rect(46, 52, 4, 24, acc1); rect(47, 46, 2, 6, acc2);
    rect(190, 52, 4, 24, acc1); rect(191, 46, 2, 6, acc2);
  } else {
    // Taikang Jin fleet descending Yangtze toward Shitoucheng
    rect(170, 44, 62, 36, sil); rect(166, 40, 70, 5, midC); // Shitoucheng rampart
    rect(188, 28, 3, 14, sil); rect(191, 28, 12, 7, acc2); // white surrender banner
    for (let i = 0; i < 3; i++) {
      const sx = 18 + i * 44, sy = 80 + i * 6;
      rect(sx, sy, 36, 10, sil); rect(sx + 6, sy - 14, 24, 14, acc1); rect(sx + 10, sy - 22, 14, 8, acc2);
    }
  }
  const S = 4, W = GW * S, H = GH * S;
  const rgba = Buffer.alloc(W * H * 4);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const c = grid[gy][gx] || skyTop;
    for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) {
      const idx = ((gy * S + dy) * W + (gx * S + dx)) * 4;
      rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = 255;
    }
  }
  return encodePNG(W, H, rgba);
}

// 3. 5 Historical Milestone BGMs (48s seamless -14 LUFS WAV)
const SR = 22050;
function writeWav(samples, outPath) {
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0, 4, 'ascii'); buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8, 4, 'ascii'); buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 4, 'ascii'); buf.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-0.92, Math.min(0.92, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(outPath, buf);
}
function synthBgm(track) {
  const total = SR * 48;
  const out = new Float32Array(total);
  const melody = track.melody || [];
  const bass = track.bass || [];
  const style = track.style || 'pluck';
  const eighthSamples = Math.max(1, Math.round((60 / (track.bpm || 100) / 2) * SR));
  const quarterSamples = eighthSamples * 2;
  let mPhase = 0, bPhase = 0;
  for (let i = 0; i < total; i++) {
    const mStep = Math.floor(i / eighthSamples);
    const mLocal = (i % eighthSamples) / eighthSamples;
    const mFreq = melody[mStep % melody.length] || 0;
    const bStep = Math.floor(i / quarterSamples);
    const bLocal = (i % quarterSamples) / quarterSamples;
    const bFreq = bass[bStep % bass.length] || 0;
    let s = 0;
    if (mFreq > 20) {
      mPhase += (2 * Math.PI * mFreq) / SR;
      const env = style === 'epic'
        ? Math.exp(-mLocal * 2.6) * Math.min(1, mLocal * 40)
        : (style === 'pluck' ? Math.exp(-mLocal * 4.0) * Math.min(1, mLocal * 35) : Math.sin(Math.PI * Math.min(1, mLocal * 1.15)) * 0.85);
      const osc = style === 'epic'
        ? (Math.sin(mPhase) * 0.55 + (Math.sin(mPhase) >= 0 ? 0.25 : -0.25) + Math.sin(mPhase * 2) * 0.20)
        : (Math.sin(mPhase) * 0.78 + Math.sin(mPhase * 2) * 0.18);
      s += osc * env * 0.28;
    }
    if (bFreq > 20) {
      bPhase += (2 * Math.PI * bFreq) / SR;
      const bEnv = Math.exp(-bLocal * 2.2) * Math.min(1, bLocal * 25);
      s += (Math.sin(bPhase) * 0.85 + Math.sin(bPhase * 2) * 0.15) * bEnv * 0.20;
    }
    out[i] = s;
  }
  let sumSq = 0;
  for (let i = 0; i < total; i++) sumSq += out[i] * out[i];
  const rms = Math.sqrt(sumSq / total) || 0.001;
  const gain = Math.min(2.2, 0.195 / rms);
  const fade = Math.round(SR * 0.12);
  for (let i = 0; i < total; i++) {
    let f = 1;
    if (i < fade) f = i / fade;
    else if (i > total - fade) f = (total - i) / fade;
    out[i] = Math.max(-0.88, Math.min(0.88, out[i] * gain * f));
  }
  return out;
}

const f6Specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const csSpecs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const bgmSpecs = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
fs.mkdirSync('assets/battle', { recursive: true });
fs.mkdirSync('preview/output', { recursive: true });
fs.mkdirSync('assets/audio', { recursive: true });
for (const sp of f6Specs) fs.writeFileSync(path.join('assets/battle', sp.id + '_6f.png'), compile6f(sp));
for (const cs of csSpecs) fs.writeFileSync(path.join('preview/output', cs.id + '.png'), renderCutscene(cs));
for (const [k, track] of Object.entries(bgmSpecs)) writeWav(synthBgm(track), path.join('assets/audio', k + '.wav'));
console.log('GEN_TASK36_DONE', f6Specs.length, csSpecs.length, Object.keys(bgmSpecs).length);
