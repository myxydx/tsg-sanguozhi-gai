/**
 * tools/gen_missing_portraits.js (Epic #9 · 最后 16 位缺失专属肖像编译器)
 * 零外部依赖，读取 GPT 美术总监产出的 16 将像素肖像规格表，生成 169×169 暗炭底 (#151412) 复古像素 PNG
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
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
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
function shade(rgba, f) {
  return [
    Math.max(0, Math.min(255, Math.round(rgba[0] * f))),
    Math.max(0, Math.min(255, Math.round(rgba[1] * f))),
    Math.max(0, Math.min(255, Math.round(rgba[2] * f))),
    rgba[3],
  ];
}

function renderPortrait(spec) {
  // 24x24 logical pixel portrait -> upscaled 7x centered into 169x169 dark charcoal backdrop (#151412)
  const G = 24;
  const bg = hex('#151412');
  const ink = hex('#0D0C0B');
  const skin = hex(spec.skinTone || '#DEB68E');
  const skinDark = shade(skin, 0.80);
  const skinHi = shade(skin, 1.12);
  const hat = hex(spec.hatColor || '#4A4E57');
  const hatHi = shade(hat, 1.22);
  const hatDark = shade(hat, 0.72);
  const robe = hex(spec.robeMain || '#3C4E5A');
  const robeDark = shade(robe, 0.72);
  const trim = hex(spec.robeTrim || '#C8A252');
  const beard = hex(spec.beardColor || '#262320');

  const grid = Array.from({ length: G }, () => new Array(G).fill(null));
  const set = (x, y, c) => { if (x >= 0 && x < G && y >= 0 && y < G && c) grid[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };

  // Shoulders & Robe (y: 17..23)
  rect(3, 18, 18, 6, robe);
  rect(4, 17, 16, 2, robe);
  rect(3, 19, 3, 5, robeDark);
  rect(18, 19, 3, 5, robeDark);
  // Collar V-trim
  rect(9, 17, 6, 2, trim);
  rect(10, 19, 4, 3, trim);
  rect(11, 20, 2, 4, shade(robe, 0.85));

  // Neck
  rect(10, 15, 4, 3, skinDark);

  // Face oval (x: 7..16, y: 7..15)
  rect(7, 8, 10, 7, skin);
  rect(8, 7, 8, 9, skin);
  rect(8, 8, 3, 5, skinHi);
  rect(14, 9, 3, 6, skinDark);
  // Ears
  rect(6, 10, 1, 3, skinDark);
  rect(17, 10, 1, 3, skinDark);

  // Eyes & Brows (standardized eye-line y=11)
  set(9, 11, ink); set(10, 11, ink);
  set(13, 11, ink); set(14, 11, ink);
  if (spec.browStyle === 'fierce') {
    set(8, 9, beard); set(9, 10, beard); set(10, 10, beard);
    set(13, 10, beard); set(14, 10, beard); set(15, 9, beard);
  } else if (spec.browStyle === 'stern') {
    rect(8, 10, 3, 1, beard);
    rect(13, 10, 3, 1, beard);
  } else {
    rect(9, 10, 2, 1, beard);
    rect(13, 10, 2, 1, beard);
  }
  // Nose & Mouth
  set(11, 12, skinDark); set(11, 13, skinDark);
  rect(10, 14, 4, 1, shade(skinDark, 0.85));

  // Beard
  if (spec.beard === 'goatee') {
    rect(10, 15, 4, 2, beard);
    rect(11, 17, 2, 1, beard);
  } else if (spec.beard === 'short') {
    rect(8, 14, 8, 2, beard);
    rect(9, 16, 6, 1, beard);
  } else if (spec.beard === 'full') {
    rect(7, 13, 10, 3, beard);
    rect(8, 16, 8, 2, beard);
    rect(10, 18, 4, 1, beard);
  }

  // Hat / Helmet (y: 2..8)
  if (spec.hatType === 'scholar_cap') {
    rect(8, 3, 8, 4, hat);
    rect(7, 6, 10, 2, hatDark);
    rect(9, 4, 6, 1, hatHi);
    rect(9, 6, 6, 1, trim);
  } else if (spec.hatType === 'headband') {
    rect(7, 5, 10, 3, beard);
    rect(7, 6, 10, 2, hat);
    rect(11, 6, 2, 2, trim);
  } else {
    rect(6, 4, 12, 4, hat);
    rect(7, 3, 10, 2, hatHi);
    rect(6, 7, 12, 1, trim);
    rect(6, 8, 2, 3, hatDark);
    rect(16, 8, 2, 3, hatDark);
    if (spec.hatType === 'plume_helm') {
      rect(10, 1, 4, 2, trim);
      rect(11, 0, 2, 2, hex('#B83B2A'));
    }
  }

  // Render to 169x169 RGBA with subtle vignette
  const W = 169, H = 169, SCALE = 7, OFF = 1;
  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
      const vig = Math.max(0.68, 1 - (dx * dx + dy * dy) * 0.28);
      rgba[idx] = Math.round(bg[0] * vig);
      rgba[idx + 1] = Math.round(bg[1] * vig);
      rgba[idx + 2] = Math.round(bg[2] * vig);
      rgba[idx + 3] = 255;
    }
  }
  for (let gy = 0; gy < G; gy++) {
    for (let gx = 0; gx < G; gx++) {
      const c = grid[gy][gx];
      if (!c) continue;
      for (let sy = 0; sy < SCALE; sy++) {
        for (let sx = 0; sx < SCALE; sx++) {
          const px = OFF + gx * SCALE + sx;
          const py = OFF + gy * SCALE + sy;
          if (px >= 0 && px < W && py >= 0 && py < H) {
            const idx = (py * W + px) * 4;
            rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = 255;
          }
        }
      }
    }
  }
  return encodePNG(W, H, rgba);
}

const specsPath = process.argv[2];
if (!specsPath || !fs.existsSync(specsPath)) {
  console.error('Usage: node tools/gen_missing_portraits.js <specs.json>');
  process.exit(1);
}
const specs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
let count = 0;
for (const sp of specs) {
  const out = path.join('assets/portraits', sp.id + '.png');
  fs.writeFileSync(out, renderPortrait(sp));
  count++;
}
console.log('GEN_16_PORTRAITS_DONE', count);
