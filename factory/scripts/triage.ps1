param(
  [string]$Action = "list",   # list | resolve | clear
  [string]$SiteId = ""
)

# Triage queue manager — 唯一需要人工介入的环节
# 用法:
#   .\triage.ps1                 # 列出所有待处理站点
#   .\triage.ps1 -Action resolve -SiteId SITE-003   # 标记某站点已解决，重新入队
#   .\triage.ps1 -Action clear   # 清空队列（谨慎）

$ErrorActionPreference = "Stop"
$factoryRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$triagePath = Join-Path $factoryRoot "factory\triage-queue.json"
$backlogPath = Join-Path $factoryRoot "factory\backlog.json"
$factoryStatePath = Join-Path $factoryRoot "factory\factory-state.json"

if (-not (Test-Path $triagePath)) {
  Write-Host "No triage queue file. Nothing to do."
  exit 0
}

$triage = Get-Content $triagePath | ConvertFrom-Json

switch ($Action) {
  "list" {
    if ($triage.Count -eq 0) { Write-Host "Triage queue empty — all sites healthy."; break }
    Write-Host "`n=== TRIAGE QUEUE ($($triage.Count) site(s)) ===`n"
    foreach ($item in $triage) {
      Write-Host "  [$($item.siteId)] $($item.reason)"
      Write-Host "       at $($item.timestamp)"
    }
    Write-Host "`nTo resolve: .\triage.ps1 -Action resolve -SiteId <id>"
  }
  "resolve" {
    if (-not $SiteId) { Write-Error "SiteId required for resolve"; exit 1 }
    $triage = $triage | Where-Object { $_.siteId -ne $SiteId }
    $triage | ConvertTo-Json -Depth 10 | Set-Content $triagePath
    # Re-queue in backlog as pending so scheduler retries
    $backlog = Get-Content $backlogPath | ConvertFrom-Json
    $entry = $backlog.queue | Where-Object { $_.id -eq $SiteId }
    if ($entry) {
      $entry.status = "pending"
      if (-not $entry.retryCount) { $entry.retryCount = 0 }
      $entry.retryCount++
      $backlog | ConvertTo-Json -Depth 10 | Set-Content $backlogPath
      Write-Host "Site $SiteId re-queued for retry (attempt $($entry.retryCount))."
    }
    # Also sync with scheduler's factory-state.json
    if (Test-Path $factoryStatePath) {
      $factoryState = Get-Content $factoryStatePath | ConvertFrom-Json
      $factoryState.triageQueue = @($factoryState.triageQueue | Where-Object { $_ -ne $SiteId })
      $factoryState | ConvertTo-Json -Depth 10 | Set-Content $factoryStatePath
    }
    Write-Host "Removed $SiteId from triage queue."
  }
  "clear" {
    @() | ConvertTo-Json | Set-Content $triagePath
    Write-Host "Triage queue cleared."
  }
}
