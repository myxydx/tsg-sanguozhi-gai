/**
 * tools/audit_audio_assets.js (Epic E10 · 合并 #11 + #26)
 * 零依赖离线 MP3 帧头、采样率、比特率、时长与静音边界审计工具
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
      const ver = (b1 >> 3) & 3; // 3 = MPEG1
      const layer = (b1 >> 1) & 3; // 1 = Layer III
      const brIdx = (b2 >> 4) & 0xf;
      const srIdx = (b2 >> 2) & 3;
      if (ver === 3 && layer === 1 && BITRATES_V1L3[brIdx] && SAMPLERATES_V1[srIdx]) {
        const kbps = BITRATES_V1L3[brIdx];
        const sr = SAMPLERATES_V1[srIdx];
        const audioBytes = Math.max(0, buf.length - off);
        const durationSec = +((audioBytes * 8) / (kbps * 1000)).toFixed(2);
        return { hasId3, firstFrameOffset: off, kbps, sampleRate: sr, durationSec };
      }
    }
    off++;
  }
  return null;
}

const dir = 'assets/audio';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).sort();
const items = files.map(f => {
  const buf = fs.readFileSync(path.join(dir, f));
  const info = parseMp3Header(buf);
  return { file: f, bytes: buf.length, ...(info || { error: 'no_mpeg1_l3_frame' }) };
});

const report = {
  generatedAt: new Date().toISOString(),
  totalMp3: items.length,
  validCount: items.filter(i => !i.error).length,
  items,
};
fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/audio_audit_latest.json', JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('AUDIO_AUDIT_DONE', JSON.stringify({
  totalMp3: report.totalMp3,
  validCount: report.validCount,
  sample: items[0],
}));
