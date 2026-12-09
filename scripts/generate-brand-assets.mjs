import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BRAND_DIR = path.join(ROOT, 'branding');
const PNG_DIR = path.join(BRAND_DIR, 'logo', 'png');
const BANNER_DIR = path.join(BRAND_DIR, 'banners');
const SOCIAL_DIR = path.join(BRAND_DIR, 'social');

const LOGO_SIZES = [16, 24, 32, 48, 64, 128, 180, 192, 256, 512, 1024];
const MARK_SIZES = [128, 256, 512, 1024];
const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

function buildIcoBuffer(pngEntries) {
  const count = pngEntries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dirBuffers = [];
  const dataBuffers = [];

  for (const { size, data } of pngEntries) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    dirBuffers.push(entry);
    dataBuffers.push(data);
  }

  return Buffer.concat([header, ...dirBuffers, ...dataBuffers]);
}

function main() {
  if (process.platform !== 'win32') {
    throw new Error('Brand asset generator requires Windows (.NET System.Drawing).');
  }

  fs.mkdirSync(PNG_DIR, { recursive: true });
  fs.mkdirSync(BANNER_DIR, { recursive: true });
  fs.mkdirSync(SOCIAL_DIR, { recursive: true });
  fs.mkdirSync(path.join(ROOT, '.github'), { recursive: true });

  const psScript = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

function New-RoundedRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function Draw-HelixEmblem($g, [float]$x, [float]$y, [float]$size, [bool]$withCard) {
  $s = $size / 64.0
  $state = $g.Save()
  $g.TranslateTransform($x, $y)

  if ($withCard) {
    $rectPath = New-RoundedRect (2 * $s) (2 * $s) (60 * $s) (60 * $s) (15 * $s)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      (New-Object System.Drawing.RectangleF(0, 0, $size, $size)),
      [System.Drawing.Color]::FromArgb(19, 22, 39),
      [System.Drawing.Color]::FromArgb(11, 13, 23),
      45
    )
    $g.FillPath($bgBrush, $rectPath)

    $borderBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      (New-Object System.Drawing.RectangleF(0, 0, $size, $size)),
      [System.Drawing.Color]::FromArgb(56, 189, 248),
      [System.Drawing.Color]::FromArgb(244, 63, 94),
      45
    )
    $borderPen = New-Object System.Drawing.Pen($borderBrush, [Math]::Max(1.0, 2.5 * $s))
    $g.DrawPath($borderPen, $rectPath)

    $borderPen.Dispose(); $borderBrush.Dispose(); $bgBrush.Dispose(); $rectPath.Dispose()
  }

  # Rungs behind strands
  $rungLight = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 226, 232, 240), [Math]::Max(1.0, 2.7 * $s))
  $rungLight.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $rungLight.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  $rungMid = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 129, 140, 248), [Math]::Max(1.0, 2.7 * $s))
  $rungMid.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $rungMid.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  $g.DrawLine($rungLight, 22 * $s, 22 * $s, 42 * $s, 22 * $s)
  $g.DrawLine($rungMid, 24 * $s, 32 * $s, 40 * $s, 32 * $s)
  $g.DrawLine($rungLight, 22 * $s, 42 * $s, 42 * $s, 42 * $s)

  # Cyan strand: M18 16 C18 28 46 36 46 48
  $cyanPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 56, 189, 248), [Math]::Max(1.3, 4.6 * $s))
  $cyanPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $cyanPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawBezier($cyanPen, 18 * $s, 16 * $s, 18 * $s, 28 * $s, 46 * $s, 36 * $s, 46 * $s, 48 * $s)

  # Crimson strand: M46 16 C46 28 18 36 18 48
  $rosePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 244, 63, 94), [Math]::Max(1.3, 4.6 * $s))
  $rosePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $rosePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawBezier($rosePen, 46 * $s, 16 * $s, 46 * $s, 28 * $s, 18 * $s, 36 * $s, 18 * $s, 48 * $s)

  $rungLight.Dispose(); $rungMid.Dispose(); $cyanPen.Dispose(); $rosePen.Dispose()
  $g.Restore($state)
}

