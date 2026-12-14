param([string]$Root, [int]$Port = 5173)
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $Root on http://localhost:$Port/"
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.json'='application/json'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.mp3'='audio/mpeg'; '.wav'='audio/wav'; '.mp4'='video/mp4' }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
  if ($path -eq '') { $path = 'index.html' }
  $file = Join-Path $Root $path
  $full = [System.IO.Path]::GetFullPath($file)
  if ($full.StartsWith([System.IO.Path]::GetFullPath($Root)) -and (Test-Path $full -PathType Leaf)) {
    $bytes = [System.IO.File]::ReadAllBytes($full)
    $ext = [System.IO.Path]::GetExtension($full).ToLower()
    $ctx.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
    $ctx.Response.Headers.Add('Cache-Control', 'no-store')
    # Rangos (206): el navegador los pide para saltar dentro de un audio
    $ctx.Response.Headers.Add('Accept-Ranges', 'bytes')
    $start = 0; $end = $bytes.Length - 1
    $range = $ctx.Request.Headers['Range']
    if ($range -match '^bytes=(\d*)-(\d*)$') {
      if ($matches[1] -ne '') { $start = [int64]$matches[1] }
      if ($matches[2] -ne '') { $end = [Math]::Min([int64]$matches[2], $bytes.Length - 1) }
      elseif ($matches[1] -eq '') { $start = [Math]::Max(0, $bytes.Length - [int64]$matches[2]) }
      $ctx.Response.StatusCode = 206
      $ctx.Response.Headers.Add('Content-Range', "bytes $start-$end/$($bytes.Length)")
    }
    $len = $end - $start + 1
    $ctx.Response.ContentLength64 = $len
    try { $ctx.Response.OutputStream.Write($bytes, [int]$start, [int]$len) } catch { }
  } else { $ctx.Response.StatusCode = 404 }
  $ctx.Response.Close()
}
