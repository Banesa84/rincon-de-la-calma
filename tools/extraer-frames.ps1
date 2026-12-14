<#
  Extrae los frames de la mascota desde las hojas de personaje.
  - Recorta cada cuadro de la cuadrícula.
  - Quita el fondo blanco y la sombra (relleno desde los bordes),
    sin tocar el blanco de los ojos ni la barriga.
  - Alinea todos los frames: misma altura, pies en la misma línea
    y cuerpo centrado, para poder intercambiarlos sin saltos.
  Uso (PowerShell, desde la carpeta rincon-de-la-calma):
    powershell -ExecutionPolicy Bypass -File tools\extraer-frames.ps1
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
# Las hojas originales viven fuera de la app, en Assets/mascota del proyecto
$src  = Join-Path (Split-Path -Parent $root) 'Assets\mascota'
if (-not (Test-Path $src)) { $src = Join-Path $root 'assets\mascota' }
$out  = Join-Path $root 'assets\mascota\frames'
New-Item -ItemType Directory -Force $out | Out-Null

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class FrameTool {
  static bool IsBg(byte r, byte g, byte b) {
    int max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b));
    int lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum > 196 && (max - min) < 42;
  }

  public static void Extract(Bitmap sheet, Rectangle cell, string file, int W, int H, int charH, int pad) {
    int w = cell.Width, h = cell.Height;
    Bitmap crop = sheet.Clone(cell, PixelFormat.Format32bppArgb);
    BitmapData d = crop.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    int stride = d.Stride;
    byte[] px = new byte[stride * h];
    Marshal.Copy(d.Scan0, px, 0, px.Length);

    // Si la hoja ya trae transparencia (PNG), se usa tal cual
    bool alphaSrc = px[3] < 16;

    // 1. Relleno desde los bordes: fondo conectado = transparente
    bool[] bg = new bool[w * h];
    Stack<int> st = new Stack<int>();
    for (int x = 0; x < w; x++) { st.Push(x); st.Push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { st.Push(y * w); st.Push(y * w + w - 1); }
    while (st.Count > 0) {
      int i = st.Pop();
      if (bg[i]) continue;
      int x = i % w, y = i / w, o = y * stride + x * 4;
      if (alphaSrc ? px[o + 3] >= 16 : !IsBg(px[o + 2], px[o + 1], px[o])) continue;
      bg[i] = true;
      if (x > 0) st.Push(i - 1);
      if (x < w - 1) st.Push(i + 1);
      if (y > 0) st.Push(i - w);
      if (y < h - 1) st.Push(i + w);
    }

    // 2. Borde suave: píxeles claros pegados al fondo se vuelven semitransparentes
    long sx = 0, cnt = 0; int minX = w, minY = h, maxX = -1, maxY = -1;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int i = y * w + x, o = y * stride + x * 4;
      if (bg[i]) { px[o + 3] = 0; continue; }
      bool edge = false;
      if (!alphaSrc) for (int dy = -2; dy <= 2 && !edge; dy++) for (int dx = -2; dx <= 2; dx++) {
        int nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (bg[ny * w + nx]) { edge = true; break; }
      }
      if (edge) {
        int lum = (px[o + 2] * 299 + px[o + 1] * 587 + px[o] * 114) / 1000;
        if (lum > 150) {
          int a = (int)((255 - lum) * 255.0 / 105.0);
          px[o + 3] = (byte)Math.Max(0, Math.Min(255, a));
        }
      }
      if (px[o + 3] > 40) {
        sx += x; cnt++;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    Marshal.Copy(px, 0, d.Scan0, px.Length);
    crop.UnlockBits(d);

    // 3. Escalar a la misma altura y alinear pies y centro del cuerpo
    double cx = (double)sx / cnt;
    double s = (double)charH / (maxY - minY + 1);
    Bitmap outBmp = new Bitmap(W, H, PixelFormat.Format32bppArgb);
    using (Graphics gr = Graphics.FromImage(outBmp)) {
      gr.Clear(Color.Transparent);
      gr.InterpolationMode = InterpolationMode.HighQualityBicubic;
      gr.PixelOffsetMode = PixelOffsetMode.HighQuality;
      gr.CompositingQuality = CompositingQuality.HighQuality;
      float dx = (float)(W / 2.0 - (cx - minX) * s);
      float dy = (float)(H - pad - charH);
      RectangleF dst = new RectangleF(dx, dy, (float)((maxX - minX + 1) * s), (float)charH);
      RectangleF srcR = new RectangleF(minX, minY, maxX - minX + 1, maxY - minY + 1);
      gr.DrawImage(crop, dst, srcR, GraphicsUnit.Pixel);
    }
    outBmp.Save(file, ImageFormat.Png);
    outBmp.Dispose(); crop.Dispose();
  }
}
'@

# Cuadrícula de cada hoja y nombre de cada cuadro (fila por fila)
$sheets = @(
  @{ file = 'mascota.jpeg';   cols = 4; rows = 2; names = @('idle-1','thinking','idle-2','hello','sad-1','angry-1','scared-1','surprised-1') },
  @{ file = 'emociones.jpeg'; cols = 3; rows = 2; names = @('happy','sad-2','angry-2','scared-2','surprised-2','disgusted') },
  @{ file = 'frames.jpeg';    cols = 4; rows = 2; names = @('happy-closed','breath-in','breath-out','calm','thinking-2','disgusted-2','jump','talking') },
  @{ file = 'animaciones extra.png'; cols = 6; rows = 1; names = @('blink-1','blink-2','blink-3','blink-4','blink-5','blink-6') }
)

foreach ($s in $sheets) {
  $bmp = [System.Drawing.Bitmap]::FromFile((Join-Path $src $s.file))
  $cw = [math]::Floor($bmp.Width / $s.cols); $ch = [math]::Floor($bmp.Height / $s.rows)
  for ($r = 0; $r -lt $s.rows; $r++) {
    for ($c = 0; $c -lt $s.cols; $c++) {
      $name = $s.names[$r * $s.cols + $c]
      $rect = New-Object System.Drawing.Rectangle ($c * $cw), ($r * $ch), $cw, $ch
      [FrameTool]::Extract($bmp, $rect, (Join-Path $out "$name.png"), 448, 480, 448, 11)
      Write-Host "  $name.png"
    }
  }
  $bmp.Dispose()
}
Write-Host "Frames listos en $out"