function Draw-BrandBackdrop($g, [int]$W, [int]$H) {
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Rectangle(0, 0, $W, $H)),
    [System.Drawing.Color]::FromArgb(9, 11, 18),
    [System.Drawing.Color]::FromArgb(19, 15, 29),
    25
  )
  $g.FillRectangle($bg, 0, 0, $W, $H)
  $bg.Dispose()

  # Ambient crimson & sky radial glows
  $p1 = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p1.AddEllipse(-$W * 0.12, -$H * 0.25, $W * 0.55, $H * 1.15)
  $b1 = New-Object System.Drawing.Drawing2D.PathGradientBrush($p1)
  $b1.CenterColor = [System.Drawing.Color]::FromArgb(46, 244, 63, 94)
  $b1.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 244, 63, 94))
  $g.FillPath($b1, $p1)
  $b1.Dispose(); $p1.Dispose()

  $p2 = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p2.AddEllipse($W * 0.56, -$H * 0.2, $W * 0.56, $H * 1.15)
  $b2 = New-Object System.Drawing.Drawing2D.PathGradientBrush($p2)
  $b2.CenterColor = [System.Drawing.Color]::FromArgb(42, 56, 189, 248)
  $b2.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 56, 189, 248))
  $g.FillPath($b2, $p2)
  $b2.Dispose(); $p2.Dispose()

  # Subtle dot matrix texture
  $step = [Math]::Max(24, [int]($W / 44))
  $dot = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(18, 255, 255, 255))
  for ($gx = $step; $gx -lt $W; $gx += $step) {
    for ($gy = $step; $gy -lt $H; $gy += $step) {
      $g.FillRectangle($dot, $gx, $gy, 1.5, 1.5)
    }
  }
  $dot.Dispose()

  # Top gradient accent bar
  $barH = [Math]::Max(4, [int]($H * 0.008))
  $bar = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Rectangle(0, 0, $W, $barH)),
    [System.Drawing.Color]::FromArgb(56, 189, 248),
    [System.Drawing.Color]::FromArgb(244, 63, 94),
    0
  )
  $g.FillRectangle($bar, 0, 0, $W, $barH)
  $bar.Dispose()
}

function Render-Banner([string]$outPath, [int]$W, [int]$H, [float]$scale, [bool]$centered) {
  $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  Draw-BrandBackdrop $g $W $H

  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(248, 250, 252))
  $rose = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(244, 63, 94))
  $sky = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(56, 189, 248))
  $muted = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(166, 178, 198))
  $sfCenter = New-Object System.Drawing.StringFormat
  $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center
  $sfCenter.LineAlignment = [System.Drawing.StringAlignment]::Center

  $titleFont = New-Object System.Drawing.Font('Segoe UI', (46 * $scale), [System.Drawing.FontStyle]::Bold)
  $subFont = New-Object System.Drawing.Font('Segoe UI', (17 * $scale), [System.Drawing.FontStyle]::Regular)
  $pillFont = New-Object System.Drawing.Font('Segoe UI', (11.5 * $scale), [System.Drawing.FontStyle]::Bold)
  $domainFont = New-Object System.Drawing.Font('Consolas', (13.5 * $scale), [System.Drawing.FontStyle]::Bold)

  if ($centered) {
    # Centered lockup (ideal for GitHub profile banner, Twitter/X, Discord, YouTube safe zone)
    $logoSize = [float](96 * $scale)
    $logoX = ($W - $logoSize) / 2.0
    $logoY = ($H * 0.5) - (102 * $scale)
    Draw-HelixEmblem $g $logoX $logoY $logoSize $true

    $titleY = $logoY + $logoSize + (14 * $scale)
    $g.DrawString('HELIX Origin', $titleFont, $white, [System.Drawing.RectangleF]::new(0, $titleY, $W, (68 * $scale)), $sfCenter)

    $subY = $titleY + (64 * $scale)
    $g.DrawString('Clean, Privacy-First Open-Source Apps & Cross-Platform Tooling', $subFont, $muted, [System.Drawing.RectangleF]::new(($W * 0.08), $subY, ($W * 0.84), (34 * $scale)), $sfCenter)

    $domY = $subY + (38 * $scale)
    $g.DrawString('www.helix-origin.club  •  github.com/HELIX-Origin-Dev', $domainFont, $sky, [System.Drawing.RectangleF]::new(0, $domY, $W, (28 * $scale)), $sfCenter)
  } else {
    # Wide editorial card (GitHub 1280x640 & OG 1200x630 social previews)
    $padX = [float](76 * $scale)
    $logoSize = [float](180 * $scale)
    $logoX = $W - $padX - $logoSize - (36 * $scale)
    $logoY = ($H - $logoSize) / 2.0

    # Soft halo behind right-side emblem
    $halo = New-Object System.Drawing.Drawing2D.GraphicsPath
    $halo.AddEllipse($logoX - (55 * $scale), $logoY - (55 * $scale), $logoSize + (110 * $scale), $logoSize + (110 * $scale))
    $haloBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($halo)
    $haloBrush.CenterColor = [System.Drawing.Color]::FromArgb(55, 129, 140, 248)
    $haloBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 129, 140, 248))
    $g.FillPath($haloBrush, $halo)
    $haloBrush.Dispose(); $halo.Dispose()

    Draw-HelixEmblem $g $logoX $logoY $logoSize $true

    # Left-side editorial typography
    $eyebrowPath = New-RoundedRect $padX (98 * $scale) (214 * $scale) (34 * $scale) (17 * $scale)
    $eyebrowFill = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(36, 244, 63, 94))
    $eyebrowPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(130, 244, 63, 94), 1.3)
    $g.FillPath($eyebrowFill, $eyebrowPath)
    $g.DrawPath($eyebrowPen, $eyebrowPath)
    $eyebrowFill.Dispose(); $eyebrowPen.Dispose(); $eyebrowPath.Dispose()
    $g.DrawString('OPEN-SOURCE ORG', $pillFont, $rose, (New-Object System.Drawing.RectangleF($padX, (98 * $scale), (214 * $scale), (34 * $scale))), $sfCenter)

    $g.DrawString('HELIX', $titleFont, $white, ($padX - 4), (156 * $scale))
    $g.DrawString('Origin', $titleFont, $sky, ($padX - 4), (222 * $scale))

    $nl = [Environment]::NewLine
    $g.DrawString("Clean, privacy-first desktop & mobile" + $nl + "software built for Windows, macOS," + $nl + "Linux, and Android.", $subFont, $muted, (New-Object System.Drawing.RectangleF($padX, (312 * $scale), (640 * $scale), (110 * $scale))))

    # Platform pills
    $pills = @('Windows', 'macOS', 'Linux', 'Android', 'Open Source')
    $pillBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 22, 26, 43))
    $pillBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(85, 148, 163, 184), 1.1)
    $px = $padX
    $py = 446 * $scale
    foreach ($lbl in $pills) {
      $pw = [float](([Math]::Max(86, ($lbl.Length * 11) + 28)) * $scale)
      $pp = New-RoundedRect $px $py $pw (34 * $scale) (10 * $scale)
      $g.FillPath($pillBg, $pp)
      $g.DrawPath($pillBorder, $pp)
      $g.DrawString($lbl, $pillFont, $white, (New-Object System.Drawing.RectangleF($px, $py, $pw, (34 * $scale))), $sfCenter)
      $pp.Dispose()
      $px += ($pw + (10 * $scale))
    }
    $pillBg.Dispose(); $pillBorder.Dispose()

    $g.DrawString('www.helix-origin.club  •  github.com/HELIX-Origin-Dev', $domainFont, $muted, $padX, (532 * $scale))
  }

  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $titleFont.Dispose(); $subFont.Dispose(); $pillFont.Dispose(); $domainFont.Dispose()
  $white.Dispose(); $rose.Dispose(); $sky.Dispose(); $muted.Dispose(); $sfCenter.Dispose()
  $g.Dispose(); $bmp.Dispose()
}

