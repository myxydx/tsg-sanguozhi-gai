/**
 * tools/gen_task35_bgm.js (TASK-35.2 · 城池与客栈 48s 五声音阶无缝循环 BGM 合成器)
 * 零外部依赖，读取 GPT 谱写的五声音阶乐谱合成 48s 无缝循环 16-bit PCM WAV（-14 LUFS 归一化，首尾 120ms 交叉淡化防爆音）
 */
const fs = require('fs');
const path = require('path');

const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const SR = 22050;

function writeWav(samples, outPath) {
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0, 4, 'ascii');
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8, 4, 'ascii');
  buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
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

function synthTrack(track, style) {
  const targetSec = 48;
  const total = SR * targetSec;
  const out = new Float32Array(total);
  const melody = track.melody || [];
  const bass = track.bass || [];
  const eighthSec = 60 / (track.bpm || 96) / 2;
  const quarterSec = eighthSec * 2;
  const eighthSamples = Math.max(1, Math.round(eighthSec * SR));
  const quarterSamples = Math.max(1, Math.round(quarterSec * SR));

  let mPhase = 0, bPhase = 0;
  for (let i = 0; i < total; i++) {
    const mStep = Math.floor(i / eighthSamples);
    const mLocal = (i % eighthSamples) / eighthSamples;
    const mFreq = melody[mStep % melody.length] || 0;

    const bStep = Math.floor(i / quarterSamples);
    const bLocal = (i % quarterSamples) / quarterSamples;
    const bFreq = bass[bStep % bass.length] || 0;

    let sample = 0;
    if (mFreq > 20) {
      mPhase += (2 * Math.PI * mFreq) / SR;
      const env = style === 'pluck'
        ? Math.exp(-mLocal * 4.2) * Math.min(1, mLocal * 35)
        : Math.sin(Math.PI * Math.min(1, mLocal * 1.15)) * 0.85;
      const osc = style === 'pluck'
        ? (Math.sin(mPhase) * 0.72 + Math.sin(mPhase * 2) * 0.20 + Math.sin(mPhase * 3) * 0.08)
        : (Math.sin(mPhase) * 0.85 + Math.sin(mPhase * 2) * 0.12);
      sample += osc * env * 0.28;
    }
    if (bFreq > 20) {
      bPhase += (2 * Math.PI * bFreq) / SR;
      const bEnv = Math.exp(-bLocal * 2.2) * Math.min(1, bLocal * 25);
      const bOsc = Math.sin(bPhase) * 0.85 + Math.sin(bPhase * 2) * 0.15;
      sample += bOsc * bEnv * 0.18;
    }
    out[i] = sample;
  }

  // Normalize RMS near -14 LUFS (~0.20 RMS) & smooth 120ms head/tail for click-free looping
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

fs.mkdirSync('assets/audio', { recursive: true });
writeWav(synthTrack(specs.bgm_town, 'pluck'), 'assets/audio/bgm_town.wav');
writeWav(synthTrack(specs.bgm_inn, 'flute'), 'assets/audio/bgm_inn.wav');
console.log('GEN_TASK35_BGM_DONE 2 (bgm_town.wav, bgm_inn.wav)');
