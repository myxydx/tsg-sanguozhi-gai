/**
 * tools/gen_task33_bgs.js (TASK-33.2 · 定军山/剑阁/白帝城 16-bit FC 像素战役背景编译器)
 * 零外部依赖：先按 240×135 逻辑像素网格绘制并 4x 锐利放大至 960×540 输出至 preview/output/<id>.png，
 * 再由系统转存为高质量 JPEG 落盘至 assets/bg/<id>.jpg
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
function hex(s) {
  const m = /^#?([0-9a-f]{6})$/i.exec(s || '#666666');
  const v = parseInt(m ? m[1] : '666666', 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function lerp(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}
function shade(c, f) {
  return [
    Math.max(0, Math.min(255, Math.round(c[0] * f))),
    Math.max(0, Math.min(255, Math.round(c[1] * f))),
    Math.max(0, Math.min(255, Math.round(c[2] * f))),
  ];
}
function ridgeY(peaks, xRatio, H) {
  const segs = peaks.length - 1;
  const pos = xRatio * segs;
  const idx = Math.min(segs - 1, Math.floor(pos));
  const frac = pos - idx;
  return Math.round((peaks[idx] + (peaks[idx + 1] - peaks[idx]) * frac) * H);
}

function renderBg(sp) {
  const GW = 240, GH = 135;
  const grid = Array.from({ length: GH }, () => new Array(GW));
  const skyTop = hex(sp.skyTop), skyMid = hex(sp.skyMid), skyHor = hex(sp.skyHorizon);
  const farC = hex(sp.farRidge.color), midC = hex(sp.midRidge.color);
  const featMain = hex(sp.featureMain), featAcc = hex(sp.featureAccent);
  const gTop = hex(sp.groundTop), gMid = hex(sp.groundMid), gBot = hex(sp.groundBot);
  const roadC = hex(sp.roadColor), mistC = hex(sp.mistColor);
  const sun = sp.sunOrMoon || { xRatio: 0.72, yRatio: 0.22, radius: 12, color: '#E6DEC8', halo: '#C8A252' };
  const sunC = hex(sun.color), haloC = hex(sun.halo);
  const sx = Math.round(sun.xRatio * GW), sy = Math.round(sun.yRatio * GH), sr = Math.max(6, Math.round(sun.radius * 0.7));

  const set = (x, y, c) => { if (x >= 0 && x < GW && y >= 0 && y < GH) grid[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };

  // 1. Banded 16-bit sky with Bayer 2x2 dither
  const horizonY = Math.round(GH * 0.56);
  for (let y = 0; y < horizonY; y++) {
    const t = y / horizonY;
    const band = Math.floor(t * 7) / 7;
    const base = band < 0.5 ? lerp(skyTop, skyMid, band * 2) : lerp(skyMid, skyHor, (band - 0.5) * 2);
    for (let x = 0; x < GW; x++) set(x, y, base);
  }
  // Sun / Moon with retro pixel halo
  for (let y = sy - sr * 2; y <= sy + sr * 2; y++) {
    for (let x = sx - sr * 2; x <= sx + sr * 2; x++) {
      const d = Math.hypot(x - sx, y - sy);
      if (d <= sr) set(x, y, sunC);
      else if (d <= sr * 1.55 && ((x + y) & 1) === 0) set(x, y, haloC);
    }
  }
  // 2. Far & Mid Ridges
  for (let x = 0; x < GW; x++) {
    const fy = ridgeY(sp.farRidge.peaks, x / (GW - 1), GH);
    for (let y = fy; y < horizonY; y++) set(x, y, y < fy + 2 ? shade(farC, 1.12) : farC);
    const my = ridgeY(sp.midRidge.peaks, x / (GW - 1), GH);
    for (let y = my; y < horizonY + 8; y++) set(x, y, y < my + 2 ? shade(midC, 1.10) : midC);
  }
  // Mist band at horizon
  for (let y = horizonY - 5; y < horizonY + 4; y++) {
    for (let x = 0; x < GW; x++) {
      if (((x + y) & 1) === 0) set(x, y, mistC);
    }
  }
  // 3. Landmark Feature
  if (sp.feature === 'pine_cliff') {
    // Dingjunshan: steep cliffside watchtower + autumn pines along upper ridge
    rect(164, 48, 34, 24, shade(featMain, 0.85));
    rect(160, 44, 42, 5, featAcc);
    rect(172, 55, 6, 8, hex('#151412'));
    for (let i = 0; i < 8; i++) {
      const px = 14 + i * 28;
      const py = 58 + (i % 3) * 4;
      rect(px + 2, py + 8, 2, 7, hex('#4A3628'));
      rect(px - 2, py + 4, 10, 4, featMain);
      rect(px, py, 6, 4, shade(featMain, 1.15));
    }
  } else if (sp.feature === 'fortress_bridge') {
    // Jiange: twin sheer cliffs + stone pass gate + elevated plank bridge
    rect(0, 34, 52, 46, shade(midC, 0.82));
    rect(188, 30, 52, 50, shade(midC, 0.82));
    rect(46, 56, 148, 7, featMain);
    rect(46, 54, 148, 2, featAcc);
    for (let bx = 56; bx < 188; bx += 22) rect(bx, 63, 4, 16, shade(featMain, 0.72));
    // Central pass gatehouse
    rect(98, 40, 44, 16, featMain);
    rect(94, 36, 52, 5, featAcc);
    rect(114, 46, 12, 10, hex('#151412'));
  } else {
    // Baidi: Yangtze river gorge + dusk citadel on left promontory
    rect(18, 42, 56, 28, featMain);
    rect(14, 38, 64, 5, featAcc);
    rect(30, 30, 32, 8, shade(featMain, 1.1));
    rect(26, 27, 40, 4, featAcc);
    // River shimmer band
    for (let y = horizonY; y < horizonY + 18; y++) {
      for (let x = 0; x < GW; x++) {
        const wCol = ((x + y * 3) % 11 === 0) ? featAcc : shade(mistC, 0.78);
        set(x, y, wCol);
      }
    }
  }
  // 4. Clean low-contrast battle ground (bottom 44%) for crisp sprite readability
  const gStart = sp.feature === 'river_citadel' ? horizonY + 14 : horizonY + 2;
  for (let y = gStart; y < GH; y++) {
    const t = (y - gStart) / Math.max(1, GH - gStart);
    const col = t < 0.45 ? lerp(gTop, gMid, t / 0.45) : lerp(gMid, gBot, (t - 0.45) / 0.55);
    for (let x = 0; x < GW; x++) {
      const jitter = ((x * 13 + y * 7) % 19 === 0) ? shade(col, 0.94) : col;
      set(x, y, jitter);
    }
  }
  // Subtle battle path across middle-lower arena
  for (let y = Math.round(GH * 0.72); y < Math.round(GH * 0.86); y++) {
    for (let x = 10; x < GW - 10; x++) {
      if (((x + y) % 5) !== 0) set(x, y, roadC);
    }
  }

  // Upscale 4x to 960x540 crisp 16-bit pixels
  const S = 4, W = GW * S, H = GH * S;
  const rgba = Buffer.alloc(W * H * 4);
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      const c = grid[gy][gx] || skyTop;
      for (let dy = 0; dy < S; dy++) {
        for (let dx = 0; dx < S; dx++) {
          const idx = ((gy * S + dy) * W + (gx * S + dx)) * 4;
          rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = 255;
        }
      }
    }
  }
  return encodePNG(W, H, rgba);
}

const specsPath = process.argv[2];
const specs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
const prevDir = path.resolve(process.cwd(), 'preview/output');
fs.mkdirSync(prevDir, { recursive: true });
for (const sp of specs) {
  fs.writeFileSync(path.join(prevDir, sp.id + '.png'), renderBg(sp));
}
console.log('GEN_TASK33_BGS_PNG_DONE', specs.length);
