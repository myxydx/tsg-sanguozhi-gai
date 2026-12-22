'use strict';

/**
 * 零依赖核心 6 将 2 帧透明 PNG 战斗精灵表导出脚本（96×48 RGBA）
 * 左半 (0..47, 0..47)：idle 帧 (BESPOKE_BATTLE[id][0], 24×24 × 2)
 * 右半 (48..95, 0..47)：attack 帧 (BESPOKE_BATTLE[id][2], 24×24 × 2)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'battle');
const CORE_IDS = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'caocao', 'zhugeliang'];
const SCALE = 2;
const FRAME_SIZE = 24;
const VALID_KEYS = new Set(['.', 'k', 'c', 'C', 'd', 'a', 'f', 'F', 's', 'S', 'w', 'W', 'e', 'b', 'B', 'r']);

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodeRGBAtoPNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (stride + 1);
    raw[rowOff] = 0; // filter type None
    rgba.copy(raw, rowOff + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression deflate
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace none

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hexToRgba(hex) {
  const m = String(hex || '').match(/^#([0-9a-fA-F]{6})$/);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  return [
    parseInt(m[1].slice(0, 2), 16),
    parseInt(m[1].slice(2, 4), 16),
    parseInt(m[1].slice(4, 6), 16),
    255,
  ];
}

function loadSprites() {
  const spritesCode = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'sprites.js'), 'utf8');
  const sandbox = { window: null, TSG: {}, console };
  sandbox.window = sandbox;
  // Expose BESPOKE_PALETTES cleanly for exact color parity without altering runtime global API
  const instrumented = spritesCode.replace(
    'BESPOKE_BATTLE: BESPOKE_BATTLE,',
    'BESPOKE_BATTLE: BESPOKE_BATTLE, _BESPOKE_PALETTES: BESPOKE_PALETTES,'
  );
  vm.runInNewContext(instrumented, sandbox, { filename: 'src/engine/sprites.js' });
  return sandbox.TSG.Sprites;
}

function validateMatrix(id, frameIdx, rows) {
  if (!Array.isArray(rows) || rows.length !== FRAME_SIZE) {
    throw new Error(`${id} frame ${frameIdx} expected ${FRAME_SIZE} rows, got ${rows && rows.length}`);
  }
  for (let y = 0; y < FRAME_SIZE; y++) {
    const r = rows[y];
    if (typeof r !== 'string' || r.length !== FRAME_SIZE) {
      throw new Error(`${id} frame ${frameIdx} row ${y} expected length ${FRAME_SIZE}, got ${r && r.length} ("${r}")`);
    }
    for (let x = 0; x < FRAME_SIZE; x++) {
      if (!VALID_KEYS.has(r[x])) {
        throw new Error(`${id} frame ${frameIdx} row ${y} col ${x} invalid key "${r[x]}"`);
      }
    }
  }
}

function drawFrame(rgba, sheetW, rows, palRgba, offsetX) {
  let opaqueCount = 0;
  for (let y = 0; y < FRAME_SIZE; y++) {
    const r = rows[y];
    for (let x = 0; x < FRAME_SIZE; x++) {
      const ch = r[x];
      if (ch === '.') continue;
      const col = palRgba[ch];
      if (!col) throw new Error(`Missing palette entry for "${ch}"`);
      for (let sy = 0; sy < SCALE; sy++) {
        for (let sx = 0; sx < SCALE; sx++) {
          const px = offsetX + x * SCALE + sx;
          const py = y * SCALE + sy;
          const idx = (py * sheetW + px) * 4;
          rgba[idx] = col[0];
          rgba[idx + 1] = col[1];
          rgba[idx + 2] = col[2];
          rgba[idx + 3] = col[3];
          opaqueCount++;
        }
      }
    }
  }
  return opaqueCount;
}

function main() {
  const sprites = loadSprites();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const sheetW = FRAME_SIZE * SCALE * 2; // 96
  const sheetH = FRAME_SIZE * SCALE;     // 48
  const results = [];

  for (const id of CORE_IDS) {
    const bespoke = sprites.BESPOKE_BATTLE[id];
    const pal = sprites._BESPOKE_PALETTES[id];
    if (!bespoke || !pal) {
      throw new Error(`Missing BESPOKE_BATTLE or BESPOKE_PALETTES entry for ${id}`);
    }
    for (const fIdx of [0, 1, 2]) {
      validateMatrix(id, fIdx, bespoke[fIdx]);
    }
    const palFull = Object.assign({ k: '#10121c' }, pal);
    const palRgba = {};
    for (const [k, v] of Object.entries(palFull)) {
      palRgba[k] = hexToRgba(v);
    }

    const rgba = Buffer.alloc(sheetW * sheetH * 4, 0);
    const idleOpaque = drawFrame(rgba, sheetW, bespoke[0], palRgba, 0);
    const atkOpaque = drawFrame(rgba, sheetW, bespoke[2], palRgba, FRAME_SIZE * SCALE);
    if (idleOpaque <= 0 || atkOpaque <= 0) {
      throw new Error(`${id} generated empty frame: idle=${idleOpaque}, attack=${atkOpaque}`);
    }

    const pngBuf = encodeRGBAtoPNG(sheetW, sheetH, rgba);
    const outPath = path.join(OUT_DIR, `${id}_2f.png`);
    fs.writeFileSync(outPath, pngBuf);
    results.push({ id, file: `assets/battle/${id}_2f.png`, bytes: pngBuf.length, width: sheetW, height: sheetH, idleOpaque, atkOpaque });
  }

  console.log(JSON.stringify({ ok: true, count: results.length, sheets: results }, null, 2));
}

main();
