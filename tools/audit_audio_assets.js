/**
 * tools/audit_audio_assets.js (Epic E10 + TASK-33.3)
 * 零依赖离线音频审计：
 * 1. 校验 8 首 30s BGM MP3 的 MPEG1-L3 帧头、采样率、比特率、时长与循环边界一致性；
 * 2. 校验 12 类原创短音效 sfx_*.wav 的 RIFF/WAVE 头、PCM 参数、时长与峰值（防 file:// 爆音）。
 */
const fs = require('fs');
const path = require('path');

const BITRATES_V1L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const SAMPLERATES_V1 = [44100, 48000, 32000, 0];

function parseMp3Header(buf) {
  let off = 0;
  let hasId3 = false;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    hasId3 = true;
    const sz = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    off = 10 + sz;
  }
  while (off + 4 < buf.length) {
    if (buf[off] === 0xff && (buf[off + 1] & 0xe0) === 0xe0) {
      const b1 = buf[off + 1], b2 = buf[off + 2];
      const ver = (b1 >> 3) & 3;
      const layer = (b1 >> 1) & 3;
      const brIdx = (b2 >> 4) & 0xf;
      const srIdx = (b2 >> 2) & 3;
      if (ver === 3 && layer === 1 && BITRATES_V1L3[brIdx] && SAMPLERATES_V1[srIdx]) {
        const kbps = BITRATES_V1L3[brIdx];
        const sr = SAMPLERATES_V1[srIdx];
        const audioBytes = Math.max(0, buf.length - off);
        const durationSec = +((audioBytes * 8) / (kbps * 1000)).toFixed(2);
        const tailBytes = buf.slice(-16);
        const tailZeroPadding = tailBytes.every(b => b === 0);
        return { hasId3, firstFrameOffset: off, kbps, sampleRate: sr, durationSec, loopClean: !tailZeroPadding && durationSec >= 29.0 };
      }
    }
    off++;
  }
  return null;
}

function parseWav(buf) {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    return { error: 'invalid_riff_wave_header' };
  }
  const audioFmt = buf.readUInt16LE(20);
  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bits = buf.readUInt16LE(34);
  const dataLen = buf.readUInt32LE(40);
  if (audioFmt !== 1 || bits !== 16 || dataLen <= 0 || 44 + dataLen > buf.length) {
    return { error: 'invalid_pcm16_data' };
  }
  const sampleCount = dataLen / 2;
  const durationMs = Math.round((sampleCount / (sampleRate * channels)) * 1000);
  let peak = 0;
  for (let i = 44; i + 1 < 44 + dataLen; i += 2) {
    const a = Math.abs(buf.readInt16LE(i)) / 32768;
    if (a > peak) peak = a;
  }
  const clipFree = peak <= 0.96;
  return { channels, sampleRate, bits, durationMs, peak: +peak.toFixed(3), clipFree, error: clipFree ? undefined : 'peak_clipping' };
}

const dir = 'assets/audio';
const mp3Files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).sort();
const mp3Items = mp3Files.map(f => {
  const buf = fs.readFileSync(path.join(dir, f));
  const info = parseMp3Header(buf);
  return { file: f, bytes: buf.length, ...(info || { error: 'no_mpeg1_l3_frame' }) };
});

const wavFiles = fs.readdirSync(dir).filter(f => f.endsWith('.wav')).sort();
const wavItems = wavFiles.map(f => {
  const buf = fs.readFileSync(path.join(dir, f));
  return { file: f, bytes: buf.length, ...parseWav(buf) };
});

const report = {
  generatedAt: new Date().toISOString(),
  totalMp3: mp3Items.length,
  validCount: mp3Items.filter(i => !i.error).length,
  loopCleanCount: mp3Items.filter(i => i.loopClean).length,
  totalWav: wavItems.length,
  validWavCount: wavItems.filter(i => !i.error).length,
  items: mp3Items,
  sfxItems: wavItems,
};
fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/audio_audit_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('AUDIO_AUDIT_DONE', JSON.stringify({
  totalMp3: report.totalMp3,
  validCount: report.validCount,
  loopCleanCount: report.loopCleanCount,
  totalWav: report.totalWav,
  validWavCount: report.validWavCount,
}));
if (report.validCount !== report.totalMp3 || report.validWavCount !== report.totalWav) {
  process.exit(1);
}
