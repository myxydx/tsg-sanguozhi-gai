'use strict';

/**
 * Task 16.1 · 109 项预览资产全量离线像素质检与 Contact Sheet 数据导出器
 * 零外部依赖（Node.js + Windows PowerShell System.Drawing.Bitmap 单批执行）
 * 严格只读 preview/output/，绝不修改任何资产或覆盖正式 assets/
 * 产出：
 *   - tests/reports/preview_asset_qa.json
 *   - preview/contact_sheet_data.js
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_OUT = path.join(ROOT, 'preview', 'output');

function getJpegInfo(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let width = 0;
  let height = 0;
  let components = 0;
  let hasAdobeCmyk = false;
  let hasIcc = false;
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      height = buf.readUInt16BE(i + 5);
      width = buf.readUInt16BE(i + 7);
      components = buf[i + 9];
    } else if (marker === 0xee && len >= 14) {
      // Adobe APP14 transform: 0=CMYK/RGB, 2=YCCK
      const tag = buf.slice(i + 4, i + 9).toString('ascii');
      if (tag === 'Adobe') {
        const transform = buf[i + 15];
        if (transform === 2) hasAdobeCmyk = true;
      }
    } else if (marker === 0xe2 && len >= 16) {
      const iccTag = buf.slice(i + 4, i + 15).toString('ascii');
      if (iccTag.startsWith('ICC_PROFILE')) hasIcc = true;
    }
    i += 2 + len;
  }
  return { width, height, components, hasAdobeCmyk, hasIcc, format: 'jpeg' };
}

function getPngInfo(buf) {
  if (!buf || buf.length < 26) return null;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.slice(0, 8).equals(sig)) return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  let hasSrgb = false;
  let i = 8;
  while (i + 8 <= buf.length) {
    const chunkLen = buf.readUInt32BE(i);
    const chunkType = buf.slice(i + 4, i + 8).toString('ascii');
    if (chunkType === 'sRGB') hasSrgb = true;
    if (chunkType === 'IDAT' || chunkType === 'IEND') break;
    i += 12 + chunkLen;
  }
  return { width, height, bitDepth, colorType, hasSrgb, format: 'png' };
}

function collectFiles() {
  const specs = [
    { category: 'portraits', dir: path.join(PREVIEW_OUT, 'portraits'), ext: '.jpg', suffix: null, relPrefix: 'output/portraits' },
    { category: 'archetypes', dir: path.join(PREVIEW_OUT, 'portraits', 'archetypes'), ext: '.jpg', suffix: null, relPrefix: 'output/portraits/archetypes' },
    { category: 'battle2f', dir: path.join(PREVIEW_OUT, 'battle'), ext: '.png', suffix: '_2f.png', relPrefix: 'output/battle' },
    { category: 'bg', dir: path.join(PREVIEW_OUT, 'bg'), ext: '.jpg', suffix: null, relPrefix: 'output/bg' },
  ];
  const items = [];
  for (const sp of specs) {
    if (!fs.existsSync(sp.dir)) continue;
    const files = fs.readdirSync(sp.dir)
      .filter((f) => {
        const lower = f.toLowerCase();
        if (!lower.endsWith(sp.ext)) return false;
        if (sp.suffix && !lower.endsWith(sp.suffix)) return false;
        return fs.statSync(path.join(sp.dir, f)).isFile();
      })
      .sort();
    for (const f of files) {
      const fullPath = path.join(sp.dir, f);
      const st = fs.statSync(fullPath);
      items.push({
        category: sp.category,
        id: path.basename(f, sp.ext).toLowerCase(),
        file: f,
        relFromPreview: `${sp.relPrefix}/${f}`,
        relFromRoot: `preview/${sp.relPrefix}/${f}`,
        fullPath,
        bytes: st.size,
      });
    }
  }
  return items;
}

function runBatchPixelInspect(items) {
  const payloadPath = path.join(ROOT, 'tests', 'reports', '_qa_input_tmp.json');
  const outPath = path.join(ROOT, 'tests', 'reports', '_qa_pixels_tmp.json');
  fs.mkdirSync(path.dirname(payloadPath), { recursive: true });
  fs.writeFileSync(payloadPath, JSON.stringify(items.map((it) => ({
    category: it.category,
    id: it.id,
    fullPath: it.fullPath,
  })), null, 2), 'utf8');

  const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$items = Get-Content -LiteralPath '${payloadPath.replace(/'/g, "''")}' -Raw -Encoding UTF8 | ConvertFrom-Json
$results = @()

foreach ($it in $items) {
  $bmp = New-Object System.Drawing.Bitmap($it.fullPath)
  try {
    $w = $bmp.Width
    $h = $bmp.Height
    $pf = $bmp.PixelFormat.ToString()
    $row = [ordered]@{
      id = $it.id
      category = $it.category
      width = $w
      height = $h
      pixelFormat = $pf
    }

    if ($it.category -eq 'portraits' -or $it.category -eq 'archetypes') {
      $borderSum = 0.0
      $borderCount = 0
      $brightBorder = 0
      $goldBorder = 0
      $meanSum = 0.0
      $meanCount = 0
      for ($y = 0; $y -lt $h; $y++) {
        for ($x = 0; $x -lt $w; $x++) {
          $c = $bmp.GetPixel($x, $y)
          $luma = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
          if (($x % 2 -eq 0) -and ($y % 2 -eq 0)) {
            $meanSum += $luma
            $meanCount++
          }
          if ($x -lt 4 -or $x -ge ($w - 4) -or $y -lt 4 -or $y -ge ($h - 4)) {
            $borderSum += $luma
            $borderCount++
            $isGold = ($c.R -gt 140 -and $c.G -gt 110 -and $c.B -lt 95)
            if ($luma -gt 120 -or $isGold) { $brightBorder++ }
            if ($isGold) { $goldBorder++ }
          }
        }
      }
      $row['borderLuma'] = [Math]::Round($borderSum / [Math]::Max(1, $borderCount), 2)
      $row['brightBorderRatio'] = [Math]::Round($brightBorder / [Math]::Max(1, $borderCount), 4)
      $row['goldBorderRatio'] = [Math]::Round($goldBorder / [Math]::Max(1, $borderCount), 4)
      $row['meanLuma'] = [Math]::Round($meanSum / [Math]::Max(1, $meanCount), 2)
    } elseif ($it.category -eq 'battle2f') {
      $magentaLeak = 0
      $half = [Math]::Floor($w / 2)
      $frames = @()
      for ($fi = 0; $fi -lt 2; $fi++) {
        $x0 = $fi * $half
        $x1 = $x0 + $half - 1
        $cnt = 0
        $sumX = 0.0
        $sumY = 0.0
        $minX = $half
        $maxX = -1
        $minY = $h
        $maxY = -1
        for ($y = 0; $y -lt $h; $y++) {
          for ($x = $x0; $x -le $x1; $x++) {
            $c = $bmp.GetPixel($x, $y)
            if ($c.A -gt 16) {
              if ($c.R -ge 200 -and $c.G -le 85 -and $c.B -ge 200 -and ($c.R - $c.G) -ge 120 -and ($c.B - $c.G) -ge 120) {
                $magentaLeak++
              }
              $lx = $x - $x0
              $cnt++
              $sumX += $lx
              $sumY += $y
              if ($lx -lt $minX) { $minX = $lx }
              if ($lx -gt $maxX) { $maxX = $lx }
              if ($y -lt $minY) { $minY = $y }
              if ($y -gt $maxY) { $maxY = $y }
            }
          }
        }
        $cx = if ($cnt -gt 0) { [Math]::Round($sumX / $cnt, 2) } else { 0 }
        $cy = if ($cnt -gt 0) { [Math]::Round($sumY / $cnt, 2) } else { 0 }
        $frames += [ordered]@{
          opaqueCount = $cnt
          cx = $cx
          cy = $cy
          minX = if ($cnt -gt 0) { $minX } else { -1 }
          maxX = $maxX
          minY = if ($cnt -gt 0) { $minY } else { -1 }
          maxY = $maxY
        }
      }
      $row['magentaLeakPixels'] = $magentaLeak
      $row['frame0'] = $frames[0]
      $row['frame1'] = $frames[1]
      $row['dx'] = [Math]::Round([Math]::Abs($frames[1].cx - $frames[0].cx), 2)
      $row['dy'] = [Math]::Round([Math]::Abs($frames[1].cy - $frames[0].cy), 2)
      $row['bottomDiff'] = [Math]::Abs($frames[1].maxY - $frames[0].maxY)
    } elseif ($it.category -eq 'bg') {
      $meanSum = 0.0
      $meanCount = 0
      for ($y = 0; $y -lt $h; $y += 12) {
        for ($x = 0; $x -lt $w; $x += 12) {
          $c = $bmp.GetPixel($x, $y)
          $meanSum += (0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B)
          $meanCount++
        }
      }
      $row['meanLuma'] = [Math]::Round($meanSum / [Math]::Max(1, $meanCount), 2)
    }
    $results += [pscustomobject]$row
  } finally {
    $bmp.Dispose()
  }
}

$json = $results | ConvertTo-Json -Depth 6
[System.IO.File]::WriteAllText('${outPath.replace(/'/g, "''")}', $json, (New-Object System.Text.UTF8Encoding($false)))
`;

  try {
    execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 20 * 1024 * 1024,
    });
    const raw = fs.readFileSync(outPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [parsed];
  } finally {
    if (fs.existsSync(payloadPath)) fs.unlinkSync(payloadPath);
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
  }
}

function evaluateAsset(item, headerInfo, px) {
  const errors = [];
  const warnings = [];
  const sizeKb = Math.round((item.bytes / 1024) * 100) / 100;
  const pf = px.pixelFormat || '';
  const validPf = pf === 'Format24bppRgb' || pf === 'Format32bppArgb' || pf === 'Format32bppPArgb';
  if (!validPf) errors.push(`unexpected_pixel_format:${pf}`);

  if (item.category === 'portraits' || item.category === 'archetypes') {
    if (!headerInfo || headerInfo.format !== 'jpeg') errors.push('not_jpeg');
    else {
      if (headerInfo.width !== 169 || headerInfo.height !== 169) errors.push(`bad_dim:${headerInfo.width}x${headerInfo.height}`);
      if (headerInfo.hasAdobeCmyk || headerInfo.components === 4) errors.push('non_srgb_cmyk');
    }
    if (px.width !== 169 || px.height !== 169) errors.push(`bmp_bad_dim:${px.width}x${px.height}`);
    if (item.bytes < 2048 || item.bytes > 81920) warnings.push(`size_anomaly:${sizeKb}KB`);
    if (px.borderLuma > 85) warnings.push(`border_luma_high:${px.borderLuma}`);
    if (px.brightBorderRatio > 0.35) warnings.push(`bright_border_ratio:${px.brightBorderRatio}`);
    if (px.meanLuma < 12) warnings.push(`mean_luma_low:${px.meanLuma}`);
  } else if (item.category === 'battle2f') {
    if (!headerInfo || headerInfo.format !== 'png') errors.push('not_png');
    else {
      if (headerInfo.width !== 96 || headerInfo.height !== 48) errors.push(`bad_dim:${headerInfo.width}x${headerInfo.height}`);
      if (headerInfo.colorType !== 6) errors.push(`not_rgba_png:colorType=${headerInfo.colorType}`);
    }
    if (px.width !== 96 || px.height !== 48) errors.push(`bmp_bad_dim:${px.width}x${px.height}`);
    if (item.bytes < 600 || item.bytes > 30720) warnings.push(`size_anomaly:${sizeKb}KB`);
    if (px.magentaLeakPixels > 15) errors.push(`magenta_leak_severe:${px.magentaLeakPixels}`);
    else if (px.magentaLeakPixels > 0) warnings.push(`magenta_leak:${px.magentaLeakPixels}`);
    if (px.frame0.opaqueCount < 40) warnings.push(`frame0_sparse:${px.frame0.opaqueCount}`);
    if (px.frame1.opaqueCount < 40) warnings.push(`frame1_sparse:${px.frame1.opaqueCount}`);
    if (px.bottomDiff > 6) warnings.push(`bottom_diff:${px.bottomDiff}`);
    if (px.dy > 7) warnings.push(`centroid_dy:${px.dy}`);
    if (px.dx > 10) warnings.push(`centroid_dx:${px.dx}`);
  } else if (item.category === 'bg') {
    if (!headerInfo || headerInfo.format !== 'jpeg') errors.push('not_jpeg');
    else {
      if (headerInfo.width !== 1440 || headerInfo.height !== 960) errors.push(`bad_dim:${headerInfo.width}x${headerInfo.height}`);
      if (headerInfo.hasAdobeCmyk || headerInfo.components === 4) errors.push('non_srgb_cmyk');
    }
    if (px.width !== 1440 || px.height !== 960) errors.push(`bmp_bad_dim:${px.width}x${px.height}`);
    if (item.bytes < 30720 || item.bytes > 1536000) warnings.push(`size_anomaly:${sizeKb}KB`);
    if (px.meanLuma < 8) warnings.push(`mean_luma_low:${px.meanLuma}`);
  }

  const status = errors.length > 0 ? 'ERROR' : (warnings.length > 0 ? 'REVIEW' : 'PASS');
  return {
    id: item.id,
    category: item.category,
    file: item.file,
    relFromPreview: item.relFromPreview,
    relFromRoot: item.relFromRoot,
    width: px.width,
    height: px.height,
    bytes: item.bytes,
    sizeKb,
    format: headerInfo ? headerInfo.format : 'unknown',
    colorSpace: (headerInfo && (headerInfo.hasAdobeCmyk || headerInfo.components === 4)) ? 'CMYK' : 'sRGB',
    pixelFormat: pf,
    colorType: headerInfo && headerInfo.colorType !== undefined ? headerInfo.colorType : null,
    status,
    needsReview: status !== 'PASS',
    errors,
    warnings,
    metrics: Object.assign({}, px),
  };
}

function main() {
  const items = collectFiles();
  const pxList = runBatchPixelInspect(items);
  const pxMap = new Map(pxList.map((p) => [`${p.category}:${p.id}`, p]));

  const evaluated = items.map((item) => {
    const buf = fs.readFileSync(item.fullPath);
    const header = item.file.toLowerCase().endsWith('.png') ? getPngInfo(buf) : getJpegInfo(buf);
    const px = pxMap.get(`${item.category}:${item.id}`);
    if (!px) throw new Error(`Missing pixel inspect result for ${item.category}:${item.id}`);
    return evaluateAsset(item, header, px);
  });

  const counts = {
    portraits: evaluated.filter((x) => x.category === 'portraits').length,
    archetypes: evaluated.filter((x) => x.category === 'archetypes').length,
    battle2f: evaluated.filter((x) => x.category === 'battle2f').length,
    bg: evaluated.filter((x) => x.category === 'bg').length,
  };
  const passCount = evaluated.filter((x) => x.status === 'PASS').length;
  const reviewCount = evaluated.filter((x) => x.status === 'REVIEW').length;
  const errorCount = evaluated.filter((x) => x.status === 'ERROR').length;
  const reviewItems = evaluated.filter((x) => x.needsReview).map((x) => ({
    id: x.id,
    category: x.category,
    relFromRoot: x.relFromRoot,
    status: x.status,
    errors: x.errors,
    warnings: x.warnings,
  }));

  const report = {
    generatedAt: new Date().toISOString(),
    readOnly: true,
    totalChecked: evaluated.length,
    counts,
    passCount,
    reviewCount,
    errorCount,
    reviewItems,
    items: evaluated,
  };

  const reportPath = path.join(ROOT, 'tests', 'reports', 'preview_asset_qa.json');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

  const dataJsPath = path.join(ROOT, 'preview', 'contact_sheet_data.js');
  const dataJs = [
    '// Auto-generated by tools/qa_preview_assets.js (zero-dependency, file:// safe)',
    'window.TSG_CONTACT_SHEET_DATA = ' + JSON.stringify(report, null, 2) + ';',
    '',
  ].join('\n');
  fs.writeFileSync(dataJsPath, dataJs, 'utf8');

  console.log('PREVIEW_ASSET_QA_DONE', JSON.stringify({
    totalChecked: report.totalChecked,
    counts: report.counts,
    passCount: report.passCount,
    reviewCount: report.reviewCount,
    errorCount: report.errorCount,
    reportPath,
    dataJsPath,
  }));

  if (errorCount > 0) {
    process.exitCode = 1;
  }
}

main();
