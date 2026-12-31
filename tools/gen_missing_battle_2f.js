/**
 * tools/gen_missing_battle_2f.js
 * 零依赖 16-bit FC 像素战斗双帧精灵编译器（96×48 RGBA PNG，透明底，统一面朝左，1px 深墨外描边）
 * 读取 GPT 美术总监产出的 12 将造型配色表，编译输出至 assets/battle/<id>_2f.png
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 table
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
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePNG(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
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

function drawFrame(spec, isAttack) {
  // 24x24 logical grid -> upscaled 2x to 48x48, facing LEFT
  const G = 24;
  const grid = Array.from({ length: G }, () => new Array(G).fill(null));
  const set = (x, y, col) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && ix < G && iy >= 0 && iy < G && col) grid[iy][ix] = col;
  };
  const rect = (x, y, w, h, col) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, col);
  };

  const skin = hex('#E0B892');
  const skinDark = shade(skin, 0.82);
  const ink = hex('#141210');
  const steel = hex('#B8C0C8');
  const steelHi = hex('#E6DEC8');
  const wood = hex('#6E4C2E');
  const armor = hex(spec.armorMain);
  const armorDark = shade(armor, 0.72);
  const armorHi = shade(armor, 1.18);
  const trim = hex(spec.armorTrim || '#C8A252');
  const head = hex(spec.headColor || spec.armorMain);
  const plume = spec.plumeColor ? hex(spec.plumeColor) : null;
  const cape = spec.capeColor ? hex(spec.capeColor) : null;

  const ox = isAttack ? -2 : 0;
  const oy = spec.mounted ? -2 : 0;

  // Mounted horse body (facing left)
  if (spec.mounted) {
    const horse = hex(spec.horseColor || '#6E4A2E');
    const horseDark = shade(horse, 0.72);
    const horseHi = shade(horse, 1.15);
    // Horse torso
    rect(7 + ox, 14, 11, 5, horse);
    rect(8 + ox, 14, 9, 1, horseHi);
    rect(7 + ox, 18, 11, 1, horseDark);
    // Horse neck & head (left)
    rect(4 + ox, 10, 4, 5, horse);
    rect(2 + ox, 11, 3, 3, horseHi);
    set(3 + ox, 12, ink); // eye
    // Horse legs
    rect(6 + ox, 19, 2, 3, isAttack ? horseHi : horseDark);
    rect(10 + ox, 19, 2, 3, horseDark);
    rect(15 + ox, 19, 2, 3, horse);
    // Tail
    rect(18 + ox, 14, 2, 3, horseDark);
  }

  // Cape behind body (right side since facing left)
  if (cape) {
    rect(14 + ox, 10 + oy, 3, 8, cape);
    if (isAttack) rect(17 + ox, 11 + oy, 2, 6, shade(cape, 0.8));
  }

  // Legs (if infantry)
  if (!spec.mounted) {
    rect(10 + ox, 18, 2, 4, armorDark);
    rect(13 + ox, 18, 2, 4, armorDark);
    rect(9 + ox, 21, 3, 1, ink);
    rect(13 + ox, 21, 3, 1, ink);
  }

  // Torso / Armor
  rect(9 + ox, 10 + oy, 6, 8, armor);
  rect(9 + ox, 10 + oy, 2, 7, armorHi);
  rect(13 + ox, 11 + oy, 2, 7, armorDark);
  rect(9 + ox, 14 + oy, 6, 1, trim); // belt
  rect(11 + ox, 11 + oy, 2, 3, trim); // chest emblem

  // Head & face (facing left)
  rect(9 + ox, 5 + oy, 6, 5, skin);
  rect(13 + ox, 6 + oy, 2, 4, skinDark);
  set(10 + ox, 7 + oy, ink); // left-facing eye
  set(12 + ox, 7 + oy, ink);

  // Headgear
  if (spec.headType === 'scholar_hat') {
    rect(9 + ox, 2 + oy, 6, 3, head);
    rect(8 + ox, 4 + oy, 8, 1, trim);
  } else if (spec.headType === 'turban') {
    rect(8 + ox, 4 + oy, 8, 2, head);
    rect(14 + ox, 5 + oy, 2, 2, shade(head, 0.8));
  } else {
    rect(8 + ox, 3 + oy, 8, 3, head);
    rect(9 + ox, 3 + oy, 6, 1, shade(head, 1.2));
    if (spec.headType === 'plume_helmet' && plume) {
      rect(11 + ox, 1 + oy, 3, 2, plume);
      rect(14 + ox, 2 + oy, 2, 2, plume);
    }
  }

  // Shield
  if (spec.shield) {
    rect(13 + ox, 12 + oy, 3, 5, wood);
    rect(14 + ox, 13 + oy, 1, 3, trim);
  }

  // Weapon (left hand, idle raised vs attack thrust/slash left)
  const w = spec.weapon || 'blade';
  if (w === 'fan') {
    if (isAttack) {
      rect(4 + ox, 10 + oy, 4, 4, steelHi);
      rect(3 + ox, 11 + oy, 2, 2, trim);
    } else {
      rect(6 + ox, 11 + oy, 3, 3, steelHi);
      set(8 + ox, 13 + oy, wood);
    }
  } else if (w === 'spear' || w === 'halberd') {
    if (isAttack) {
      rect(1 + ox, 12 + oy, 10, 1, wood);
      rect(0, 11 + oy, 3, 3, steel);
      set(0, 12 + oy, steelHi);
      if (w === 'halberd') rect(2 + ox, 9 + oy, 2, 3, trim);
    } else {
      rect(6 + ox, 6 + oy, 1, 12, wood);
      rect(5 + ox, 3 + oy, 3, 3, steel);
      set(6 + ox, 3 + oy, steelHi);
      if (w === 'halberd') rect(4 + ox, 5 + oy, 2, 2, trim);
    }
  } else if (w === 'bow') {
    if (isAttack) {
      // Drawn bow/crossbow releasing arrow left
      rect(5 + ox, 8 + oy, 1, 7, wood);
      set(6 + ox, 7 + oy, wood);
      set(6 + ox, 15 + oy, wood);
      rect(1, 11 + oy, 6, 1, steelHi);
      set(0, 11 + oy, trim);
    } else {
      rect(6 + ox, 8 + oy, 1, 7, wood);
      set(7 + ox, 7 + oy, wood);
      set(7 + ox, 15 + oy, wood);
      rect(5 + ox, 11 + oy, 3, 1, steel);
    }
  } else {
    // sword / blade
    if (isAttack) {
      rect(2 + ox, 11 + oy, 6, 2, steel);
      rect(1 + ox, 11 + oy, 2, 1, steelHi);
      rect(8 + ox, 11 + oy, 1, 2, trim);
      // subtle slash glint
      set(1, 9 + oy, steelHi);
      set(1, 14 + oy, trim);
    } else {
      rect(6 + ox, 7 + oy, 2, 6, steel);
      set(6 + ox, 7 + oy, steelHi);
      rect(6 + ox, 13 + oy, 2, 1, trim);
    }
  }

  // Auto 1px dark-ink outline on 24x24 grid
  const out = grid.map(r => r.slice());
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      if (grid[y][x]) continue;
      if ((y > 0 && grid[y - 1][x]) || (y < G - 1 && grid[y + 1][x]) ||
          (x > 0 && grid[y][x - 1]) || (x < G - 1 && grid[y][x + 1])) {
        out[y][x] = ink;
      }
    }
  }
  return out;
}

function compileSheet(spec) {
  const f0 = drawFrame(spec, false);
  const f1 = drawFrame(spec, true);
  const W = 96, H = 48;
  const rgba = Buffer.alloc(W * H * 4);
  const blit = (grid, offX) => {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const c = grid[y][x];
        if (!c) continue;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const px = offX + x * 2 + dx;
            const py = y * 2 + dy;
            const idx = (py * W + px) * 4;
            rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = c[3];
          }
        }
      }
    }
  };
  blit(f0, 0);
  blit(f1, 48);
  return encodePNG(W, H, rgba);
}

module.exports = {encodePNG,hex,shade};
if (require.main === module) {
const specsPath = process.argv[2];
if (!specsPath || !fs.existsSync(specsPath)) {
  console.error('Usage: node tools/gen_missing_battle_2f.js <specs.json>');
  process.exit(1);
}
const specs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
let count = 0;
for (const sp of specs) {
  const png = compileSheet(sp);
  const outPath = path.join('assets/battle', sp.id + '_2f.png');
  fs.writeFileSync(outPath, png);
  count++;
}
console.log('GEN_12_BATTLE_2F_DONE', count);
}