# 1. Logo PNGs (dark rounded card)
foreach ($sz in @(${LOGO_SIZES.join(',')})) {
  $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)
  Draw-HelixEmblem $g 0 0 $sz $true
  $out = Join-Path '${PNG_DIR.replace(/'/g, "''")}' ("helix-origin-{0}x{0}.png" -f $sz)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

# 2. Transparent helix mark PNGs
foreach ($sz in @(${MARK_SIZES.join(',')})) {
  $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)
  Draw-HelixEmblem $g 0 0 $sz $false
  $out = Join-Path '${PNG_DIR.replace(/'/g, "''")}' ("helix-origin-mark-{0}x{0}.png" -f $sz)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

# 3. Circular-safe Square Avatars (512 & 1024)
foreach ($sz in @(512, 1024)) {
  $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  Draw-BrandBackdrop $g $sz $sz
  $pad = $sz * 0.14
  Draw-HelixEmblem $g $pad $pad ($sz - 2 * $pad) $true
  $out = Join-Path '${SOCIAL_DIR.replace(/'/g, "''")}' ("avatar-{0}x{0}.png" -f $sz)
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

# 4. Banners
Render-Banner (Join-Path '${BANNER_DIR.replace(/'/g, "''")}' 'github-profile-banner-1280x320.png') 1280 320 0.85 $true
Render-Banner (Join-Path '${BANNER_DIR.replace(/'/g, "''")}' 'twitter-x-header-1500x500.png') 1500 500 1.05 $true
Render-Banner (Join-Path '${BANNER_DIR.replace(/'/g, "''")}' 'discord-banner-960x540.png') 960 540 0.92 $true
Render-Banner (Join-Path '${BANNER_DIR.replace(/'/g, "''")}' 'youtube-banner-2560x1440.png') 2560 1440 1.35 $true

# 5. Social Previews
Render-Banner (Join-Path '${SOCIAL_DIR.replace(/'/g, "''")}' 'github-social-preview-1280x640.png') 1280 640 1.0 $false
Render-Banner (Join-Path '${SOCIAL_DIR.replace(/'/g, "''")}' 'og-card-1200x630.png') 1200 630 0.95 $false
`;

  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    stdio: 'inherit',
  });

  // Pack multi-resolution Windows/Web favicon .ico
  const icoEntries = ICO_SIZES.map((size) => ({
    size,
    data: fs.readFileSync(path.join(PNG_DIR, `helix-origin-${size}x${size}.png`)),
  }));
  fs.writeFileSync(path.join(BRAND_DIR, 'logo', 'helix-origin.ico'), buildIcoBuffer(icoEntries));

  // Copy GitHub Social Preview to .github/social-preview.png
  fs.copyFileSync(
    path.join(SOCIAL_DIR, 'github-social-preview-1280x640.png'),
    path.join(ROOT, '.github', 'social-preview.png')
  );

  console.log('Generated complete HELIX Origin brand kit under branding/ and .github/social-preview.png');
}

main();
