'use strict';

/**
 * 批量切片与背景归一化工具（零外部依赖 Node.js + PowerShell .NET System.Drawing）
 * 用法：
 *   node tools/slice_asset_sheets.js --mode=portraits --raw=<dir> --out=<dir>
 *   node tools/slice_asset_sheets.js --mode=sprites --raw=<dir> --out=<dir>
 *   node tools/slice_asset_sheets.js --mode=bg --raw=<dir> --out=<dir>
 *   node tools/slice_asset_sheets.js --mode=all --raw=<dir>
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const PORTRAIT_SHEETS = [
  {
    file: 'sheet_portraits_1.png',
    ids: [
      'dongzhuo', 'huangzhong', 'jiangwei', 'lvbu',
      'machao', 'simazhao', 'yuanshao', 'zhonghui',
      'menghuo', 'tianyu', 'lukang', 'wudang',
      'qiangdi', 'huangyueying', 'tianchou', 'sunjian',
    ],
  },
  {
    file: 'sheet_portraits_2.png',
    ids: [
      'sunce', 'taishici', 'ganning', 'huanggai',
      'chengpu', 'xiahoudun', 'xiahouyuan', 'caoren',
      'xuchu', 'zhanghe', 'guojia', 'caimao',
      'duyu', 'jianyon', 'huaxiong', 'chengong',
    ],
  },
  {
    file: 'sheet_portraits_3.png',
    ids: [
      'yanliang', 'wenchou', 'zhangbao', 'zhangliang',
      'chengyuanzhi', 'dengmao', 'huangjin', 'hubao',
      'jinbing', 'jingbing', 'shanyue', 'shanzei',
      'shuijun', 'xiliang', 'yongkai', 'zhangren',
    ],
  },
  {
    file: 'sheet_portraits_4.png',
    borderless: true,
    ids: [
      'xunyou', 'zhongyao', 'cuiyan', 'manchong',
      'duji', 'chengyu', 'mazhong', 'zhangyi_ni',
      'luoxian', 'qiaozhou', 'lvkai', 'zhangzhao',
      'guyong', 'buzhi', 'heqi', 'zhuhuan',
    ],
  },
];

const ARCHETYPE_SHEETS = [
  {
    file: 'sheet_archetypes_1.png',
    cols: 4,
    rows: 2,
    ids: [
      'arch_general_heavy', 'arch_general_light', 'arch_general_old', 'arch_strategist',
      'arch_civil_official', 'arch_scribe', 'arch_frontier', 'arch_commoner',
    ],
  },
];

const SINGLE_PORTRAIT_IDS = ['zhanglu', 'kebineng'];

const SPRITE_SHEETS = [
  { file: 'sheet_sprites_1.png', ids: ['huangzhong', 'jiangwei', 'machao', 'pangtong', 'weiyan'] },
  { file: 'sheet_sprites_2.png', ids: ['lvbu', 'dongzhuo', 'yuanshao', 'zhangjiao', 'zhouyu'] },
  { file: 'sheet_sprites_3.png', ids: ['simayi', 'simazhao', 'simayan', 'dengai', 'zhonghui'] },
  { file: 'sheet_sprites_4.png', ids: ['xiahoudun', 'xiahouyuan', 'caoren', 'xuchu', 'zhangliao'] },
  { file: 'sheet_sprites_5.png', ids: ['zhanghe', 'guohuai', 'guojia', 'huaxiong', 'jianyon'] },
  { file: 'sheet_sprites_6.png', ids: ['sunce', 'taishici', 'ganning', 'lumeng', 'luxun'] },
];

const BG_IDS = ['battle_hulao', 'battle_chibi', 'battle_wuzhang', 'battle_jianye', 'ending_shuhan'];

function parseArgs(argv) {
  const opts = {
    mode: 'all',
    rawDir: path.join(ROOT, 'raw_assets'),
    outPortraits: path.join(ROOT, 'preview', 'output', 'portraits'),
    outArchetypes: path.join(ROOT, 'preview', 'output', 'portraits', 'archetypes'),
    outSprites: path.join(ROOT, 'preview', 'output', 'battle'),
    outBg: path.join(ROOT, 'preview', 'output', 'bg'),
    bgWidth: 1440,
    bgHeight: 960,
    bgQuality: 92,
    portraitInset: 0.025,
    only: null,
  };
  for (const a of argv) {
    if (a.startsWith('--mode=')) opts.mode = a.slice(7);
    else if (a.startsWith('--raw=')) opts.rawDir = path.resolve(a.slice(6));
    else if (a.startsWith('--out-portraits=')) opts.outPortraits = path.resolve(a.slice(16));
    else if (a.startsWith('--out-archetypes=')) opts.outArchetypes = path.resolve(a.slice(17));
    else if (a.startsWith('--out-sprites=')) opts.outSprites = path.resolve(a.slice(14));
    else if (a.startsWith('--out-bg=')) opts.outBg = path.resolve(a.slice(9));
    else if (a.startsWith('--portrait-inset=')) opts.portraitInset = parseFloat(a.slice(17)) || 0.015;
    else if (a.startsWith('--only=')) opts.only = new Set(a.slice(7).split(',').map((s) => s.trim()).filter(Boolean));
  }
  return opts;
}

function runPs(psCode) {
  const tmpPs = path.join(os.tmpdir(), 'tsg_slice_' + Date.now() + '_' + Math.floor(Math.random() * 10000) + '.ps1');
  fs.writeFileSync(tmpPs, psCode, 'utf8');
  try {
    return execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', tmpPs], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  } finally {
    fs.rmSync(tmpPs, { force: true });
  }
}

function findSheetFile(sheetsDir, baseName) {
  const noExt = baseName.replace(/\.[^.]+$/, '');
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const p = path.join(sheetsDir, noExt + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function slicePortraits(rawDir, outDir, insetRatio) {
  const sheetsDir = path.join(rawDir, 'sheets');
  const stageDir = path.join(rawDir, 'portraits');
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const jobs = [];
  for (const sh of PORTRAIT_SHEETS) {
    const src = findSheetFile(sheetsDir, sh.file);
    if (!src) {
      console.warn('SKIP missing portrait sheet:', sh.file);
      continue;
    }
    jobs.push({ src, ids: sh.ids, stageDir, insetRatio, borderless: !!sh.borderless });
  }
  if (!jobs.length) return { sliced: 0 };

  const jobsFile = path.join(os.tmpdir(), 'tsg_pslice_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');

  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

function Trim-ToDarkInterior([System.Drawing.Bitmap]$bmp, [int]$x0, [int]$y0, [int]$x1, [int]$y1, [double]$extraInset) {
  # Detect the innermost dark charcoal box strictly INSIDE the golden double-line frame.
  # Walk inward from cell center or from outer boundary past ALL gold/gray frame bands.
  function Edge-FrameFraction([bool]$isRow, [int]$pos, [int]$a, [int]$b) {
    $frameHits = 0; $total = 0
    for ($p = $a + 10; $p -le $b - 10; $p += 3) {
      $c = if ($isRow) { $bmp.GetPixel($p, $pos) } else { $bmp.GetPixel($pos, $p) }
      $r = [int]$c.R; $g = [int]$c.G; $bl = [int]$c.B
      $spread = [Math]::Max($r, [Math]::Max($g, $bl)) - [Math]::Min($r, [Math]::Min($g, $bl))
      $lum = ($r * 299 + $g * 587 + $bl * 114) / 1000.0
      $isGutter = ($r -gt 72 -and $g -gt 68 -and $bl -gt 52 -and $spread -lt 36 -and $lum -gt 65)
      $isGold = ($r -gt 95 -and $g -gt 68 -and ($r - $bl) -gt 24 -and $lum -gt 62)
      $isBlackOuter = ($r -lt 22 -and $g -lt 20 -and $bl -lt 18)
      if ($isGutter -or $isGold -or $isBlackOuter) { $frameHits++ }
      $total++
    }
    if ($total -eq 0) { return 0.0 }
    return ($frameHits / [double]$total)
  }

  # Scan from outer tile edges inward: find the FIRST inner border transition that stays non-frame
  $maxTrim = [int][Math]::Floor([Math]::Min($x1 - $x0, $y1 - $y0) * 0.22)
  # First pass: trim gray gutter + outer gold + inner gold/black frame unconditionally
  $bestTop = $y0; $bestBot = $y1; $bestLeft = $x0; $bestRight = $x1

  for ($t = 0; $t -lt $maxTrim; $t++) {
    if ((Edge-FrameFraction $true ($y0 + $t) $x0 $x1) -gt 0.30) { $bestTop = $y0 + $t + 1 }
    if ($t -gt 8 -and (Edge-FrameFraction $true ($y0 + $t) $x0 $x1) -le 0.15 -and (Edge-FrameFraction $true ($y0 + $t + 2) $x0 $x1) -le 0.15) {
      if ($bestTop -gt $y0 + $t) { $bestTop = $y0 + $t }
      break
    }
  }
  for ($t = 0; $t -lt $maxTrim; $t++) {
    if ((Edge-FrameFraction $true ($y1 - $t) $x0 $x1) -gt 0.30) { $bestBot = $y1 - $t - 1 }
    if ($t -gt 8 -and (Edge-FrameFraction $true ($y1 - $t) $x0 $x1) -le 0.15 -and (Edge-FrameFraction $true ($y1 - $t - 2) $x0 $x1) -le 0.15) {
      if ($bestBot -lt $y1 - $t) { $bestBot = $y1 - $t }
      break
    }
  }
  for ($t = 0; $t -lt $maxTrim; $t++) {
    if ((Edge-FrameFraction $false ($x0 + $t) $y0 $y1) -gt 0.30) { $bestLeft = $x0 + $t + 1 }
    if ($t -gt 8 -and (Edge-FrameFraction $false ($x0 + $t) $y0 $y1) -le 0.15 -and (Edge-FrameFraction $false ($x0 + $t + 2) $y0 $y1) -le 0.15) {
      if ($bestLeft -gt $x0 + $t) { $bestLeft = $x0 + $t }
      break
    }
  }
  for ($t = 0; $t -lt $maxTrim; $t++) {
    if ((Edge-FrameFraction $false ($x1 - $t) $y0 $y1) -gt 0.30) { $bestRight = $x1 - $t - 1 }
    if ($t -gt 8 -and (Edge-FrameFraction $false ($x1 - $t) $y0 $y1) -le 0.15 -and (Edge-FrameFraction $false ($x1 - $t - 2) $y0 $y1) -le 0.15) {
      if ($bestRight -lt $x1 - $t) { $bestRight = $x1 - $t }
      break
    }
  }

  # Apply generous inset (past inner dark border bevel) and enforce centered square crop
  $w = $bestRight - $bestLeft + 1
  $h = $bestBot - $bestTop + 1
  $pad = [Math]::Max(3, [int][Math]::Round([Math]::Min($w, $h) * $extraInset))
  $bestLeft += $pad; $bestTop += $pad; $bestRight -= $pad; $bestBot -= $pad
  $w = $bestRight - $bestLeft + 1
  $h = $bestBot - $bestTop + 1
  $side = [Math]::Min($w, $h)
  $cx = $bestLeft + [int][Math]::Floor(($w - $side) / 2)
  $cy = $bestTop + [int][Math]::Floor(($h - $side) / 2)
  return @($cx, $cy, $side, $side)
}

$jobs = Get-Content -LiteralPath '${jobsFile.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
# Exact pixel-locked 4x4 grid measured across all 3 1024x1024 portrait sheets:
#   inner gold borders at [58..249], [297..488], [536..727], [775..966] (stride 239, inner width 191)
# Apply +7px inset on all 4 sides -> 177x177 completely borderless dark-charcoal bust tiles!
$origins = @(69, 308, 547, 786)
$tileSize = 169
foreach ($j in $jobs) {
  $srcImg = [System.Drawing.Bitmap]::FromFile($j.src)
  try {
    $w = $srcImg.Width
    $h = $srcImg.Height
    $scaleX = $w / 1024.0
    $scaleY = $h / 1024.0
    if ($j.borderless) {
      Write-Output ("SHEET|" + [System.IO.Path]::GetFileName($j.src) + "|" + $w + "x" + $h + "|mode=borderless4x4")
      $cellW = $w / 4.0
      $cellH = $h / 4.0
      $idx = 0
      for ($r = 0; $r -lt 4; $r++) {
        for ($c = 0; $c -lt 4; $c++) {
          $id = $j.ids[$idx]
          $bx = [int][Math]::Round($c * $cellW)
          $by = [int][Math]::Round($r * $cellH)
          $bs = [int][Math]::Min([Math]::Floor($cellW), [Math]::Floor($cellH))
          if ($bx + $bs -gt $w) { $bs = $w - $bx }
          if ($by + $bs -gt $h) { $bs = $h - $by }
          $rect = New-Object System.Drawing.Rectangle($bx, $by, $bs, $bs)
          $tile = $srcImg.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
          $dstPath = [System.IO.Path]::Combine($j.stageDir, ($id + '.png'))
          $tile.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
          $tile.Dispose()
          $idx++
        }
      }
      Write-Output ("TILES_OK|" + [System.IO.Path]::GetFileName($j.src) + "|16xborderless")
    } else {
      Write-Output ("SHEET|" + [System.IO.Path]::GetFileName($j.src) + "|" + $w + "x" + $h + "|mode=exactLattice177")

      $idx = 0
      for ($r = 0; $r -lt 4; $r++) {
        for ($c = 0; $c -lt 4; $c++) {
          $id = $j.ids[$idx]
          $bx = [int][Math]::Round($origins[$c] * $scaleX)
          $by = [int][Math]::Round($origins[$r] * $scaleY)
          $bw = [int][Math]::Round($tileSize * $scaleX)
          $bh = [int][Math]::Round($tileSize * $scaleY)
          $bs = [Math]::Min($bw, $bh)
          $rect = New-Object System.Drawing.Rectangle($bx, $by, $bs, $bs)
          $tile = $srcImg.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
          $dstPath = [System.IO.Path]::Combine($j.stageDir, ($id + '.png'))
          $tile.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
          $tile.Dispose()
          $idx++
        }
      }
      Write-Output ("TILES_OK|" + [System.IO.Path]::GetFileName($j.src) + "|16x" + $tileSize)
    }
  } finally {
    $srcImg.Dispose()
  }
}
`;
  let out = '';
  try {
    out = runPs(ps);
    console.log(out.trim());
  } finally {
    fs.rmSync(jobsFile, { force: true });
  }

  const procOut = execFileSync(process.execPath, [
    path.join(ROOT, 'tools', 'process_portraits.js'),
    '--in=' + stageDir,
    '--out=' + outDir,
    '--size=169',
    '--quality=95',
  ], { encoding: 'utf8' });
  console.log(procOut.trim());
  return { sliced: jobs.length * 16 };
}

function sliceSprites(rawDir, outDir) {
  const sheetsDir = path.join(rawDir, 'sheets');
  const stageDir = path.join(rawDir, 'sprites');
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const jobs = [];
  for (const sh of SPRITE_SHEETS) {
    const src = findSheetFile(sheetsDir, sh.file);
    if (!src) {
      console.warn('SKIP missing sprite sheet:', sh.file);
      continue;
    }
    jobs.push({ src, ids: sh.ids, stageDir, outDir });
  }
  if (!jobs.length) return { sliced: 0 };

  const jobsFile = path.join(os.tmpdir(), 'tsg_sslice_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');

  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class TsgSpriteCleaner {
  private static bool IsMagenta(int r, int g, int b, int br, int bg, int bb) {
    if (Math.Abs(r - br) <= 48 && Math.Abs(g - bg) <= 48 && Math.Abs(b - bb) <= 48) return true;
    if (r >= 155 && b >= 155 && g <= 115 && (r - g) >= 65 && (b - g) >= 65) return true;
    return false;
  }

  public static void CleanAndDespill(Bitmap bmp, int br, int bg, int bb) {
    int w = bmp.Width, h = bmp.Height;
    BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    int stride = bd.Stride;
    byte[] px = new byte[Math.Abs(stride) * h];
    Marshal.Copy(bd.Scan0, px, 0, px.Length);

    bool[] vis = new bool[w * h];
    int[] q = new int[w * h];
    int qh = 0, qt = 0;

    Action<int, int> enq = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      int idx = y * w + x;
      if (vis[idx]) return;
      vis[idx] = true;
      int o = y * stride + x * 4;
      int b = px[o], g = px[o + 1], r = px[o + 2], a = px[o + 3];
      if (a == 0) { q[qt++] = idx; return; }
      if (IsMagenta(r, g, b, br, bg, bb)) {
        px[o] = 0; px[o + 1] = 0; px[o + 2] = 0; px[o + 3] = 0;
        q[qt++] = idx;
      }
    };

    for (int x = 0; x < w; x++) { enq(x, 0); enq(x, h - 1); }
    for (int y = 0; y < h; y++) { enq(0, y); enq(w - 1, y); }
    while (qh < qt) {
      int idx = q[qh++];
      int x = idx % w, y = idx / w;
      enq(x + 1, y); enq(x - 1, y); enq(x, y + 1); enq(x, y - 1);
    }

    // Clear enclosed interior magenta pockets (between legs, armor, weapons)
    for (int y = 1; y < h - 1; y++) {
      for (int x = 1; x < w - 1; x++) {
        int o = y * stride + x * 4;
        if (px[o + 3] == 0) continue;
        int b = px[o], g = px[o + 1], r = px[o + 2];
        if (r >= 175 && b >= 175 && g <= 105 && (r - g) >= 75 && (b - g) >= 75) {
          px[o] = 0; px[o + 1] = 0; px[o + 2] = 0; px[o + 3] = 0;
        }
      }
    }

    // 2-pass 1-pixel fringe despill next to transparent pixels
    for (int pass = 0; pass < 2; pass++) {
      List<int> clearIdx = new List<int>();
      for (int y = 1; y < h - 1; y++) {
        for (int x = 1; x < w - 1; x++) {
          int o = y * stride + x * 4;
          if (px[o + 3] == 0) continue;
          bool adj = (px[o - 4 + 3] == 0) || (px[o + 4 + 3] == 0) || (px[o - stride + 3] == 0) || (px[o + stride + 3] == 0);
          if (!adj) continue;
          int b = px[o], g = px[o + 1], r = px[o + 2];
          if (r > g + 30 && b > g + 30) {
            if ((r + b) > 220 && g < 135) {
              clearIdx.Add(o);
            } else {
              px[o] = (byte)Math.Min(b, g + 10);
              px[o + 2] = (byte)Math.Min(r, g + 10);
            }
          }
        }
      }
      foreach (int o in clearIdx) { px[o] = 0; px[o + 1] = 0; px[o + 2] = 0; px[o + 3] = 0; }
    }

    Marshal.Copy(px, 0, bd.Scan0, px.Length);
    bmp.UnlockBits(bd);
  }

  public static int[] GetRowInk(Bitmap bmp, int br, int bg, int bb) {
    int w = bmp.Width, h = bmp.Height;
    BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    int stride = bd.Stride;
    byte[] px = new byte[Math.Abs(stride) * h];
    Marshal.Copy(bd.Scan0, px, 0, px.Length);
    bmp.UnlockBits(bd);
    int[] ink = new int[h];
    for (int y = 0; y < h; y++) {
      int cnt = 0;
      for (int x = 0; x < w; x += 2) {
        int o = y * stride + x * 4;
        if (!IsMagenta(px[o + 2], px[o + 1], px[o], br, bg, bb)) cnt++;
      }
      ink[y] = cnt;
    }
    return ink;
  }

  public static int[] GetColInk(Bitmap bmp, int ry0, int ry1, int br, int bg, int bb) {
    int w = bmp.Width, h = bmp.Height;
    BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    int stride = bd.Stride;
    byte[] px = new byte[Math.Abs(stride) * h];
    Marshal.Copy(bd.Scan0, px, 0, px.Length);
    bmp.UnlockBits(bd);
    int[] ink = new int[w];
    for (int x = 0; x < w; x++) {
      int cnt = 0;
      for (int y = ry0; y <= ry1; y += 2) {
        int o = y * stride + x * 4;
        if (!IsMagenta(px[o + 2], px[o + 1], px[o], br, bg, bb)) cnt++;
      }
      ink[x] = cnt;
    }
    return ink;
  }

  public static Rectangle GetBounds(Bitmap cleaned) {
    int w = cleaned.Width, h = cleaned.Height;
    BitmapData bd = cleaned.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    int stride = bd.Stride;
    byte[] px = new byte[Math.Abs(stride) * h];
    Marshal.Copy(bd.Scan0, px, 0, px.Length);
    cleaned.UnlockBits(bd);

    int minX = w, minY = h, maxX = -1, maxY = -1;
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        if (px[y * stride + x * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return new Rectangle(0, 0, 1, 1);
    return new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
  }

  public static Bitmap FitPair48(Bitmap f0Raw, Bitmap f1Raw) {
    Rectangle b0 = GetBounds(f0Raw);
    Rectangle b1 = GetBounds(f1Raw);
    // Match character height consistently across BOTH frames!
    // Use frame0 height as reference (target ~43px inside 48px cell); only gently cap if frame1 exceeds 48px wide
    double scale = Math.Min(43.0 / Math.Max(1, b0.Height), 45.0 / Math.Max(1, b0.Width));
    if (b1.Height * scale > 45.0) scale = 45.0 / b1.Height;
    double scale1 = scale;
    // If attack weapon/slash extends far wider than 46px, align character slightly left and clip only extreme empty air, or allow up to 48px
    if (b1.Width * scale1 > 47.0) scale1 = Math.Max(scale * 0.86, 47.0 / b1.Width);

    // Draw both frames using shared vertical footline (y=46) and crisp hard-alpha snap
    Bitmap sheet = new Bitmap(96, 48, PixelFormat.Format32bppArgb);
    using (Graphics g = Graphics.FromImage(sheet)) {
      g.Clear(Color.Transparent);
      g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBilinear;
      g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;

      int dw0 = Math.Max(1, (int)Math.Round(b0.Width * scale));
      int dh0 = Math.Max(1, (int)Math.Round(b0.Height * scale));
      int dx0 = (48 - dw0) / 2;
      int dy0 = 46 - dh0;
      g.DrawImage(f0Raw, new Rectangle(dx0, dy0, dw0, dh0), b0, GraphicsUnit.Pixel);

      int dw1 = Math.Max(1, (int)Math.Round(b1.Width * scale1));
      int dh1 = Math.Max(1, (int)Math.Round(b1.Height * scale1));
      int dx1 = 48 + Math.Max(0, (48 - dw1) / 2);
      int dy1 = 46 - dh1;
      g.DrawImage(f1Raw, new Rectangle(dx1, dy1, dw1, dh1), b1, GraphicsUnit.Pixel);
    }

    // Crisp outline & binary alpha snap (zero blurry semi-transparent halos)
    BitmapData obd = sheet.LockBits(new Rectangle(0, 0, 96, 48), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    int stride = obd.Stride;
    byte[] opx = new byte[Math.Abs(stride) * 48];
    Marshal.Copy(obd.Scan0, opx, 0, opx.Length);
    for (int i = 0; i < opx.Length; i += 4) {
      if (opx[i + 3] < 105) { opx[i] = 0; opx[i + 1] = 0; opx[i + 2] = 0; opx[i + 3] = 0; }
      else {
        opx[i + 3] = 255;
        // Slightly deepen near-black outline pixels so sprites pop against dusty battle BGs
        int lum = (opx[i + 2] * 299 + opx[i + 1] * 587 + opx[i] * 114) / 1000;
        if (lum < 58) {
          opx[i] = (byte)(opx[i] * 0.65);
          opx[i + 1] = (byte)(opx[i + 1] * 0.65);
          opx[i + 2] = (byte)(opx[i + 2] * 0.65);
        }
      }
    }
    Marshal.Copy(opx, 0, obd.Scan0, opx.Length);
    sheet.UnlockBits(obd);
    return sheet;
  }
}
"@

function Find-Bands([int[]]$counts, [int]$minGap, [int]$expectedCount) {
  $len = $counts.Length
  $inBand = $false; $start = 0
  $bands = New-Object System.Collections.ArrayList
  for ($i = 0; $i -lt $len; $i++) {
    $hasInk = ($counts[$i] -gt 2)
    if ($hasInk -and -not $inBand) { $inBand = $true; $start = $i }
    elseif (-not $hasInk -and $inBand) {
      $inBand = $false
      if (($i - $start) -ge $minGap) { [void]$bands.Add(@($start, ($i - 1))) }
    }
  }
  if ($inBand -and ($len - $start) -ge $minGap) { [void]$bands.Add(@($start, ($len - 1))) }

  while ($bands.Count -gt $expectedCount) {
    $minD = 999999; $mergeIdx = 0
    for ($k = 0; $k -lt $bands.Count - 1; $k++) {
      $d = $bands[$k + 1][0] - $bands[$k][1]
      if ($d -lt $minD) { $minD = $d; $mergeIdx = $k }
    }
    $merged = @($bands[$mergeIdx][0], $bands[$mergeIdx + 1][1])
    $bands[$mergeIdx] = $merged
    $bands.RemoveAt($mergeIdx + 1)
  }
  if ($bands.Count -ne $expectedCount) {
    $bands = New-Object System.Collections.ArrayList
    $step = $len / [double]$expectedCount
    for ($k = 0; $k -lt $expectedCount; $k++) {
      $s = [int][Math]::Floor($k * $step)
      $e = [int][Math]::Min($len - 1, [Math]::Ceiling(($k + 1) * $step) - 1)
      [void]$bands.Add(@($s, $e))
    }
    return ,@{ bands = $bands; fallback = $true }
  }
  return ,@{ bands = $bands; fallback = $false }
}

$jobs = Get-Content -LiteralPath '${jobsFile.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($j in $jobs) {
  $srcImg = [System.Drawing.Bitmap]::FromFile($j.src)
  try {
    $w = $srcImg.Width; $h = $srcImg.Height
    $bgc = $srcImg.GetPixel(2, 2)
    $br = [int]$bgc.R; $bg = [int]$bgc.G; $bb = [int]$bgc.B

    $rowInk = [TsgSpriteCleaner]::GetRowInk($srcImg, $br, $bg, $bb)
    $rRes = Find-Bands $rowInk 16 5
    Write-Output ("SSHEET|" + [System.IO.Path]::GetFileName($j.src) + "|" + $w + "x" + $h + "|bg=" + $br + "," + $bg + "," + $bb + "|rFallback=" + $rRes.fallback)

    for ($r = 0; $r -lt 5; $r++) {
      $id = $j.ids[$r]
      $ry0 = [Math]::Max(0, $rRes.bands[$r][0] - 6)
      $ry1 = [Math]::Min($h - 1, $rRes.bands[$r][1] + 6)
      $rh = $ry1 - $ry0 + 1

      $colInk = [TsgSpriteCleaner]::GetColInk($srcImg, $ry0, $ry1, $br, $bg, $bb)
      $midLo = [int][Math]::Floor($w * 0.36)
      $midHi = [int][Math]::Ceiling($w * 0.64)
      $bestX = [int][Math]::Floor($w / 2); $minSum = 999999
      for ($x = $midLo; $x -le $midHi; $x++) {
        if ($colInk[$x] -lt $minSum) { $minSum = $colInk[$x]; $bestX = $x }
      }
      if ($minSum -le 1) {
        $gx0 = $bestX; $gx1 = $bestX
        while ($gx0 -gt $midLo -and $colInk[$gx0 - 1] -le 1) { $gx0-- }
        while ($gx1 -lt $midHi -and $colInk[$gx1 + 1] -le 1) { $gx1++ }
        $bestX = [int][Math]::Floor(($gx0 + $gx1) / 2)
      }

      $w0 = $bestX
      $w1 = $w - $bestX
      $c0 = $srcImg.Clone((New-Object System.Drawing.Rectangle(0, $ry0, $w0, $rh)), [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      $c1 = $srcImg.Clone((New-Object System.Drawing.Rectangle($bestX, $ry0, $w1, $rh)), [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      [TsgSpriteCleaner]::CleanAndDespill($c0, $br, $bg, $bb)
      [TsgSpriteCleaner]::CleanAndDespill($c1, $br, $bg, $bb)

      # Build uniform-scale 96x48 RGBA sprite directly into outDir (prevents attack-frame shrink!)
      $strip = [TsgSpriteCleaner]::FitPair48($c0, $c1)
      $c0.Dispose(); $c1.Dispose()

      $stageDst = [System.IO.Path]::Combine($j.stageDir, ($id + '.png'))
      $outDst = [System.IO.Path]::Combine($j.outDir, ($id + '_2f.png'))
      $strip.Save($stageDst, [System.Drawing.Imaging.ImageFormat]::Png)
      $strip.Save($outDst, [System.Drawing.Imaging.ImageFormat]::Png)
      $strip.Dispose()
      Write-Output ("STRIP|" + $id + "|y=" + $ry0 + "-" + $ry1 + "|splitX=" + $bestX + "|minInk=" + $minSum)
    }
  } finally {
    $srcImg.Dispose()
  }
}
`;
  let out = '';
  try {
    out = runPs(ps);
    console.log(out.trim());
  } finally {
    fs.rmSync(jobsFile, { force: true });
  }

  const report = { processed: jobs.length * 5, mode: 'uniform_pair_scale', sprites: [] };
  for (const sh of jobs) {
    for (const id of sh.ids) {
      const p = path.join(outDir, id + '_2f.png');
      const buf = fs.readFileSync(p);
      report.sprites.push({
        id,
        out: p,
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
        colorType: buf[25],
        bytes: buf.length,
      });
    }
  }
  const repPath = path.join(outDir, 'process_sprites_report.json');
  fs.writeFileSync(repPath, JSON.stringify(report, null, 2), 'utf8');
  console.log('process_sprites_uniform DONE', JSON.stringify({ processed: report.sprites.length, report: repPath }));
  return { sliced: report.sprites.length };
}

function normalizeBgs(rawDir, outDir, tw, th, quality) {
  const bgDir = path.join(rawDir, 'bg');
  fs.mkdirSync(outDir, { recursive: true });
  const jobs = [];
  for (const id of BG_IDS) {
    const src = findSheetFile(bgDir, id);
    if (!src) {
      console.warn('SKIP missing bg:', id);
      continue;
    }
    jobs.push({ id, src, dst: path.join(outDir, id + '.jpg') });
  }
  if (!jobs.length) return { processed: 0 };

  const jobsFile = path.join(os.tmpdir(), 'tsg_bg_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');

  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$jobs = Get-Content -LiteralPath '${jobsFile.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]${quality})
$tw = ${tw}; $th = ${th}; $targetRatio = $tw / [double]$th

foreach ($j in $jobs) {
  $src = [System.Drawing.Image]::FromFile($j.src)
  try {
    $sr = $src.Width / [double]$src.Height
    if ($sr -gt $targetRatio) {
      $ch = $src.Height
      $cw = [int][Math]::Round($ch * $targetRatio)
      $sx = [int][Math]::Floor(($src.Width - $cw) / 2)
      $sy = 0
    } else {
      $cw = $src.Width
      $ch = [int][Math]::Round($cw / $targetRatio)
      $sx = 0
      $sy = [int][Math]::Floor(($src.Height - $ch) / 2)
    }
    $bmp = New-Object System.Drawing.Bitmap($tw, $th, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $tw, $th)), (New-Object System.Drawing.Rectangle($sx, $sy, $cw, $ch)), [System.Drawing.GraphicsUnit]::Pixel)
    } finally {
      $g.Dispose()
    }
    $bmp.Save($j.dst, $jpegCodec, $encParams)
    $bmp.Dispose()
    Write-Output ("BG|" + $j.id + "|" + $src.Width + "x" + $src.Height + "->" + $tw + "x" + $th)
  } finally {
    $src.Dispose()
  }
}
`;
  try {
    console.log(runPs(ps).trim());
  } finally {
    fs.rmSync(jobsFile, { force: true });
  }
  return { processed: jobs.length };
}

function sliceArchetypes(rawDir, outDir) {
  const sheetsDir = path.join(rawDir, 'sheets');
  const stageDir = path.join(rawDir, 'archetypes');
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const jobs = [];
  for (const sh of ARCHETYPE_SHEETS) {
    const src = findSheetFile(sheetsDir, sh.file);
    if (!src) {
      console.warn('SKIP missing archetype sheet:', sh.file);
      continue;
    }
    jobs.push({ src, cols: sh.cols, rows: sh.rows, ids: sh.ids, stageDir });
  }
  if (!jobs.length) return { sliced: 0 };

  const jobsFile = path.join(os.tmpdir(), 'tsg_aslice_jobs_' + Date.now() + '.json');
  fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');
  const ps = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$jobs = Get-Content -LiteralPath '${jobsFile.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($j in $jobs) {
  $srcImg = [System.Drawing.Bitmap]::FromFile($j.src)
  try {
    $cw = $srcImg.Width / [double]$j.cols
    $ch = $srcImg.Height / [double]$j.rows
    $idx = 0
    for ($r = 0; $r -lt $j.rows; $r++) {
      for ($c = 0; $c -lt $j.cols; $c++) {
        $id = $j.ids[$idx]
        $side = [int][Math]::Floor([Math]::Min($cw, $ch))
        $cx = [int][Math]::Floor($c * $cw + ($cw - $side) / 2.0)
        $cy = [int][Math]::Floor($r * $ch + ($ch - $side) / 2.0)
        $rect = New-Object System.Drawing.Rectangle($cx, $cy, $side, $side)
        $tile = $srcImg.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $dst = [System.IO.Path]::Combine($j.stageDir, ($id + '.png'))
        $tile.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
        $tile.Dispose()
        $idx++
      }
    }
    Write-Output ("ARCH_TILES_OK|" + [System.IO.Path]::GetFileName($j.src) + "|" + $idx)
  } finally {
    $srcImg.Dispose()
  }
}
`;
  try {
    console.log(runPs(ps).trim());
  } finally {
    fs.rmSync(jobsFile, { force: true });
  }
  const procOut = execFileSync(process.execPath, [
    path.join(ROOT, 'tools', 'process_portraits.js'),
    '--in=' + stageDir,
    '--out=' + outDir,
    '--size=169',
    '--quality=95',
  ], { encoding: 'utf8' });
  console.log(procOut.trim());
  return { sliced: jobs.reduce((s, j) => s + j.ids.length, 0) };
}

function processSinglePortraits(rawDir, outDir) {
  const singlesDir = path.join(rawDir, 'portraits_single');
  const stageDir = path.join(rawDir, 'portraits_single_stage');
  if (!fs.existsSync(singlesDir)) return { processed: 0 };
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });
  let count = 0;
  for (const id of SINGLE_PORTRAIT_IDS) {
    const src = findSheetFile(singlesDir, id);
    if (!src) continue;
    const ext = path.extname(src);
    fs.copyFileSync(src, path.join(stageDir, id + ext));
    count++;
  }
  if (!count) return { processed: 0 };
  const procOut = execFileSync(process.execPath, [
    path.join(ROOT, 'tools', 'process_portraits.js'),
    '--in=' + stageDir,
    '--out=' + outDir,
    '--size=169',
    '--quality=95',
  ], { encoding: 'utf8' });
  console.log(procOut.trim());
  return { processed: count };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const summary = {};
  if (opts.mode === 'all' || opts.mode === 'portraits') {
    summary.portraits = slicePortraits(opts.rawDir, opts.outPortraits, opts.portraitInset);
    summary.singlePortraits = processSinglePortraits(opts.rawDir, opts.outPortraits);
  }
  if (opts.mode === 'all' || opts.mode === 'archetypes') {
    summary.archetypes = sliceArchetypes(opts.rawDir, opts.outArchetypes);
  }
  if (opts.mode === 'all' || opts.mode === 'sprites') {
    summary.sprites = sliceSprites(opts.rawDir, opts.outSprites);
  }
  if (opts.mode === 'all' || opts.mode === 'bg') {
    summary.bg = normalizeBgs(opts.rawDir, opts.outBg, opts.bgWidth, opts.bgHeight, opts.bgQuality);
  }
  console.log('SLICE_DONE', JSON.stringify(summary));
}

main();
