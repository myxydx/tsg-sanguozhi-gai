/**
 * tools/gen_hd_generic_models.js
 * 零外部依赖原生 48×48 高精像素武将模型编译器（96×48 双帧 RGBA PNG，统一面朝左，1px 墨线外描边）
 * 1. 高精重绘张宝（地公将军）、张梁（人公将军），彻底消除与张角同台时的粗糙方块反差；
 * 2. 生成 8 套可复用高精通用武将模型（按阵营×文武/兵种适配全库众多武将）。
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

// Native 48x48 high-detail pixel sprite renderer (facing LEFT, crown y~6, foot y=45)
function drawHDFrame(spec, isAttack) {
  const W = 48, H = 48;
  const grid = Array.from({ length: H }, () => new Array(W).fill(null));
  const set = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 1 && ix < W - 1 && iy >= 1 && iy < H - 1 && c) grid[iy][ix] = c;
  };
  const rect = (x, y, w, h, c) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c); };
  const line = (x0, y0, x1, y1, c, thick = 1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / steps);
      const py = Math.round(y0 + (y1 - y0) * i / steps);
      for (let ty = 0; ty < thick; ty++) for (let tx = 0; tx < thick; tx++) set(px + tx, py + ty, c);
    }
  };

  const ink = hex('#151210');
  const skin = hex(spec.skin || '#E2BA92');
  const skinHi = shade(skin, 1.12), skinDark = shade(skin, 0.78);
  const armor = hex(spec.armorMain);
  const armorHi = shade(armor, 1.24), armorDark = shade(armor, 0.68), armorMid = shade(armor, 0.88);
  const trim = hex(spec.armorTrim || '#C8A252'), trimHi = shade(trim, 1.22), trimDark = shade(trim, 0.72);
  const robe = hex(spec.robeColor || spec.armorMain), robeDark = shade(robe, 0.72);
  const head = hex(spec.headColor || spec.armorMain), headHi = shade(head, 1.22), headDark = shade(head, 0.72);
  const plume = spec.plumeColor ? hex(spec.plumeColor) : null;
  const cape = spec.capeColor ? hex(spec.capeColor) : null;
  const beard = hex(spec.beardColor || '#26211D');
  const steel = hex('#BAC3CC'), steelHi = hex('#EEF2F5'), steelDark = hex('#6F7882');
  const wood = hex('#724C2B'), woodDark = shade(wood, 0.72);

  const ox = isAttack ? -4 : 0;
  const oy = spec.mounted ? -4 : 0;

  // 1. Mounted horse (native 48x48 detail: sculpted head, mane, saddle, hooves at y=45)
  if (spec.mounted) {
    const hMain = hex(spec.horseColor || '#6B462B');
    const hHi = shade(hMain, 1.2), hDark = shade(hMain, 0.68);
    // Tail
    line(36 + ox, 29, 41 + ox, 34, hDark, 2);
    line(37 + ox, 30, 42 + ox, 36, ink, 1);
    // Back legs
    rect(30 + ox, 36, 4, 9, hDark); rect(30 + ox, 44, 4, 2, ink);
    rect(25 + ox, 37, 3, 8, hMain); rect(25 + ox, 44, 3, 2, ink);
    // Front legs (lunge on attack)
    if (isAttack) {
      line(14 + ox, 35, 9 + ox, 43, hHi, 3); rect(8 + ox, 43, 4, 2, ink);
      rect(18 + ox, 37, 3, 8, hDark); rect(18 + ox, 44, 3, 2, ink);
    } else {
      rect(14 + ox, 36, 3, 9, hMain); rect(13 + ox, 44, 4, 2, ink);
      rect(19 + ox, 37, 3, 8, hDark); rect(18 + ox, 44, 4, 2, ink);
    }
    // Horse torso + barding cloth
    rect(14 + ox, 27, 22, 10, hMain);
    rect(16 + ox, 27, 18, 2, hHi);
    rect(14 + ox, 35, 22, 2, hDark);
    rect(19 + ox, 28, 12, 7, armorDark); // saddle cloth
    rect(20 + ox, 33, 10, 2, trim);
    // Horse neck & sculpted head facing left
    rect(10 + ox, 20, 7, 11, hMain);
    rect(11 + ox, 20, 2, 9, hHi);
    rect(15 + ox, 20, 2, 8, hDark); // mane
    rect(6 + ox, 21, 6, 6, hHi);
    rect(5 + ox, 24, 3, 3, hMain); // muzzle
    set(8 + ox, 23, ink); // eye
    rect(9 + ox, 19, 2, 2, hDark); // ear
    line(6 + ox, 25, 16 + ox, 24, trim, 1); // bridle
  }

  // 2. Flowing Cape (behind character on the right)
  if (cape) {
    const capeDark = shade(cape, 0.72), capeHi = shade(cape, 1.15);
    const cSpread = isAttack ? 5 : 2;
    for (let y = 0; y < 18; y++) {
      const w = 4 + Math.floor(y * 0.35) + (isAttack ? 2 : 0);
      const sx = 28 + ox + Math.floor(y * (cSpread / 18));
      rect(sx, 20 + oy + y, w, 1, y % 4 === 0 ? capeHi : (y > 13 ? capeDark : cape));
    }
  }

  // 3. Infantry legs & armored boots (foot strictly anchored at y=45)
  if (!spec.mounted) {
    const lShift = isAttack ? -2 : 0;
    const rShift = isAttack ? 2 : 0;
    // Lower skirt / tassets
    rect(18 + ox, 33, 12, 4, robe);
    rect(18 + ox, 36, 12, 1, trim);
    rect(23 + ox, 33, 2, 4, trimDark);
    // Left & right legs
    rect(18 + ox + lShift, 37, 4, 7, armorDark);
    rect(19 + ox + lShift, 37, 2, 6, armorMid);
    rect(25 + ox + rShift, 37, 4, 7, armorDark);
    // Boots
    rect(16 + ox + lShift, 43, 6, 3, ink);
    rect(17 + ox + lShift, 43, 4, 1, trimDark);
    rect(24 + ox + rShift, 43, 6, 3, ink);
    rect(25 + ox + rShift, 43, 4, 1, trimDark);
  }

  // 4. Torso, Layered Scale Armor & Shoulder Pauldrons
  rect(18 + ox, 20 + oy, 12, 14, armor);
  rect(18 + ox, 20 + oy, 4, 13, armorHi);
  rect(26 + ox, 21 + oy, 4, 12, armorDark);
  // Scale pattern rows
  for (let sy = 23; sy <= 31; sy += 3) {
    for (let sx = 19; sx <= 27; sx += 3) set(sx + ox, sy + oy, armorDark);
  }
  // Chest mirror / collar & waist belt
  rect(21 + ox, 21 + oy, 5, 4, trim);
  rect(22 + ox, 22 + oy, 3, 2, trimHi);
  rect(18 + ox, 29 + oy, 12, 2, trimDark);
  rect(22 + ox, 29 + oy, 3, 2, trimHi); // belt buckle
  // Sculpted shoulder pauldrons
  rect(15 + ox, 19 + oy, 5, 5, armorHi);
  rect(15 + ox, 23 + oy, 5, 1, trim);
  rect(27 + ox, 19 + oy, 5, 5, armorDark);
  rect(27 + ox, 23 + oy, 5, 1, trimDark);

  // 5. Head, Facial Features & Beard (facing LEFT)
  rect(18 + ox, 11 + oy, 11, 9, skin);
  rect(18 + ox, 12 + oy, 3, 7, skinHi);
  rect(26 + ox, 12 + oy, 3, 8, skinDark);
  // Eyes & eyebrows
  rect(19 + ox, 14 + oy, 2, 1, beard); // left brow
  rect(23 + ox, 14 + oy, 2, 1, beard); // right brow
  set(20 + ox, 15 + oy, ink);
  set(23 + ox, 15 + oy, ink);
  // Beard styles
  if (spec.beard === 'long') {
    rect(18 + ox, 18 + oy, 7, 5, beard);
    rect(19 + ox, 23 + oy, 5, 3, beard);
  } else if (spec.beard === 'full') {
    rect(18 + ox, 17 + oy, 9, 4, beard);
    rect(20 + ox, 21 + oy, 5, 2, beard);
  } else if (spec.beard === 'goatee') {
    rect(19 + ox, 18 + oy, 4, 3, beard);
  }

  // 6. Headgear (Daoist crown, scholar cap, war helmet with plume, yellow turban)
  if (spec.headType === 'daoist_crown') {
    rect(17 + ox, 8 + oy, 13, 4, head);
    rect(20 + ox, 5 + oy, 7, 4, headHi);
    rect(17 + ox, 11 + oy, 13, 1, trimHi); // gold band
    rect(22 + ox, 6 + oy, 3, 2, trimHi); // crown jewel
    // Flowing cloth ribbons behind head
    line(29 + ox, 10 + oy, 34 + ox, 16 + oy, headDark, 2);
  } else if (spec.headType === 'scholar_hat') {
    rect(18 + ox, 6 + oy, 11, 5, head);
    rect(19 + ox, 6 + oy, 9, 2, headHi);
    rect(16 + ox, 10 + oy, 15, 2, trim);
    line(29 + ox, 11 + oy, 33 + ox, 15 + oy, headDark, 1);
  } else if (spec.headType === 'turban') {
    rect(16 + ox, 8 + oy, 14, 4, head);
    rect(18 + ox, 7 + oy, 10, 2, headHi);
    rect(16 + ox, 11 + oy, 14, 1, trim);
    line(29 + ox, 10 + oy, 34 + ox, 15 + oy, headDark, 2);
  } else {
    // Detailed Han war helmet
    rect(17 + ox, 7 + oy, 13, 5, head);
    rect(19 + ox, 6 + oy, 9, 2, headHi);
    rect(16 + ox, 11 + oy, 15, 1, trimHi);
    rect(27 + ox, 11 + oy, 4, 5, headDark); // neck guard
    if (plume) {
      rect(22 + ox, 4 + oy, 4, 3, trim);
      line(25 + ox, 4 + oy, 33 + ox, 8 + oy, plume, 2);
      line(26 + ox, 5 + oy, 35 + ox, 11 + oy, shade(plume, 0.8), 2);
    }
  }

  // 7. Weapon (native 48x48 high detail)
  const w = spec.weapon || 'blade';
  if (w === 'daoist_staff') {
    // Zhang Bao: Daoist sword + talisman banner
    if (isAttack) {
      rect(4 + ox, 22 + oy, 13, 2, steelHi);
      rect(4 + ox, 24 + oy, 13, 1, steel);
      rect(16 + ox, 21 + oy, 2, 5, trimHi);
      // Floating talisman glow
      rect(3, 15 + oy, 5, 6, hex('#E8C55A'));
      rect(4, 16 + oy, 3, 4, hex('#B83B2A'));
    } else {
      rect(12 + ox, 12 + oy, 2, 16, steel);
      rect(12 + ox, 12 + oy, 1, 14, steelHi);
      rect(10 + ox, 27 + oy, 6, 2, trimHi);
      rect(12 + ox, 29 + oy, 2, 4, wood);
      // Yellow banner pennant on back
      rect(31 + ox, 8 + oy, 2, 26, wood);
      rect(33 + ox, 9 + oy, 7, 10, hex('#D9B24C'));
      rect(35 + ox, 11 + oy, 3, 6, hex('#9E3628'));
    }
  } else if (w === 'fan') {
    if (isAttack) {
      rect(7 + ox, 20 + oy, 9, 8, steelHi);
      rect(6 + ox, 21 + oy, 3, 6, trimHi);
      line(15 + ox, 27 + oy, 19 + ox, 25 + oy, wood, 2);
    } else {
      rect(12 + ox, 21 + oy, 7, 7, steelHi);
      rect(13 + ox, 22 + oy, 5, 4, hex('#E6DEC8'));
      rect(17 + ox, 27 + oy, 2, 3, wood);
    }
  } else if (w === 'bow') {
    if (isAttack) {
      line(11 + ox, 15 + oy, 9 + ox, 23 + oy, wood, 2);
      line(9 + ox, 23 + oy, 11 + ox, 31 + oy, wood, 2);
      line(12 + ox, 16 + oy, 12 + ox, 30 + oy, steel, 1);
      rect(2, 23 + oy, 14, 1, steelHi);
      rect(1, 22 + oy, 3, 3, trimHi);
    } else {
      line(13 + ox, 16 + oy, 11 + ox, 24 + oy, wood, 2);
      line(11 + ox, 24 + oy, 13 + ox, 32 + oy, wood, 2);
      line(14 + ox, 17 + oy, 14 + ox, 31 + oy, steel, 1);
      rect(10 + ox, 24 + oy, 6, 1, steelHi);
    }
  } else if (w === 'spear' || w === 'halberd') {
    if (isAttack) {
      rect(5 + ox, 24 + oy, 22, 2, wood);
      rect(2 + ox, 22 + oy, 6, 5, steel);
      rect(1 + ox, 23 + oy, 4, 2, steelHi);
      rect(7 + ox, 22 + oy, 2, 5, hex('#B83B2A')); // red tassel
      if (w === 'halberd') rect(5 + ox, 18 + oy, 3, 6, steelHi);
    } else {
      rect(13 + ox, 10 + oy, 2, 28, wood);
      rect(12 + ox, 4 + oy, 4, 7, steel);
      rect(13 + ox, 4 + oy, 2, 5, steelHi);
      rect(11 + ox, 10 + oy, 6, 2, hex('#B83B2A'));
      if (w === 'halberd') rect(9 + ox, 6 + oy, 4, 5, steelHi);
    }
  } else {
    // Broadsword / Guandao-style war blade
    if (isAttack) {
      rect(3 + ox, 22 + oy, 14, 3, steel);
      rect(2 + ox, 22 + oy, 13, 1, steelHi);
      rect(16 + ox, 21 + oy, 2, 5, trimHi);
      rect(18 + ox, 23 + oy, 3, 2, wood);
      // Slash arc glint
      line(2, 16 + oy, 5, 29 + oy, steelHi, 1);
    } else {
      rect(11 + ox, 12 + oy, 4, 15, steel);
      rect(11 + ox, 12 + oy, 2, 14, steelHi);
      rect(10 + ox, 26 + oy, 6, 2, trimHi);
      rect(12 + ox, 28 + oy, 2, 5, wood);
    }
  }

  // Auto crisp 1px dark ink outline
  const out = grid.map(r => r.slice());
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (grid[y][x]) continue;
      if (grid[y - 1][x] || grid[y + 1][x] || grid[y][x - 1] || grid[y][x + 1]) {
        out[y][x] = ink;
      }
    }
  }
  return out;
}

function compile2f(spec) {
  const W = 96, H = 48;
  const rgba = Buffer.alloc(W * H * 4);
  const f0 = drawHDFrame(spec, false);
  const f1 = drawHDFrame(spec, true);
  const blit = (grid, offX) => {
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const c = grid[y][x]; if (!c) continue;
      const idx = (y * W + (offX + x)) * 4;
      rgba[idx] = c[0]; rgba[idx + 1] = c[1]; rgba[idx + 2] = c[2]; rgba[idx + 3] = c[3];
    }
  };
  blit(f0, 0); blit(f1, 48);
  return encodePNG(W, H, rgba);
}

const MODELS = [
  // 高精重绘张宝（地公将军）& 张梁（人公将军）
  { id: 'zhangbao',  armorMain: '#5C6E4A', armorTrim: '#D4AF52', robeColor: '#4A593B', headColor: '#D4B04A', headType: 'daoist_crown', capeColor: '#8A6F32', beard: 'goatee', weapon: 'daoist_staff', mounted: false },
  { id: 'zhangliang',armorMain: '#7E5E36', armorTrim: '#D4AF52', robeColor: '#614828', headColor: '#D4B04A', headType: 'turban',       capeColor: '#6E4B24', beard: 'full',   weapon: 'blade',        mounted: false },
  // 8 套高精通用武将模型（按阵营×文武/兵种适配全库众多武将）
  { id: 'model_yellow_priest',   armorMain: '#705D34', armorTrim: '#D6B456', robeColor: '#584826', headColor: '#D4B04A', headType: 'daoist_crown', capeColor: '#7C622C', beard: 'goatee', weapon: 'daoist_staff', mounted: false },
  { id: 'model_shu_general',     armorMain: '#38684D', armorTrim: '#C8A252', robeColor: '#2B503B', headColor: '#5C646B', headType: 'helmet',       plumeColor: '#B83B2A', capeColor: '#2F5942', beard: 'full', weapon: 'blade', mounted: false },
  { id: 'model_wei_general',     armorMain: '#37465E', armorTrim: '#B8BFC8', robeColor: '#283447', headColor: '#414B59', headType: 'helmet',       plumeColor: '#8C3A32', capeColor: '#2B3648', beard: 'full', weapon: 'halberd', mounted: false },
  { id: 'model_wu_general',      armorMain: '#783630', armorTrim: '#CFA656', robeColor: '#5A2622', headColor: '#524442', headType: 'helmet',       plumeColor: '#D4A84E', capeColor: '#6B2E28', beard: 'goatee', weapon: 'blade', mounted: false },
  { id: 'model_cavalry_general', armorMain: '#4D3D38', armorTrim: '#C8A252', robeColor: '#3A2E2A', headColor: '#474A52', headType: 'helmet',       plumeColor: '#B83B2A', capeColor: '#7A3028', beard: 'full', weapon: 'spear', mounted: true, horseColor: '#6E462A' },
  { id: 'model_strategist',      armorMain: '#4B5763', armorTrim: '#C8A252', robeColor: '#3B454F', headColor: '#2E343B', headType: 'scholar_hat',  capeColor: '#333C45', beard: 'long',   weapon: 'fan', mounted: false },
  { id: 'model_archer_general',  armorMain: '#4B5E4A', armorTrim: '#C49F52', robeColor: '#3B4A3A', headColor: '#4C524A', headType: 'helmet',       plumeColor: '#B83B2A', capeColor: '#404F3E', beard: 'goatee', weapon: 'bow', mounted: false },
  { id: 'model_jin_general',     armorMain: '#4B4460', armorTrim: '#C0C6D0', robeColor: '#383249', headColor: '#444054', headType: 'helmet',       plumeColor: '#9C8CC0', capeColor: '#3D3650', beard: 'goatee', weapon: 'blade', mounted: false },
];

fs.mkdirSync('assets/battle', { recursive: true });
for (const m of MODELS) {
  fs.writeFileSync(path.join('assets/battle', m.id + '_2f.png'), compile2f(m));
}
console.log('GEN_HD_GENERIC_MODELS_DONE', MODELS.length, MODELS.map(x => x.id).join(','));
