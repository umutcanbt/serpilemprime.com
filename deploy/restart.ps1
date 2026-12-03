# Kod güncellemesinden sonra uygulamayı yeniden başlatır.
# Yalnızca bu projenin node sürecini kapatır; start.cmd döngüsü onu 3 saniye içinde yeniden açar.
$procs = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -like '*serpilemprime.com\server.js*' }
foreach ($p in $procs) { Stop-Process -Id $p.ProcessId -Force }
Write-Host ("Durdurulan surec: " + @($procs).Count)
