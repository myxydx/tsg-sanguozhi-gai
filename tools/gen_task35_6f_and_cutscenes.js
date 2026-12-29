/**
 * tools/gen_task35_6f_and_cutscenes.js (TASK-35.1 + 35.3)
 * 零外部依赖编译器：
 * 1. 为 8 核心名将编译 6 状态战斗精灵表 assets/battle/<id>_6f.png (288×48 RGBA，帧序: idle/attack/hit/cast/down/victory，统一面朝左)
 * 2. 为 3 大高光过场（桃园结义/出师表/五丈原）编译 16-bit FC 像素插画 preview/output/<id>.png (960×540)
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

// 6 states: 0=idle, 1=attack, 2=hit, 3=cast, 4=down, 5=victory
function drawHeroState(spec, stateIdx) {
  const G = 24;
  const grid = Array.from({ length: G }, () => new Array(G).fill(null));
  const set = (x, y, c) => { const ix = Math.round(x), iy = Math.round(y); if (ix >= 0 && ix < G && iy >= 0 && iy < G && c) grid[iy][ix] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };

  const skin = hex('#E0B892'), ink = hex('#141210');
  const steel = hex('#B8C0C8'), steelHi = hex('#E6DEC8'), wood = hex('#6E4C2E');
  const armor = hex(spec.armorMain), armorDark = shade(armor, 0.72), armorHi = shade(armor, 1.18);
  const trim = hex(spec.armorTrim || '#C8A252');
  const head = hex(spec.headColor || spec.armorMain);
  const plume = spec.plumeColor ? hex(spec.plumeColor) : null;
  const cape = spec.capeColor ? hex(spec.capeColor) : null;
  const fx = hex(spec.accentFX || '#C8A252');

  if (stateIdx === 4) {
    // Down / Kneeling defeated pose (keeping foot anchor at y=21..22)
    if (cape) rect(13, 16, 6, 4, shade(cape, 0.8));
    rect(7, 17, 10, 4, armorDark);
    rect(8, 16, 8, 2, armor);
    rect(10, 17, 3, 2, trim);
    rect(6, 13, 5, 4, skin);
    set(7, 15, ink);
    rect(5, 11, 6, 2, head);
    rect(6, 21, 12, 1, ink);
  } else {
    const ox = stateIdx === 1 ? -2 : (stateIdx === 2 ? 2 : 0);
    const oy = stateIdx === 5 ? -1 : 0;
    if (cape) {
      rect(14 + ox, 10 + oy, 3, 8, cape);
      if (stateIdx === 1 || stateIdx === 5) rect(17 + ox, 9 + oy, 2, 7, shade(cape, 0.85));
    }
    // Legs
    rect(10 + ox, 18, 2, 4, armorDark);
    rect(13 + ox, 18, 2, 4, armorDark);
    rect(9 + ox, 21, 3, 1, ink);
    rect(13 + ox, 21, 3, 1, ink);
    // Torso
    rect(9 + ox, 10 + oy, 6, 8, armor);
    rect(9 + ox, 10 + oy, 2, 7, armorHi);
    rect(13 + ox, 11 + oy, 2, 7, armorDark);
    rect(9 + ox, 14 + oy, 6, 1, trim);
    rect(11 + ox, 11 + oy, 2, 3, trim);
    // Head
    rect(9 + ox, 5 + oy, 6, 5, skin);
    set(10 + ox, 7 + oy, ink); set(12 + ox, 7 + oy, ink);
    // Headgear
    if (spec.headType === 'scholar_hat') {
      rect(9 + ox, 2 + oy, 6, 3, head);
      rect(8 + ox, 4 + oy, 8, 1, trim);
    } else {
      rect(8 + ox, 3 + oy, 8, 3, head);
      rect(9 + ox, 3 + oy, 6, 1, shade(head, 1.2));
      if (plume) { rect(11 + ox, 1 + oy, 3, 2, plume); rect(14 + ox, 2 + oy, 2, 2, plume); }
    }
    // State-specific weapon / FX
    const w = spec.weapon || 'blade';
    if (stateIdx === 3) {
      // Cast strategy: raised talisman / fan glow
      rect(4 + ox, 7 + oy, 4, 4, fx);
      rect(5 + ox, 8 + oy, 2, 2, steelHi);
      set(3 + ox, 6 + oy, trim); set(7 + ox, 5 + oy, trim);
    } else if (stateIdx === 5) {
      // Victory: weapon raised high + gold glint
      rect(6 + ox, 2 + oy, 2, 10, w === 'fan' ? steelHi : steel);
      rect(5 + ox, 1 + oy, 4, 2, trim);
      set(4 + ox, 3 + oy, fx); set(17 + ox, 4 + oy, fx);
    } else if (stateIdx === 2) {
      // Hit recoil + spark
      rect(6 + ox, 10, 2, 6, steel);
      set(4, 8, hex('#B83B2A')); set(5, 11, steelHi); set(3, 13, hex('#B83B2A'));
    } else if (stateIdx === 1) {
      // Attack slash/thrust left
      if (w === 'spear' || w === 'halberd') {
        rect(1 + ox, 12, 10, 1, wood); rect(0, 11, 3, 3, steel); set(0, 12, steelHi);
      } else if (w === 'fan') {
        rect(3 + ox, 10, 5, 4, steelHi); rect(2 + ox, 11, 2, 2, fx);
      } else {
        rect(1 + ox, 11, 7, 2, steel); rect(0, 11, 2, 1, steelHi);
      }
    } else {
      // Idle
      if (w === 'spear' || w === 'halberd') {
        rect(6, 6, 1, 12, wood); rect(5, 3, 3, 3, steel);
      } else if (w === 'fan') {
        rect(6, 11, 3, 3, steelHi); set(8, 13, wood);
      } else {
        rect(6, 7, 2, 6, steel); rect(6, 13, 2, 1, trim);
      }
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
    const grid = drawHeroState(spec, s);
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

function renderCutscene(sp) {
  const GW = 240, GH = 135;
  const grid = Array.from({ length: GH }, () => new Array(GW));
  const skyTop = hex(sp.skyTop), skyMid = hex(sp.skyMid), skyHor = hex(sp.skyHorizon);
  const farC = hex(sp.farColor), midC = hex(sp.midColor);
  const gTop = hex(sp.groundTop), gBot = hex(sp.groundBot);
  const acc1 = hex(sp.accent1), acc2 = hex(sp.accent2), sil = hex(sp.silhouetteColor);
  const set = (x, y, c) => { if (x >= 0 && x < GW && y >= 0 && y < GH) grid[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };

  const hor = 78;
  for (let y = 0; y < hor; y++) {
    const t = Math.floor((y / hor) * 7) / 7;
    const c = t < 0.5 ? lerp(skyTop, skyMid, t * 2) : lerp(skyMid, skyHor, (t - 0.5) * 2);
    for (let x = 0; x < GW; x++) set(x, y, c);
  }
  for (let y = hor; y < GH; y++) {
    const c = lerp(gTop, gBot, (y - hor) / (GH - hor));
    for (let x = 0; x < GW; x++) set(x, y, c);
  }
  // Distant hills
  for (let x = 0; x < GW; x++) {
    const fy = Math.round(52 + Math.sin(x * 0.04) * 10);
    for (let y = fy; y < hor; y++) set(x, y, farC);
    const my = Math.round(64 + Math.cos(x * 0.06) * 7);
    for (let y = my; y < hor + 4; y++) set(x, y, midC);
  }
  if (sp.motif === 'peach_blossom') {
    // Three sworn brothers silhouettes + peach tree canopy & incense table
    rect(16, 20, 44, 24, acc1); rect(24, 14, 30, 14, acc2);
    rect(180, 18, 48, 26, acc1); rect(190, 12, 30, 14, acc2);
    rect(100, 82, 40, 16, sil); rect(116, 76, 8, 6, acc2); // altar + incense
    // 3 silhouettes
    rect(68, 68, 14, 32, sil); rect(113, 62, 14, 34, sil); rect(158, 68, 14, 32, sil);
    // Falling blossoms
    for (let i = 0; i < 28; i++) set((i * 37) % GW, (i * 19) % 110, (i & 1) ? acc1 : acc2);
  } else if (sp.motif === 'imperial_scroll') {
    // Palace hall columns + illuminated imperial memorial scroll
    rect(24, 18, 14, 100, sil); rect(202, 18, 14, 100, sil);
    rect(72, 34, 96, 62, acc1); rect(76, 38, 88, 54, acc2);
    for (let sx = 86; sx < 156; sx += 10) rect(sx, 44, 2, 40, sil);
    rect(112, 98, 16, 24, sil); // Zhuge Liang bowing silhouette
  } else {
    // Wuzhangyuan: night sky stars, glowing commander tent, falling star streak
    for (let i = 0; i < 36; i++) set((i * 43 + 7) % GW, (i * 13 + 3) % 58, (i % 3 === 0) ? acc2 : acc1);
    for (let k = 0; k < 28; k++) set(170 - k, 16 + Math.floor(k * 0.55), k < 6 ? acc2 : acc1);
    rect(84, 62, 72, 34, sil); rect(108, 72, 24, 24, acc1); rect(114, 78, 12, 18, acc2); // lit tent
    rect(24, 76, 26, 20, sil); rect(190, 76, 26, 20, sil); // flanking tents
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

const f6Specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const csSpecs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
fs.mkdirSync('assets/battle', { recursive: true });
fs.mkdirSync('preview/output', { recursive: true });
for (const sp of f6Specs) {
  fs.writeFileSync(path.join('assets/battle', sp.id + '_6f.png'), compile6f(sp));
}
for (const cs of csSpecs) {
  fs.writeFileSync(path.join('preview/output', cs.id + '.png'), renderCutscene(cs));
}
console.log('GEN_TASK35_ART_DONE', f6Specs.length, csSpecs.length);
