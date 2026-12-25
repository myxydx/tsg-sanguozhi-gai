'use strict';

/**
 * Task 11.2 · 离线批量立绘洗图工具（零外部依赖 Node.js + PowerShell .NET System.Drawing）
 * 默认严格输出至 preview/output/portraits/，禁止未经人工验收直接覆盖 assets/portraits/。
 * 用法：
 *   node tools/process_portraits.js [--in=raw_assets/portraits] [--out=preview/output/portraits] [--size=169] [--quality=95] [--self-test]
 */

const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    inDir: path.join(ROOT, 'raw_assets', 'portraits'),
    outDir: path.join(ROOT, 'preview', 'output', 'portraits'),
    size: 169,
    quality: 95,
    selfTest: false,
  };
  for (const a of argv) {
    if (a.startsWith('--in=')) opts.inDir = path.resolve(a.slice(5));
    else if (a.startsWith('--out=')) opts.outDir = path.resolve(a.slice(6));
    else if (a.startsWith('--size=')) opts.size = Math.max(32, Math.min(512, parseInt(a.slice(7), 10) || 169));
    else if (a.startsWith('--quality=')) opts.quality = Math.max(60, Math.min(100, parseInt(a.slice(10), 10) || 95));
    else if (a === '--self-test') opts.selfTest = true;
  }
  return opts;
}

function getJpegSize(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    i += 2 + len;
  }
  return null;
}

function sha256Prefix12(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase().slice(0, 12);
}

function runPowerShellScript(psCode) {
  const tmpPs = path.join(os.tmpdir(), 'tsg_proc_portraits_' + Date.now() + '_' + Math.floor(Math.random() * 10000) + '.ps1');
  fs.writeFileSync(tmpPs, psCode, 'utf8');
  try {
    return execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', tmpPs], { encoding: 'utf8' });
  } finally {
    fs.rmSync(tmpPs, { force: true });
  }
}

function processDirectory(inDir, outDir, size, quality) {
  fs.mkdirSync(outDir, { recursive: true });
  const exts = new Set(['.png', '.jpg', '.jpeg', '.bmp', '.webp']);
  const files = fs.existsSync(inDir)
    ? fs.readdirSync(inDir).filter((f) => exts.has(path.extname(f).toLowerCase()))
    : [];
  const results = [];
  if (files.length === 0) {
    const reportPath = path.join(outDir, 'process_portraits_report.json');
    fs.writeFileSync(reportPath, JSON.stringify({ processed: 0, size, quality, results }, null, 2), 'utf8');
    return { processed: 0, results, reportPath };
  }

  const jobs = files.map((f) => ({
    src: path.join(inDir, f),
    dst: path.join(outDir, path.basename(f, path.extname(f)).toLowerCase() + '.jpg'),
    id: path.basename(f, path.extname(f)).toLowerCase(),
  }));
  const jobsPath = path.join(os.tmpdir(), 'tsg_portrait_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsPath, JSON.stringify(jobs), 'utf8');

  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$jobs = Get-Content -LiteralPath '${jobsPath.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]${quality})

foreach ($j in $jobs) {
  $img = [System.Drawing.Image]::FromFile($j.src)
  try {
    $side = [Math]::Min($img.Width, $img.Height)
    $sx = [int][Math]::Floor(($img.Width - $side) / 2)
    $sy = [int][Math]::Floor([Math]::Min(($img.Height - $side) * 0.12, $img.Height - $side))
    $bmp = New-Object System.Drawing.Bitmap(${size}, ${size}, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
      $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighSpeed
      $srcRect = New-Object System.Drawing.Rectangle($sx, $sy, $side, $side)
      $dstRect = New-Object System.Drawing.Rectangle(0, 0, ${size}, ${size})
      $g.DrawImage($img, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    } finally {
      $g.Dispose()
    }
    try {
      $bmp.Save($j.dst, $jpegCodec, $encParams)
    } finally {
      $bmp.Dispose()
    }
  } finally {
    $img.Dispose()
  }
}
`;
  try {
    runPowerShellScript(ps);
  } finally {
    fs.rmSync(jobsPath, { force: true });
  }

  for (const job of jobs) {
    const buf = fs.readFileSync(job.dst);
    const dim = getJpegSize(buf);
    if (!dim || dim.width !== size || dim.height !== size) {
      throw new Error(`Invalid output portrait ${job.dst}: ${JSON.stringify(dim)}`);
    }
    results.push({
      id: job.id,
      out: job.dst,
      width: dim.width,
      height: dim.height,
      bytes: buf.length,
      sha256Prefix12: sha256Prefix12(buf),
    });
  }
  const reportPath = path.join(outDir, 'process_portraits_report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ processed: results.length, size, quality, results }, null, 2), 'utf8');
  return { processed: results.length, results, reportPath };
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tsg-pt-test-'));
  const inDir = path.join(tmp, 'in');
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(inDir, { recursive: true });
  const sampleSrc = path.join(inDir, 'sample_hero.png');
  const makePs = `
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap(256, 320, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(30, 34, 42))
$brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(200, 162, 82))
$g.FillRectangle($brush, 64, 48, 128, 180)
$brush.Dispose()
$g.Dispose()
$bmp.Save('${sampleSrc.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
`;
  try {
    runPowerShellScript(makePs);
    const res = processDirectory(inDir, outDir, 169, 95);
    if (res.processed !== 1 || res.results[0].width !== 169 || res.results[0].height !== 169) {
      throw new Error('Self-test portrait verification failed: ' + JSON.stringify(res));
    }
    console.log('process_portraits SELF_TEST_PASS', JSON.stringify(res.results[0]));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfTest) {
    runSelfTest();
    return;
  }
  const res = processDirectory(opts.inDir, opts.outDir, opts.size, opts.quality);
  console.log('process_portraits DONE', JSON.stringify({ processed: res.processed, report: res.reportPath }));
}

main();
