param(
  [string]$SiteDir,
  [switch]$DryRun
)

# Rollback script — 回退到上一稳定版本
# 用法: .\rollback.ps1 -SiteDir "sites\site-001-health-supplements"

$ErrorActionPreference = "Stop"

if (-not (Test-Path $SiteDir)) {
  Write-Error "Site directory not found: $SiteDir"
  exit 1
}

$buildStatePath = Join-Path $SiteDir "build-state.json"
if (-not (Test-Path $buildStatePath)) {
  Write-Error "build-state.json not found"
  exit 1
}

$state = Get-Content $buildStatePath | ConvertFrom-Json
$logFile = Join-Path $SiteDir "rollback-log.txt"
function Log($msg) {
  $ts = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"
  "$ts $msg" | Tee-Object -FilePath $logFile -Append
}

Log "=== Rollback started: $SiteDir ==="

# Read deploy history
$deployHistoryPath = Join-Path $SiteDir "deploy-history.json"
$deployHistory = @()
if (Test-Path $deployHistoryPath) {
  $deployHistory = Get-Content $deployHistoryPath | ConvertFrom-Json
}

if ($deployHistory.Count -lt 2) {
  Log "Not enough deploy history to rollback (need >=2). Current version stays."
  Write-Warning "Cannot rollback: insufficient history"
  exit 1
}

$previous = $deployHistory[-2]
Log "Rolling back to previous version: $($previous.version) deployed at $($previous.deployedAt)"

if ($DryRun) {
  Log "[DRYRUN] Would rollback to $($previous.version)"
  exit 0
}

# Vercel rollback (if previous deployment url recorded)
if ($previous.deploymentUrl) {
  Log "Running: vercel rollback $($previous.deploymentUrl)"
  & vercel rollback $previous.deploymentUrl 2>&1 | ForEach-Object { Log $_ }
}

# Update state to TRIAGE
$state.currentPhase = "TRIAGE"
if ($state.phases.READY_FOR_DEPLOY) { $state.phases.READY_FOR_DEPLOY.status = "failed" }
$state.lastHeartbeat = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
$state | ConvertTo-Json -Depth 10 | Set-Content $buildStatePath

# Add to triage queue (sync with scheduler's factory-state.json)
$factoryRoot = Resolve-Path (Join-Path $SiteDir "..\..")
$factoryStatePath = Join-Path $factoryRoot "factory\factory-state.json"
$factoryState = @()
if (Test-Path $factoryStatePath) {
  $factoryState = Get-Content $factoryStatePath | ConvertFrom-Json
  if ($factoryState.triageQueue -notcontains $state.siteId) {
    $factoryState.triageQueue += $state.siteId
    $factoryState.activeSites = @($factoryState.activeSites | Where-Object { $_ -ne $state.siteId })
    $factoryState | ConvertTo-Json -Depth 10 | Set-Content $factoryStatePath
  }
}
# Also write standalone triage file for patrol.ps1
$triagePath = Join-Path $factoryRoot "factory\triage-queue.json"
$triage = @()
if (Test-Path $triagePath) { $triage = Get-Content $triagePath | ConvertFrom-Json }
$triage += @{
  siteId = $state.siteId
  reason = "Rollback triggered after deploy failure"
  timestamp = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
}
$triage | ConvertTo-Json -Depth 10 | Set-Content $triagePath

Log "=== Rollback complete, site moved to TRIAGE ==="
Write-Host "Rollback done. Site -> TRIAGE for manual review."
