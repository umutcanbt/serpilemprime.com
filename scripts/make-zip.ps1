# Blackboard teslim ZIP'ini hazırlar: OgrenciNo_Ad_Soyad.zip
# Kullanım: powershell -ExecutionPolicy Bypass -File scripts\make-zip.ps1 -OgrenciNo 123456789 -AdSoyad Umutcan_Batasul
param(
  [Parameter(Mandatory = $true)][string]$OgrenciNo,
  [Parameter(Mandatory = $true)][string]$AdSoyad
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$name = "${OgrenciNo}_${AdSoyad}.zip"
$out = Join-Path $root $name
$tmp = Join-Path $env:TEMP ("teslim_" + [guid]::NewGuid().ToString('N'))

# Teslimde OLMAMASI gerekenler
$exclude = @('node_modules', '.git', '.env', 'logs', 'uploads', 'iis', '.vscode')

New-Item -ItemType Directory -Path $tmp | Out-Null
Get-ChildItem -Path $root -Force | Where-Object { $exclude -notcontains $_.Name -and $_.Extension -ne '.zip' } | ForEach-Object {
  Copy-Item -Path $_.FullName -Destination $tmp -Recurse -Force
}

if (Test-Path $out) { Remove-Item $out -Force }
Compress-Archive -Path (Join-Path $tmp '*') -DestinationPath $out -CompressionLevel Optimal
Remove-Item $tmp -Recurse -Force

$mb = [math]::Round((Get-Item $out).Length / 1MB, 2)
Write-Host "Hazir: $out ($mb MB)"
if ($mb -gt 500) { Write-Warning 'ZIP 500 MB sinirini asiyor!' }
