param(
  [string]$SitesRoot = "..\sites",
  [int]$MaxFailures = 3,
  [switch]$DryRun
)

# Patrol — 上线站点健康检查
# 用法: .\patrol.ps1
# 每 15 分钟由任务计划程序调用，或手动运行

$ErrorActionPreference = "Continue"

$factoryRoot = Join-Path $PSScriptRoot ".." | Resolve-Path
$sitesFull = Join-Path $factoryRoot $SitesRoot
$logDir = Join-Path $factoryRoot "factory\logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logFile = Join-Path $logDir "patrol-$(Get-Date -Format 'yyyy-MM-dd').log"
$triagePath = Join-Path $factoryRoot "factory\triage-queue.json"

function Log($msg) {
  $ts = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"
  "$ts $msg" | Tee-Object -FilePath $logFile -Append
}

Log "=== Patrol started ==="

if (-not (Test-Path $sitesFull)) {
  Log "Sites directory not found: $sitesFull"
  exit 0
}

$triage = @()
if (Test-Path $triagePath) { $triage = Get-Content $triagePath | ConvertFrom-Json }

$siteDirs = Get-ChildItem -Directory $sitesFull
foreach ($siteDir in $siteDirs) {
  $buildStatePath = Join-Path $siteDir.FullName "build-state.json"
  if (-not (Test-Path $buildStatePath)) { continue }

  $state = Get-Content $buildStatePath | ConvertFrom-Json
  if ($state.currentPhase -ne "READY_FOR_DEPLOY") { continue }  # only monitor built sites

  $siteId = $state.siteId
  Log "[CHECK] $siteId"

  # Determine URL from registry/domain or localhost:port
  $port = $state.port
  $url = "http://localhost:$port"
  if ($state.domain) { $url = "https://$($state.domain)" }

  $failures = 0
  $healthy = $true

  # 1. Availability
  try {
    $resp = Invoke-WebRequest -Uri $url -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    if ($resp.StatusCode -ne 200) { $failures++; Log "  ✗ HTTP $($resp.StatusCode)" }
    else { Log "  ✓ HTTP 200" }
  } catch {
    $failures++; $healthy = $false
    Log "  ✗ Connection failed: $_"
  }

  # 2. Response time
  try {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    Invoke-WebRequest -Uri $url -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop | Out-Null
    $sw.Stop()
    $ms = $sw.ElapsedMilliseconds
    if ($ms -gt 5000) { $failures++; Log "  ✗ Slow response: ${ms}ms" }
    else { Log "  ✓ Response ${ms}ms" }
  } catch { Log "  ✗ Response time check failed" }

  # 3. Products API
  try {
    $apiUrl = "$url/api/products"
    $apiResp = Invoke-WebRequest -Uri $apiUrl -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
    $json = $apiResp.Content | ConvertFrom-Json
    if ($json.products.Count -lt 20) { $failures++; Log "  ✗ API returned $($json.products.Count) products" }
    else { Log "  ✓ API returned $($json.products.Count) products" }
  } catch {
    $failures++; $healthy = $false
    Log "  ✗ Products API failed: $_"
  }

  # Update monitoring state
  $state | Add-Member -NotePropertyName "monitoring" -NotePropertyValue @{
    lastCheck = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
    status = if ($failures -eq 0) { "healthy" } else { "degraded" }
                        consecutiveFailures = if ($failures -eq 0) { 0 } else { ($(if($state.monitoring.consecutiveFailures){$state.monitoring.consecutiveFailures}else{0}) + 1) }
    lastDeploy = $state.monitoring.lastDeploy
    deployVersion = $state.monitoring.deployVersion
  } -Force
  $state.lastHeartbeat = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
  $state | ConvertTo-Json -Depth 10 | Set-Content $buildStatePath

  # Trigger rollback if too many consecutive failures
  if ($state.monitoring.consecutiveFailures -ge $MaxFailures) {
    Log "  ⚠ $MaxFailures consecutive failures — triggering rollback"
    if (-not $DryRun) {
      & (Join-Path $PSScriptRoot "rollback.ps1") -SiteDir $siteDir.FullName
    } else {
      Log "  [DRYRUN] Would rollback $siteId"
    }
  }

  if ($failures -gt 0) {
    $triage += @{
      siteId = $siteId
      reason = "Patrol detected $failures failure(s)"
      timestamp = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
    }
  }
}

# Deduplicate triage queue (keep latest per site)
$seen = @{}
$triage = $triage | ForEach-Object {
  if (-not $seen.ContainsKey($_.siteId)) { $seen[$_.siteId] = $true; $_ }
}
$triage | ConvertTo-Json -Depth 10 | Set-Content $triagePath

Log "=== Patrol complete: $($triage.Count) site(s) in triage ==="
