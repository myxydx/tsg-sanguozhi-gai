#!/usr/bin/env node
'use strict';
// TASK-26.4 · 离线战斗背景像素化工具（低分辨率近邻缩放 + 低饱和古风色板量化）
// 零第三方依赖：调用 Windows .NET System.Drawing 离线处理 assets/bg/battle_*.jpg
// 运行方式：node tools/pixelate_backgrounds.js [--preview]

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BG_DIR = path.join(ROOT, 'assets', 'bg');
const PREVIEW_MODE = process.argv.includes('--preview');
const OUT_DIR = PREVIEW_MODE ? path.join(ROOT, 'preview', 'bg_pixelated') : BG_DIR;

if (!fs.existsSync(BG_DIR)) {
  console.error('Missing assets/bg directory:', BG_DIR);
  process.exit(1);
}
fs.mkdirSync(OUT_DIR, { recursive: true });

const targets = fs.readdirSync(BG_DIR)
  .filter((f) => /^battle_.*\.jpg$/i.test(f))
  .sort();

if (!targets.length) {
  console.log('PIXELATE_BG_DONE {"count":0}');
  process.exit(0);
}

const psScript = `
Add-Type -AssemblyName System.Drawing
$inDir = $env:TSG_BG_IN
$outDir = $env:TSG_BG_OUT
$files = $env:TSG_BG_FILES -split '\\|'
$lowW = 240
$lowH = 160
$outW = 960
$outH = 640
$processed = 0

foreach ($name in $files) {
  if (-not $name) { continue }
  $srcPath = Join-Path $inDir $name
  $dstPath = Join-Path $outDir $name
  $tmpPath = $dstPath + '.tmp.jpg'
  $bytes = [System.IO.File]::ReadAllBytes($srcPath)
  $ms = New-Object System.IO.MemoryStream(,$bytes)
  $orig = [System.Drawing.Image]::FromStream($ms)

  # 1. Downscale to crisp 240x160 low-res pixel grid
  $small = New-Object System.Drawing.Bitmap($lowW, $lowH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g1 = [System.Drawing.Graphics]::FromImage($small)
  $g1.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $g1.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $g1.DrawImage($orig, 0, 0, $lowW, $lowH)
  $g1.Dispose()

  # 2. Quantize & gently desaturate toward classical Han-ink palette (step 20, subtle warm tint)
  for ($y = 0; $y -lt $lowH; $y++) {
    for ($x = 0; $x -lt $lowW; $x++) {
      $c = $small.GetPixel($x, $y)
      $luma = [int](0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B)
      $r = [int]($c.R * 0.78 + $luma * 0.22 + 4)
      $g = [int]($c.G * 0.78 + $luma * 0.22 + 2)
      $b = [int]($c.B * 0.74 + $luma * 0.26 - 2)
      $r = [Math]::Max(0, [Math]::Min(255, [int]([Math]::Round($r / 20.0) * 20)))
      $g = [Math]::Max(0, [Math]::Min(255, [int]([Math]::Round($g / 20.0) * 20)))
      $b = [Math]::Max(0, [Math]::Min(255, [int]([Math]::Round($b / 20.0) * 20)))
      $small.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($r, $g, $b))
    }
  }

  # 3. Nearest-neighbor upscale 4x back to 960x640 so crisp pixel blocks survive JPEG encoding
  $final = New-Object System.Drawing.Bitmap($outW, $outH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g2 = [System.Drawing.Graphics]::FromImage($final)
  $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
  $g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $g2.DrawImage($small, 0, 0, $outW, $outH)
  $g2.Dispose()

  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]88)
  $final.Save($tmpPath, $codec, $encParams)

  $final.Dispose()
  $small.Dispose()
  $orig.Dispose()
  $ms.Dispose()
  Move-Item -Force $tmpPath $dstPath
  $processed++
}
Write-Output ("OK:" + $processed)
`;

const res = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
  env: {
    ...process.env,
    TSG_BG_IN: BG_DIR,
    TSG_BG_OUT: OUT_DIR,
    TSG_BG_FILES: targets.join('|'),
  },
  encoding: 'utf8',
});

if (res.status !== 0) {
  console.error('pixelate_backgrounds failed:', res.stderr || res.stdout);
  process.exit(res.status || 1);
}

console.log('PIXELATE_BG_DONE ' + JSON.stringify({
  preview: PREVIEW_MODE,
  outDir: OUT_DIR,
  count: targets.length,
  files: targets,
  grid: '240x160 -> 960x640 (nearest-neighbor, 20-step low-sat palette)',
}));
