'use strict';

/**
 * Task 11.2 · 离线批量 2 帧战斗精灵洗图工具（零外部依赖 Node.js + PowerShell .NET System.Drawing）
 * 默认严格输出至 preview/output/battle/，禁止未经人工验收直接覆盖 assets/battle/。
 * 支持两种输入格式：
 *  - 双文件：<id>_f1.png + <id>_f2.png
 *  - 单文件左右并排 2 帧：<id>.png
 * 输出规范：96×48 Format32bppArgb RGBA PNG（去背容差可调、最近邻缩放禁用抗锯齿模糊、底边居中对齐）
 */

const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    inDir: path.join(ROOT, 'raw_assets', 'sprites'),
    outDir: path.join(ROOT, 'preview', 'output', 'battle'),
    tolerance: 19,
    selfTest: false,
  };
  for (const a of argv) {
    if (a.startsWith('--in=')) opts.inDir = path.resolve(a.slice(5));
    else if (a.startsWith('--out=')) opts.outDir = path.resolve(a.slice(6));
    else if (a.startsWith('--tolerance=')) opts.tolerance = Math.max(0, Math.min(80, parseInt(a.slice(12), 10) || 19));
    else if (a === '--self-test') opts.selfTest = true;
  }
  return opts;
}

function getPngMeta(buf) {
  if (!buf || buf.length < 26) return null;
  const sig = buf.slice(0, 8);
  const expected = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!sig.equals(expected)) return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25], // 6 = RGBA
  };
}

function sha256Prefix12(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase().slice(0, 12);
}

function runPowerShellScript(psCode) {
  const tmpPs = path.join(os.tmpdir(), 'tsg_proc_sprites_' + Date.now() + '_' + Math.floor(Math.random() * 10000) + '.ps1');
  fs.writeFileSync(tmpPs, psCode, 'utf8');
  try {
    return execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', tmpPs], { encoding: 'utf8' });
  } finally {
    fs.rmSync(tmpPs, { force: true });
  }
}

function collectJobs(inDir, outDir) {
  if (!fs.existsSync(inDir)) return [];
  const files = fs.readdirSync(inDir).filter((f) => path.extname(f).toLowerCase() === '.png');
  const mapF1 = new Map();
  const mapF2 = new Map();
  const singles = [];
  for (const f of files) {
    const base = path.basename(f, '.png').toLowerCase();
    if (base.endsWith('_f1')) mapF1.set(base.slice(0, -3), path.join(inDir, f));
    else if (base.endsWith('_f2')) mapF2.set(base.slice(0, -3), path.join(inDir, f));
    else singles.push({ id: base.replace(/_2f$/, ''), path: path.join(inDir, f) });
  }
  const jobs = [];
  for (const [id, f1] of mapF1.entries()) {
    if (mapF2.has(id)) {
      jobs.push({ id, mode: 'pair', f1, f2: mapF2.get(id), dst: path.join(outDir, id + '_2f.png') });
    }
  }
  for (const s of singles) {
    if (!mapF1.has(s.id)) {
      jobs.push({ id: s.id, mode: 'sheet', src: s.path, dst: path.join(outDir, s.id + '_2f.png') });
    }
  }
  return jobs;
}

