<#
  Prepara los recursos ilustrados de la segunda tanda:
  - ../Assets/Escenarios/*.jpeg  -> fondos (assets/fondos) y escenas del juego (assets/escenas),
                                 reducidos y comprimidos para que la app cargue rápido.
  - ../Assets/Recursos/iconos.jpeg, tamaños.jpeg, expresiones.jpeg -> piezas PNG sin fondo en assets/ui.
  - ../Assets/Recursos/icono_app.jpeg -> íconos de la app en assets/icons.
  Las coordenadas de recorte están medidas sobre las hojas a 2576 px de ancho
  y se escalan al tamaño real de cada imagen.
  Uso (PowerShell, desde la carpeta rincon-de-la-calma):
    powershell -ExecutionPolicy Bypass -File tools\extraer-recursos.ps1
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$src  = Join-Path $root 'assets'
foreach ($d in 'fondos', 'escenas', 'ui', 'icons') { New-Item -ItemType Directory -Force (Join-Path $src $d) | Out-Null }

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class RecursoCut {
  static bool IsBg(byte r, byte g, byte b) {
    int max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b));
    int lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum > 205 && (max - min) < 26;
  }

  static Bitmap Scale(Image src, int w, int h) {
    Bitmap b = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    using (Graphics g = Graphics.FromImage(b)) {
      g.InterpolationMode = InterpolationMode.HighQualityBicubic;
      g.PixelOffsetMode = PixelOffsetMode.HighQuality;
      g.CompositingQuality = CompositingQuality.HighQuality;
      g.DrawImage(src, 0, 0, w, h);
    }
    return b;
  }

  // Reduce una ilustración completa y la guarda como JPEG
  public static void Jpeg(string file, string outFile, int maxW, int maxH, long quality) {
    using (Image src = Image.FromFile(file)) {
      double k = Math.Min(1.0, Math.Min((double)maxW / src.Width, (double)maxH / src.Height));
      using (Bitmap b = Scale(src, (int)Math.Round(src.Width * k), (int)Math.Round(src.Height * k))) {
        ImageCodecInfo codec = null;
        foreach (ImageCodecInfo c in ImageCodecInfo.GetImageEncoders()) if (c.MimeType == "image/jpeg") codec = c;
        EncoderParameters p = new EncoderParameters(1);
        p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, quality);
        b.Save(outFile, codec, p);
      }
    }
  }

  // Reduce una imagen y la guarda como PNG (íconos de la app)
  public static void Png(string file, string outFile, int size) {
    using (Image src = Image.FromFile(file))
    using (Bitmap b = Scale(src, size, size)) b.Save(outFile, ImageFormat.Png);
  }

  // Recorta una pieza, quita el fondo claro desde los bordes y la reduce a maxSide
  public static void Cut(Bitmap sheet, Rectangle rect, string file, int maxSide) {
    rect.Intersect(new Rectangle(0, 0, sheet.Width, sheet.Height));
    Bitmap crop = sheet.Clone(rect, PixelFormat.Format32bppArgb);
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
        if (lum > 170) px[o + 3] = (byte)Math.Max(0, Math.Min(255, (int)((245 - lum) * 255.0 / 75.0)));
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
    using (Bitmap trimmed = crop.Clone(tr, PixelFormat.Format32bppArgb)) {
      double k = Math.Min(1.0, (double)maxSide / Math.Max(tr.Width, tr.Height));
      using (Bitmap outB = Scale(trimmed, (int)Math.Round(tr.Width * k), (int)Math.Round(tr.Height * k))) outB.Save(file, ImageFormat.Png);
    }
    crop.Dispose();
  }
}
'@

# ---------- Fondos y escenas ----------
# Los originales viven fuera de la app, en la carpeta Assets del proyecto
$orig = Join-Path (Split-Path -Parent $root) 'Assets'
if (-not (Test-Path (Join-Path $orig 'Escenarios'))) { $orig = $src }
$esc = Join-Path $orig 'Escenarios'
$fondos = [ordered]@{ 'dia' = 'dia'; 'tarde' = 'tarde'; 'noche' = 'noche' }
foreach ($k in $fondos.Keys) {
  [RecursoCut]::Jpeg((Join-Path $esc "$k.jpeg"), (Join-Path $src "fondos\$k.jpg"), 1920, 1080, 80)
  [RecursoCut]::Jpeg((Join-Path $esc "cel_$k.jpeg"), (Join-Path $src "fondos\$k-cel.jpg"), 1080, 1920, 80)
}
$escenas = [ordered]@{
  'bienvenida' = 'escenario 1'; 'carrera' = 'escenario 2'; 'perro' = 'escenario 3'; 'dibujo' = 'escenario 4'
  'trueno' = 'escenario 5'; 'regalo' = 'escenario 6'; 'leche' = 'escenario 7'; 'lluvia' = 'escenario 8'
  'cosecha' = 'escenario 9'; 'golosa' = 'escenario 10'; 'oscuro' = 'escenario 11'
}
foreach ($k in $escenas.Keys) {
  [RecursoCut]::Jpeg((Join-Path $esc "$($escenas[$k]).jpeg"), (Join-Path $src "escenas\$k.jpg"), 1100, 1100, 80)
}

# ---------- Piezas recortadas ----------
function Cut-Sheet($file, $parts, $maxSide) {
  $bmp = [System.Drawing.Bitmap]::FromFile($file)
  $k = $bmp.Width / 2576.0
  foreach ($name in $parts.Keys) {
    $c = $parts[$name]
    $x1 = [int]($c[0] * $k); $y1 = [int]($c[1] * $k); $x2 = [int]($c[2] * $k); $y2 = [int]($c[3] * $k)
    $rect = New-Object System.Drawing.Rectangle $x1, $y1, ($x2 - $x1), ($y2 - $y1)
    [RecursoCut]::Cut($bmp, $rect, (Join-Path $src "ui\$name.png"), $maxSide)
  }
  $bmp.Dispose()
}
$rec = Join-Path $orig 'Recursos'
# Cuadrícula 4×2 de las hojas de íconos y expresiones (centros en x: 382, 985, 1590, 2195)
function Grid($names) {
  $cx = 382, 985, 1590, 2195; $rows = @(@(140, 690), @(760, 1310))
  $o = [ordered]@{}
  for ($i = 0; $i -lt $names.Count; $i++) {
    $c = $cx[$i % 4]; $r = $rows[[math]::Floor($i / 4)]
    $o[$names[$i]] = @(($c - 280), $r[0], ($c + 280), $r[1])
  }
  return $o
}
Cut-Sheet (Join-Path $rec 'iconos.jpeg') (Grid @('ic-play', 'ic-pause', 'ic-restart', 'ic-lock', 'ic-keypad', 'ic-wind', 'ic-heart-check', 'ic-house')) 170
Cut-Sheet (Join-Path $rec 'expresiones.jpeg') (Grid @('face-alegria', 'face-tristeza', 'face-enojo', 'face-miedo', 'face-sorpresa', 'face-asco', 'face-calma')) 170
# (la hoja de tamaños se busca con comodín para evitar problemas con la ñ del nombre)
Cut-Sheet ((Get-ChildItem $rec -Filter 'tama*.jpeg' | Select-Object -First 1).FullName) ([ordered]@{
  'size-1' = 105, 550, 450, 900;  'size-2' = 485, 525, 875, 925;  'size-3' = 905, 500, 1345, 950
  'size-4' = 1380, 465, 1885, 985; 'size-5' = 1915, 440, 2475, 1010 }) 170

# ---------- Ícono de la app ----------
$app = Join-Path $rec 'icono_app.jpeg'
[RecursoCut]::Png($app, (Join-Path $src 'icons\app-512.png'), 512)
[RecursoCut]::Png($app, (Join-Path $src 'icons\app-180.png'), 180)
[RecursoCut]::Png($app, (Join-Path $src 'icons\app-64.png'), 64)

Write-Host 'Recursos listos: fondos, escenas, iconos, tamanos, caritas e icono de la app.'
