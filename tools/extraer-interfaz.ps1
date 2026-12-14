<#
  Recorta las piezas del kit de interfaz (Assets/recursos_interfaz.jpeg)
  y las guarda como PNG con fondo transparente en assets/ui/.
  Las coordenadas están medidas sobre la hoja a 2576 px de ancho
  y se escalan al tamaño real de la imagen.
  Uso (PowerShell, desde la carpeta rincon-de-la-calma):
    powershell -ExecutionPolicy Bypass -File tools\extraer-interfaz.ps1
#>
$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $PSScriptRoot
$sheet = Join-Path (Split-Path -Parent $root) 'Assets\recursos_interfaz.jpeg'
if (-not (Test-Path $sheet)) { $sheet = Join-Path $root 'assets\ui\recursos_interfaz.jpeg' }
$out   = Join-Path $root 'assets\ui'
New-Item -ItemType Directory -Force $out | Out-Null

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class UiCut {
  static bool IsBg(byte r, byte g, byte b) {
    int max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b));
    int lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum > 214 && (max - min) < 24;
  }

  public static void Cut(Bitmap sheet, Rectangle rect, string file, bool keepBg) {
    Bitmap crop = sheet.Clone(rect, PixelFormat.Format32bppArgb);
    if (keepBg) { crop.Save(file, ImageFormat.Png); crop.Dispose(); return; }
    int w = rect.Width, h = rect.Height;
    BitmapData d = crop.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    int stride = d.Stride;
    byte[] px = new byte[stride * h];
    Marshal.Copy(d.Scan0, px, 0, px.Length);

    bool[] bg = new bool[w * h];
    Stack<int> st = new Stack<int>();
    for (int x = 0; x < w; x++) { st.Push(x); st.Push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { st.Push(y * w); st.Push(y * w + w - 1); }
    while (st.Count > 0) {
      int i = st.Pop();
      if (bg[i]) continue;
      int x = i % w, y = i / w, o = y * stride + x * 4;
      if (!IsBg(px[o + 2], px[o + 1], px[o])) continue;
      bg[i] = true;
      if (x > 0) st.Push(i - 1);
      if (x < w - 1) st.Push(i + 1);
      if (y > 0) st.Push(i - w);
      if (y < h - 1) st.Push(i + w);
    }

    int minX = w, minY = h, maxX = -1, maxY = -1;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int i = y * w + x, o = y * stride + x * 4;
      if (bg[i]) { px[o + 3] = 0; continue; }
      bool edge = false;
      for (int dy = -1; dy <= 1 && !edge; dy++) for (int dx = -1; dx <= 1; dx++) {
        int nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (bg[ny * w + nx]) { edge = true; break; }
      }
      if (edge) {
        int lum = (px[o + 2] * 299 + px[o + 1] * 587 + px[o] * 114) / 1000;
        if (lum > 170) px[o + 3] = (byte)Math.Max(0, Math.Min(255, (int)((250 - lum) * 255.0 / 80.0)));
      }
      if (px[o + 3] > 30) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    Marshal.Copy(px, 0, d.Scan0, px.Length);
    crop.UnlockBits(d);

    int pad = 2;
    Rectangle tr = Rectangle.FromLTRB(Math.Max(0, minX - pad), Math.Max(0, minY - pad), Math.Min(w, maxX + pad + 1), Math.Min(h, maxY + pad + 1));
    Bitmap trimmed = crop.Clone(tr, PixelFormat.Format32bppArgb);
    trimmed.Save(file, ImageFormat.Png);
    trimmed.Dispose(); crop.Dispose();
  }
}
'@

# nombre = x1, y1, x2, y2 (medidas sobre la hoja a 2576 px de ancho)
$parts = [ordered]@{
  'btn-next'      = 92,88,352,352;     'btn-heart'     = 380,88,640,352
  'btn-check'     = 670,88,930,352;    'btn-puzzle'    = 957,88,1218,352
  'pill-trophy'   = 92,388,352,522;    'pill-music'    = 380,388,640,522
  'pill-brush'    = 670,388,930,522;   'pill-star'     = 957,388,1218,522
  'card-sun'      = 1322,88,1600,522;  'card-rain'     = 1618,88,1896,522
  'card-storm'    = 1912,88,2190,522;  'card-star'     = 2207,88,2484,522
  'badge-shield'  = 98,618,312,862;    'badge-ribbon-red' = 362,618,552,870
  'badge-ribbon-gold' = 606,618,798,870; 'badge-paw'   = 222,880,438,1096
  'badge-ring'    = 486,876,678,1092;  'star-face'     = 922,626,1208,902
  'star-yellow-s' = 1244,644,1352,752; 'star-yellow-m' = 1366,636,1494,760
  'star-yellow-l' = 1502,622,1656,768; 'star-orange-s' = 1244,804,1352,912
  'star-orange-m' = 1366,796,1494,928; 'star-pink-l'   = 1502,784,1656,928
  'sparkles'      = 926,944,1190,1090; 'coin'          = 1220,958,1348,1090
  'burst'         = 1512,952,1654,1090
  'cloud-white'   = 1756,622,2006,768; 'cloud-pink'    = 2026,624,2260,768
  'cloud-blue'    = 2280,626,2488,762; 'cloud-purple'  = 1760,786,2004,930
  'cloud-mint'    = 2026,790,2264,930; 'confetti-stars' = 2292,786,2486,938
  'fx-bubbles'    = 1766,960,1892,1090; 'fx-hearts'    = 1904,960,2026,1090
  'fx-confetti'   = 2040,960,2180,1090; 'fx-stars'     = 2190,960,2330,1090
  'fx-wind'       = 2332,960,2488,1090
  'ic-sound'      = 1368,1194,1540,1366; 'ic-home'     = 1558,1194,1730,1366
  'ic-back'       = 1748,1194,1920,1366; 'ic-next'     = 1938,1194,2110,1366
  'ic-settings'   = 2126,1194,2298,1366; 'ic-help'     = 2316,1194,2488,1366
  'bg-day'        = 102,1182,464,1378; 'bg-path'       = 502,1182,864,1378
  'bg-night'      = 902,1182,1264,1378
}

$bmp = [System.Drawing.Bitmap]::FromFile($sheet)
$k = $bmp.Width / 2576.0
foreach ($name in $parts.Keys) {
  $c = $parts[$name]
  $x1 = [int]($c[0] * $k); $y1 = [int]($c[1] * $k); $x2 = [int]($c[2] * $k); $y2 = [int]($c[3] * $k)
  $rect = New-Object System.Drawing.Rectangle $x1, $y1, ($x2 - $x1), ($y2 - $y1)
  [UiCut]::Cut($bmp, $rect, (Join-Path $out "$name.png"), $name.StartsWith('bg-'))
}
$bmp.Dispose()
Write-Host "$($parts.Count) piezas listas en $out"