function processDirectory(inDir, outDir, tolerance) {
  fs.mkdirSync(outDir, { recursive: true });
  const jobs = collectJobs(inDir, outDir);
  const results = [];
  if (jobs.length === 0) {
    const reportPath = path.join(outDir, 'process_sprites_report.json');
    fs.writeFileSync(reportPath, JSON.stringify({ processed: 0, tolerance, results }, null, 2), 'utf8');
    return { processed: 0, results, reportPath };
  }

  const jobsPath = path.join(os.tmpdir(), 'tsg_sprite_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsPath, JSON.stringify(jobs), 'utf8');

  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$tol = ${tolerance}

function Remove-CornerBg([System.Drawing.Bitmap]$bmp, [int]$tol) {
  $w = $bmp.Width
  $h = $bmp.Height
  $bg = $bmp.GetPixel(0, 0)
  $visited = New-Object 'bool[,]' $w, $h
  $q = New-Object 'System.Collections.Generic.Queue[int]'
  function Enqueue-IfBg([int]$x, [int]$y) {
    if ($x -lt 0 -or $y -lt 0 -or $x -ge $w -or $y -ge $h) { return }
    if ($visited[$x, $y]) { return }
    $visited[$x, $y] = $true
    $c = $bmp.GetPixel($x, $y)
    if ($c.A -eq 0) { $q.Enqueue(($y * $w) + $x); return }
    $dr = [Math]::Abs([int]$c.R - [int]$bg.R)
    $dg = [Math]::Abs([int]$c.G - [int]$bg.G)
    $db = [Math]::Abs([int]$c.B - [int]$bg.B)
    if ($dr -le $tol -and $dg -le $tol -and $db -le $tol) {
      $bmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
      $q.Enqueue(($y * $w) + $x)
    }
  }
  for ($x = 0; $x -lt $w; $x++) { Enqueue-IfBg $x 0; Enqueue-IfBg $x ($h - 1) }
  for ($y = 0; $y -lt $h; $y++) { Enqueue-IfBg 0 $y; Enqueue-IfBg ($w - 1) $y }
  while ($q.Count -gt 0) {
    $idx = $q.Dequeue()
    $x = $idx % $w
    $y = [int][Math]::Floor($idx / $w)
    Enqueue-IfBg ($x + 1) $y
    Enqueue-IfBg ($x - 1) $y
    Enqueue-IfBg $x ($y + 1)
    Enqueue-IfBg $x ($y - 1)
  }
}

function Fit-Frame48([System.Drawing.Bitmap]$raw, [int]$tol) {
  $work = New-Object System.Drawing.Bitmap($raw.Width, $raw.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $wg = [System.Drawing.Graphics]::FromImage($work)
  $wg.DrawImage($raw, 0, 0, $raw.Width, $raw.Height)
  $wg.Dispose()
  Remove-CornerBg $work $tol

  $minX = $work.Width; $minY = $work.Height; $maxX = -1; $maxY = -1
  for ($y = 0; $y -lt $work.Height; $y++) {
    for ($x = 0; $x -lt $work.Width; $x++) {
      if ($work.GetPixel($x, $y).A -gt 16) {
        if ($x -lt $minX) { $minX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }

  $out = New-Object System.Drawing.Bitmap(48, 48, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $og = [System.Drawing.Graphics]::FromImage($out)
  $og.Clear([System.Drawing.Color]::Transparent)
  if ($maxX -ge $minX -and $maxY -ge $minY) {
    $bw = $maxX - $minX + 1
    $bh = $maxY - $minY + 1
    $scale = [Math]::Min(44.0 / $bw, 44.0 / $bh)
    $dw = [Math]::Max(1, [int][Math]::Round($bw * $scale))
    $dh = [Math]::Max(1, [int][Math]::Round($bh * $scale))
    $dx = [int][Math]::Floor((48 - $dw) / 2)
    $dy = 46 - $dh
    $og.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
    $og.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
    $og.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
    $srcRect = New-Object System.Drawing.Rectangle($minX, $minY, $bw, $bh)
    $dstRect = New-Object System.Drawing.Rectangle($dx, $dy, $dw, $dh)
    $og.DrawImage($work, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  }
  $og.Dispose()
  $work.Dispose()
  return $out
}

$jobs = Get-Content -LiteralPath '${jobsPath.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($j in $jobs) {
  if ($j.mode -eq 'pair') {
    $r1 = [System.Drawing.Bitmap]::FromFile($j.f1)
    $r2 = [System.Drawing.Bitmap]::FromFile($j.f2)
    $f1 = Fit-Frame48 $r1 $tol
    $f2 = Fit-Frame48 $r2 $tol
    $r1.Dispose(); $r2.Dispose()
  } else {
    $src = [System.Drawing.Bitmap]::FromFile($j.src)
    $hw = [int][Math]::Floor($src.Width / 2)
    $r1 = $src.Clone((New-Object System.Drawing.Rectangle(0, 0, $hw, $src.Height)), [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $r2 = $src.Clone((New-Object System.Drawing.Rectangle($hw, 0, ($src.Width - $hw), $src.Height)), [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $f1 = Fit-Frame48 $r1 $tol
    $f2 = Fit-Frame48 $r2 $tol
    $r1.Dispose(); $r2.Dispose(); $src.Dispose()
  }

  $sheet = New-Object System.Drawing.Bitmap(96, 48, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $sg = [System.Drawing.Graphics]::FromImage($sheet)
  $sg.Clear([System.Drawing.Color]::Transparent)
  $sg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $sg.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $sg.DrawImageUnscaled($f1, 0, 0)
  $sg.DrawImageUnscaled($f2, 48, 0)
  $sg.Dispose()
  $f1.Dispose(); $f2.Dispose()

  $sheet.Save($j.dst, [System.Drawing.Imaging.ImageFormat]::Png)
  $cornerA = $sheet.GetPixel(0, 0).A
  $nonEmpty = 0
  for ($y = 0; $y -lt 48; $y++) {
    for ($x = 0; $x -lt 96; $x++) {
      if ($sheet.GetPixel($x, $y).A -gt 0) { $nonEmpty++ }
    }
  }
  $sheet.Dispose()
  Write-Output ("META|" + $j.id + "|" + $cornerA + "|" + $nonEmpty)
}
`;
  let stdout = '';
  try {
    stdout = runPowerShellScript(ps);
  } finally {
    fs.rmSync(jobsPath, { force: true });
  }

  const metaMap = new Map();
  for (const line of String(stdout).split(/\r?\n/)) {
    if (line.startsWith('META|')) {
      const parts = line.split('|');
      metaMap.set(parts[1], { cornerAlpha: parseInt(parts[2], 10), opaquePixels: parseInt(parts[3], 10) });
    }
  }

  for (const job of jobs) {
    const buf = fs.readFileSync(job.dst);
    const meta = getPngMeta(buf);
    const pixMeta = metaMap.get(job.id) || { cornerAlpha: -1, opaquePixels: 0 };
    if (!meta || meta.width !== 96 || meta.height !== 48 || meta.colorType !== 6) {
      throw new Error(`Invalid output 2f sprite ${job.dst}: ${JSON.stringify(meta)}`);
    }
    if (pixMeta.cornerAlpha !== 0 || pixMeta.opaquePixels === 0) {
      throw new Error(`Sprite transparency/subject check failed for ${job.id}: ${JSON.stringify(pixMeta)}`);
    }
    results.push({
      id: job.id,
      out: job.dst,
      width: meta.width,
      height: meta.height,
      colorType: meta.colorType,
      cornerAlpha: pixMeta.cornerAlpha,
      opaquePixels: pixMeta.opaquePixels,
      bytes: buf.length,
      sha256Prefix12: sha256Prefix12(buf),
    });
  }

  const reportPath = path.join(outDir, 'process_sprites_report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ processed: results.length, tolerance, results }, null, 2), 'utf8');
  return { processed: results.length, results, reportPath };
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tsg-sp-test-'));
  const inDir = path.join(tmp, 'in');
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(inDir, { recursive: true });
  const sampleSrc = path.join(inDir, 'sample_hero.png');
  const makePs = `
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap(128, 64, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255, 255, 0, 255))
$body = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 62, 130, 82))
$g.FillRectangle($body, 22, 18, 22, 34)
$g.FillRectangle($body, 86, 16, 24, 36)
$body.Dispose()
$g.Dispose()
$bmp.Save('${sampleSrc.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
`;
  try {
    runPowerShellScript(makePs);
    const res = processDirectory(inDir, outDir, 19);
    if (res.processed !== 1 || res.results[0].width !== 96 || res.results[0].height !== 48 || res.results[0].colorType !== 6) {
      throw new Error('Self-test sprite verification failed: ' + JSON.stringify(res));
    }
    console.log('process_sprites_2f SELF_TEST_PASS', JSON.stringify(res.results[0]));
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
  const res = processDirectory(opts.inDir, opts.outDir, opts.tolerance);
  console.log('process_sprites_2f DONE', JSON.stringify({ processed: res.processed, report: res.reportPath }));
}

main();
