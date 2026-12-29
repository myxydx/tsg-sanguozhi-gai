/**
 * tools/gen_troops_6f.js
 * 零外部依赖 16-bit FC 杂兵/兵种 6 状态战斗动作帧编译器（288×48 RGBA PNG，统一面朝左）
 * 6 帧顺序：0=idle(待机) / 1=attack(挥击/突刺/放箭) / 2=hit(受击后退) / 3=cast(号令/施策) / 4=down(倒地) / 5=victory(胜利)
 * 完整支持：步卒(刀/枪/戟)、盾兵(shield)、弓弩手(bow)、骑兵(mounted) 4 大可复用兵种骨架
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

// 11 base/elite troop archetypes + 15 faction-specific troops = 26 reusable troop 6f sheets
const BASE_11_TROOPS = [
  { id: 'shanzei',         armorMain: '#6A533E', armorTrim: '#9C8258', headColor: '#564332', headType: 'turban',       mounted: false, shield: false, weapon: 'blade',   accentFX: '#C8A252' },
  { id: 'huangjin',        armorMain: '#786238', armorTrim: '#C9A449', headColor: '#C8A248', headType: 'turban',       mounted: false, shield: false, weapon: 'spear',   accentFX: '#D4B055' },
  { id: 'huangjin_archer', armorMain: '#6E5A35', armorTrim: '#C8A248', headColor: '#C8A248', headType: 'turban',       mounted: false, shield: false, weapon: 'bow',     accentFX: '#D4B055' },
  { id: 'guanbing',        armorMain: '#5C3A32', armorTrim: '#B89A58', headColor: '#4E4F54', headType: 'helmet',       mounted: false, shield: true,  weapon: 'spear',   accentFX: '#C8A252' },
  { id: 'xiliang',         armorMain: '#3D3232', armorTrim: '#9E4234', headColor: '#36363A', headType: 'plume_helmet', plumeColor: '#9E4234', mounted: true, horseColor: '#69462C', shield: false, weapon: 'spear', accentFX: '#B83B2A' },
  { id: 'enemy_general',   armorMain: '#474B56', armorTrim: '#C49F52', headColor: '#3D424D', headType: 'plume_helmet', plumeColor: '#A83A2C', capeColor: '#6E322B', mounted: false, shield: false, weapon: 'blade', accentFX: '#C8A252' },
  { id: 'enemy_boss',      armorMain: '#3A3842', armorTrim: '#CCA454', headColor: '#32303A', headType: 'plume_helmet', plumeColor: '#B83B2A', capeColor: '#7A2D26', mounted: true, horseColor: '#4A3324', shield: false, weapon: 'halberd', accentFX: '#B83B2A' },
  { id: 'jingbing',        armorMain: '#465F63', armorTrim: '#B29B6B', headColor: '#3E5357', headType: 'helmet',       mounted: false, shield: true,  weapon: 'spear',   accentFX: '#5A8F7B' },
  { id: 'shuijun',         armorMain: '#6E3C35', armorTrim: '#C2A05A', headColor: '#4A3835', headType: 'turban',       mounted: false, shield: false, weapon: 'blade',   accentFX: '#4A7C8C' },
  { id: 'hubao',           armorMain: '#2F3642', armorTrim: '#C6A45A', headColor: '#282E38', headType: 'plume_helmet', plumeColor: '#A83A2C', capeColor: '#3A4454', mounted: true, horseColor: '#3D2E25', shield: false, weapon: 'halberd', accentFX: '#C8A252' },
  { id: 'jinbing',         armorMain: '#4A4659', armorTrim: '#AEB6C2', headColor: '#3F3C4D', headType: 'helmet',       mounted: false, shield: true,  weapon: 'spear',   accentFX: '#8C84A8' },
];

// 6 states: 0=idle, 1=attack, 2=hit, 3=cast(rally/order), 4=down(defeated), 5=victory
function drawTroopFrame(spec, stateIdx) {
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
    // Down / Defeated pose (foot/ground anchor preserved at y=21..22)
    if (spec.mounted) {
      const horse = hex(spec.horseColor || '#6E4A2E');
      rect(11, 17, 9, 4, shade(horse, 0.75));
      rect(18, 16, 3, 3, shade(horse, 0.65));
    }
    if (cape) rect(12, 16, 6, 4, shade(cape, 0.8));
    rect(5, 17, 10, 4, armorDark);
    rect(6, 16, 8, 2, armor);
    rect(8, 17, 3, 2, trim);
    rect(4, 13, 5, 4, skin);
    set(5, 15, ink);
    rect(3, 11, 6, 2, head);
    rect(4, 21, 14, 1, ink);
  } else {
    const ox = stateIdx === 1 ? -2 : (stateIdx === 2 ? 2 : 0);
    const oy = (spec.mounted ? -2 : 0) + (stateIdx === 5 ? -1 : 0);

    // Mounted horse body (6 states: idle, gallop-lunge, rear-hit, steady-order, victory-prance)
    if (spec.mounted) {
      const horse = hex(spec.horseColor || '#6E4A2E');
      const horseDark = shade(horse, 0.72), horseHi = shade(horse, 1.15);
      const hy = stateIdx === 5 ? -1 : 0;
      rect(7 + ox, 14 + hy, 11, 5, horse);
      rect(8 + ox, 14 + hy, 9, 1, horseHi);
      rect(7 + ox, 18 + hy, 11, 1, horseDark);
      rect(4 + ox, 10 + hy, 4, 5, horse);
      rect(2 + ox, 11 + hy, 3, 3, horseHi);
      set(3 + ox, 12 + hy, ink);
      // Legs animation per state
      if (stateIdx === 1 || stateIdx === 5) {
        rect(5 + ox, 18, 2, 3, horseHi);
        rect(10 + ox, 19, 2, 3, horseDark);
        rect(16 + ox, 19, 2, 3, horse);
      } else if (stateIdx === 2) {
        rect(7 + ox, 19, 2, 3, horseDark);
        rect(11 + ox, 19, 2, 3, horseDark);
        rect(15 + ox, 19, 2, 3, horseDark);
      } else {
        rect(6 + ox, 19, 2, 3, horseDark);
        rect(10 + ox, 19, 2, 3, horseDark);
        rect(15 + ox, 19, 2, 3, horse);
      }
      rect(18 + ox, 14 + hy, 2, 3, horseDark);
    }

    // Cape
    if (cape) {
      rect(14 + ox, 10 + oy, 3, 8, cape);
      if (stateIdx === 1 || stateIdx === 5) rect(17 + ox, 9 + oy, 2, 7, shade(cape, 0.85));
    }

    // Infantry legs
    if (!spec.mounted) {
      rect(10 + ox, 18, 2, 4, armorDark);
      rect(13 + ox, 18, 2, 4, armorDark);
      rect(9 + ox, 21, 3, 1, ink);
      rect(13 + ox, 21, 3, 1, ink);
    }

    // Torso
    rect(9 + ox, 10 + oy, 6, 8, armor);
    rect(9 + ox, 10 + oy, 2, 7, armorHi);
    rect(13 + ox, 11 + oy, 2, 7, armorDark);
    rect(9 + ox, 14 + oy, 6, 1, trim);
    rect(11 + ox, 11 + oy, 2, 3, trim);

    // Head
    rect(9 + ox, 5 + oy, 6, 5, skin);
    rect(13 + ox, 6 + oy, 2, 4, skinDark);
    set(10 + ox, 7 + oy, ink);
    set(12 + ox, 7 + oy, ink);

    // Headgear
    if (spec.headType === 'turban') {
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
      const shx = stateIdx === 2 ? 12 + ox : 13 + ox;
      rect(shx, 12 + oy, 3, 5, wood);
      rect(shx + 1, 13 + oy, 1, 3, trim);
    }

    // Weapon / State FX
    const w = spec.weapon || 'blade';
    if (stateIdx === 3) {
      // Cast / Rally war-cry: raised banner/signal glint
      rect(5 + ox, 6 + oy, 3, 6, wood);
      rect(2 + ox, 5 + oy, 4, 4, fx);
      set(3 + ox, 6 + oy, steelHi);
      set(7 + ox, 4 + oy, trim);
    } else if (stateIdx === 5) {
      // Victory: weapon thrust upward
      if (w === 'bow') {
        rect(5 + ox, 3 + oy, 1, 8, wood);
        set(6 + ox, 2 + oy, wood); set(6 + ox, 11 + oy, wood);
        set(4 + ox, 4 + oy, fx);
      } else {
        rect(6 + ox, 2 + oy, 2, 10, steel);
        rect(5 + ox, 1 + oy, 4, 2, trim);
        set(4 + ox, 3 + oy, fx); set(17 + ox, 4 + oy, fx);
      }
    } else if (stateIdx === 2) {
      // Hit recoil + vermilion impact spark
      rect(6 + ox, 10 + oy, 2, 6, steel);
      set(4, 8 + oy, hex('#B83B2A'));
      set(5, 11 + oy, steelHi);
      set(3, 13 + oy, hex('#B83B2A'));
    } else if (stateIdx === 1) {
      // Attack
      if (w === 'spear' || w === 'halberd') {
        rect(1 + ox, 12 + oy, 10, 1, wood);
        rect(0, 11 + oy, 3, 3, steel);
        set(0, 12 + oy, steelHi);
        if (w === 'halberd') rect(2 + ox, 9 + oy, 2, 3, trim);
      } else if (w === 'bow') {
        rect(5 + ox, 8 + oy, 1, 7, wood);
        set(6 + ox, 7 + oy, wood); set(6 + ox, 15 + oy, wood);
        rect(1, 11 + oy, 6, 1, steelHi); set(0, 11 + oy, trim);
      } else {
        rect(2 + ox, 11 + oy, 6, 2, steel);
        rect(1 + ox, 11 + oy, 2, 1, steelHi);
        rect(8 + ox, 11 + oy, 1, 2, trim);
        set(1, 9 + oy, steelHi);
      }
    } else {
      // Idle
      if (w === 'spear' || w === 'halberd') {
        rect(6 + ox, 6 + oy, 1, 12, wood);
        rect(5 + ox, 3 + oy, 3, 3, steel);
        set(6 + ox, 3 + oy, steelHi);
        if (w === 'halberd') rect(4 + ox, 5 + oy, 2, 2, trim);
      } else if (w === 'bow') {
        rect(6 + ox, 8 + oy, 1, 7, wood);
        set(7 + ox, 7 + oy, wood); set(7 + ox, 15 + oy, wood);
        rect(5 + ox, 11 + oy, 3, 1, steel);
      } else {
        rect(6 + ox, 7 + oy, 2, 6, steel);
        set(6 + ox, 7 + oy, steelHi);
        rect(6 + ox, 13 + oy, 2, 1, trim);
      }
    }
  }

  // Auto 1px dark-ink outline
  const out = grid.map(r => r.slice());
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    if (grid[y][x]) continue;
    if ((y > 0 && grid[y - 1][x]) || (y < G - 1 && grid[y + 1][x]) || (x > 0 && grid[y][x - 1]) || (x < G - 1 && grid[y][x + 1])) {
      out[y][x] = ink;
    }
  }
  return out;
}

function compile6f(spec) {
  const W = 288, H = 48;
  const rgba = Buffer.alloc(W * H * 4);
  for (let s = 0; s < 6; s++) {
    const grid = drawTroopFrame(spec, s);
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

const extra15Path = process.argv[2];
const extra15 = extra15Path && fs.existsSync(extra15Path) ? JSON.parse(fs.readFileSync(extra15Path, 'utf8')) : [];
const allSpecs = BASE_11_TROOPS.concat(extra15);
fs.mkdirSync('assets/battle', { recursive: true });
for (const sp of allSpecs) {
  fs.writeFileSync(path.join('assets/battle', sp.id + '_6f.png'), compile6f(sp));
}
console.log('GEN_TROOPS_6F_DONE', allSpecs.length, allSpecs.map(x => x.id).join(','));
