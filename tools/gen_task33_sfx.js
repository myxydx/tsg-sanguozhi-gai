/**
 * tools/gen_task33_sfx.js (TASK-33.3 · 12 类原创复古短音效 WAV 合成器)
 * 零外部依赖，读取 GPT 音效规格表合成 16-bit PCM 22050Hz 单声道 WAV 落盘至 assets/audio/sfx_*.wav
 */
const fs = require('fs');
const path = require('path');

const specsPath = process.argv[2];
if (!specsPath || !fs.existsSync(specsPath)) {
  console.error('Usage: node tools/gen_task33_sfx.js <specs.json>');
  process.exit(1);
}
const specs = JSON.parse(fs.readFileSync(specsPath, 'utf8'));
const SAMPLE_RATE = 22050;

function writeWav(samples, outPath) {
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0, 4, 'ascii');
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8, 4, 'ascii');
  buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 4, 'ascii');
  buf.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-0.92, Math.min(0.92, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(outPath, buf);
}

// Deterministic PRNG for noise wave
let seed = 20261229;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

function synthSfx(sp) {
  const durMs = Math.max(50, Math.min(600, sp.durationMs || 140));
  const total = Math.floor((SAMPLE_RATE * durMs) / 1000);
  const atk = Math.max(1, Math.floor((SAMPLE_RATE * (sp.attackMs || 8)) / 1000));
  const rel = Math.max(1, Math.floor((SAMPLE_RATE * (sp.releaseMs || 40)) / 1000));
  const gain = Math.max(0.15, Math.min(0.55, sp.gain || 0.38));
  const out = new Float32Array(total);
  const notes = Array.isArray(sp.notes) && sp.notes.length > 0 ? sp.notes : null;
  let phase = 0;
  for (let i = 0; i < total; i++) {
    const t = i / total;
    let freq = (sp.freqStart || 440) + ((sp.freqEnd || sp.freqStart || 440) - (sp.freqStart || 440)) * t;
    if (notes) {
      const nIdx = Math.min(notes.length - 1, Math.floor(t * notes.length));
      freq = notes[nIdx];
    }
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const p = (phase / (2 * Math.PI)) % 1;
    let val = 0;
    if (sp.wave === 'square') val = p < 0.5 ? 1 : -1;
    else if (sp.wave === 'triangle') val = 4 * Math.abs(p - 0.5) - 1;
    else if (sp.wave === 'saw') val = 2 * p - 1;
    else if (sp.wave === 'noise') val = rand();
    else {
      // mix: square + noise burst
      const sq = p < 0.5 ? 1 : -1;
      val = sq * 0.65 + rand() * 0.35 * (1 - t);
    }
    let env = 1;
    if (i < atk) env = i / atk;
    else if (i > total - rel) env = Math.max(0, (total - i) / rel);
    out[i] = val * env * gain;
  }
  return out;
}

const outDir = path.resolve(process.cwd(), 'assets/audio');
fs.mkdirSync(outDir, { recursive: true });
let count = 0;
for (const sp of specs) {
  const samples = synthSfx(sp);
  writeWav(samples, path.join(outDir, sp.id + '.wav'));
  count++;
}
console.log('GEN_TASK33_SFX_DONE', count);
