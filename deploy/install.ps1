# serpilemprime.com sunucu kurulumu (Windows Server + IIS). Yönetici PowerShell'de çalıştırın.
# 1) Node uygulamasını SYSTEM hesabıyla açılışta başlayan zamanlanmış görev olarak kurar
# 2) IIS'te serpilemprime.com sitesini (ters vekil) oluşturur
# Diğer IIS sitelerine dokunmaz.
param(
  [string]$AppDir = (Split-Path -Parent $PSScriptRoot),  # varsayılan: bu betiğin bulunduğu projenin klasörü
  [string]$SiteName = 'serpilemprime.com'
)
$ErrorActionPreference = 'Stop'

# --- 1. Zamanlanmış görev ---
$taskName = 'SerpilEmprime'
$action = New-ScheduledTaskAction -Execute 'cmd.exe' -Argument "/c `"$AppDir\deploy\start.cmd`"" -WorkingDirectory $AppDir
$trigger = New-ScheduledTaskTrigger -AtStartup
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $taskName
Write-Host "Zamanlanmis gorev kuruldu ve baslatildi: $taskName"

# --- 2. IIS sitesi ---
Import-Module WebAdministration
$iisDir = Join-Path $AppDir 'iis'
New-Item -ItemType Directory -Force -Path $iisDir | Out-Null
Copy-Item (Join-Path $AppDir 'deploy\web.config') (Join-Path $iisDir 'web.config') -Force

if (-not (Test-Path "IIS:\AppPools\$SiteName")) {
  New-WebAppPool -Name $SiteName | Out-Null
  Set-ItemProperty "IIS:\AppPools\$SiteName" -Name managedRuntimeVersion -Value ''
}
if (-not (Get-Website -Name $SiteName)) {
  New-Website -Name $SiteName -PhysicalPath $iisDir -ApplicationPool $SiteName -HostHeader 'serpilemprime.com' -Port 80 -IPAddress '*' | Out-Null
  New-WebBinding -Name $SiteName -Protocol http -Port 80 -IPAddress '*' -HostHeader 'www.serpilemprime.com'
  Write-Host "IIS sitesi olusturuldu: $SiteName"
} else {
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $iisDir
  Write-Host "IIS sitesi zaten var, fiziksel yol guncellendi."
}
