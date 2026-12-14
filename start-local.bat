@echo off
chcp 65001 >nul
title 奶蛙圣诞树 · 本地预览启动器

where node >nul 2>nul
if %errorlevel%==0 (
  echo 检测到 Node.js，正在启动全栈多人共享服务...
  start "" http://localhost:3000/
  node "%~dp0server.js"
  goto :eof
)

echo 未检测到 Node.js，将使用 Windows 内置 PowerShell 启动本地预览服务...
start "" http://localhost:8787/
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$root = '%~dp0'.TrimEnd('\'); $l = New-Object System.Net.HttpListener; $l.Prefixes.Add('http://localhost:8787/'); $l.Start(); Write-Host '奶蛙圣诞树本地预览已启动: http://localhost:8787/ (关闭此窗口即可停止)' -ForegroundColor Green; $m = @{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.svg'='image/svg+xml';'.png'='image/png';'.jpg'='image/jpeg';'.webp'='image/webp'}; while($l.IsListening){ $c=$l.GetContext(); $p=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath); if($p -eq '/' -or $p -eq ''){$p='/index.html'}; $f=Join-Path $root $p.TrimStart('/').Replace('/','\'); if((Test-Path $f -PathType Leaf) -and $f.StartsWith($root)){ $e=[IO.Path]::GetExtension($f).ToLower(); $c.Response.ContentType=if($m.ContainsKey($e)){$m[$e]}else{'application/octet-stream'}; $b=[IO.File]::ReadAllBytes($f); $c.Response.ContentLength64=$b.Length; $c.Response.OutputStream.Write($b,0,$b.Length) } else { $c.Response.StatusCode=404 }; $c.Response.OutputStream.Close() }"
