<#
.SYNOPSIS
  Sao lưu tự động cơ sở dữ liệu MySQL (AetherPlant) trên Windows và dọn bản cũ.
.DESCRIPTION
  Đọc cấu hình từ backend\.env (hoặc biến môi trường), chạy mysqldump, nén thành .zip,
  giữ lại 7 bản gần nhất và tùy chọn đồng bộ sang thư mục lưu trữ thứ cấp (Cloud/USB).
#>
param(
  [string]$BackupDir = "$PSScriptRoot\..\backups\db",
  [string]$SecondaryDir = "",
  [int]$KeepDays = 7
)

$ErrorActionPreference = "Stop"

$envFile = Join-Path $PSScriptRoot "..\backend\.env"
$envMap = @{}
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=\s*(.*)\s*$') {
      $envMap[$matches[1]] = $matches[2].Trim()
    }
  }
}

$dbHost = if ($env:DB_HOST) { $env:DB_HOST } elseif ($envMap["DB_HOST"]) { $envMap["DB_HOST"] } else { "127.0.0.1" }
$dbPort = if ($env:DB_PORT) { $env:DB_PORT } elseif ($envMap["DB_PORT"]) { $envMap["DB_PORT"] } else { "3306" }
$dbName = if ($env:DB_NAME) { $env:DB_NAME } elseif ($envMap["DB_NAME"]) { $envMap["DB_NAME"] } else { "AetherPlant" }
$dbUser = if ($env:DB_USER) { $env:DB_USER } elseif ($envMap["DB_USER"]) { $envMap["DB_USER"] } else { "root" }
$dbPass = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } elseif ($envMap.ContainsKey("DB_PASSWORD")) { $envMap["DB_PASSWORD"] } else { "" }

$mysqldump = Get-Command mysqldump -ErrorAction SilentlyContinue
if (-not $mysqldump) {
  $xamppDump = "C:\xampp\mysql\bin\mysqldump.exe"
  if (Test-Path $xamppDump) {
    $mysqldump = $xamppDump
  } else {
    throw "Không tìm thấy mysqldump trong PATH hoặc C:\xampp\mysql\bin\mysqldump.exe"
  }
} else {
  $mysqldump = $mysqldump.Source
}

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$sqlFile = Join-Path $BackupDir "${dbName}_${timestamp}.sql"
$zipFile = "${sqlFile}.zip"

$dumpArgs = @("-h", $dbHost, "-P", $dbPort, "-u", $dbUser, "--single-transaction", "--routines", "--triggers", $dbName)
if ($dbPass -ne "") {
  $env:MYSQL_PWD = $dbPass
}

& $mysqldump @dumpArgs | Out-File -FilePath $sqlFile -Encoding utf8
$env:MYSQL_PWD = $null

if (-not (Test-Path $sqlFile) -or (Get-Item $sqlFile).Length -eq 0) {
  throw "File sao lưu rỗng hoặc tạo thất bại: $sqlFile"
}

Compress-Archive -Path $sqlFile -DestinationPath $zipFile -Force
Remove-Item $sqlFile -Force

if ($SecondaryDir -ne "") {
  New-Item -ItemType Directory -Force -Path $SecondaryDir | Out-Null
  Copy-Item $zipFile -Destination $SecondaryDir -Force
}

$cutoff = (Get-Date).AddDays(-$KeepDays)
Get-ChildItem -Path $BackupDir -Filter "${dbName}_*.sql.zip" |
  Where-Object { $_.LastWriteTime -lt $cutoff } |
  Remove-Item -Force

Write-Host "Backup thành công: $zipFile"
