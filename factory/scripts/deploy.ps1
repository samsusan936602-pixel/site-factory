param(
  [string]$SiteDir,
  [string]$Target = "vercel",   # vercel | static | pm2
  [string]$Domain = "",
  [switch]$DryRun
)

# Deploy script — 把构建好的 Next.js 站点发布到目标平台
# 用法: .\deploy.ps1 -SiteDir "sites\site-001-health-supplements" -Target vercel

$ErrorActionPreference = "Stop"

if (-not (Test-Path $SiteDir)) {
  Write-Error "Site directory not found: $SiteDir"
  exit 1
}

$buildStatePath = Join-Path $SiteDir "build-state.json"
if (-not (Test-Path $buildStatePath)) {
  Write-Error "build-state.json not found — site not built yet"
  exit 1
}

$state = Get-Content $buildStatePath | ConvertFrom-Json
if ($state.currentPhase -ne "READY_FOR_DEPLOY") {
  Write-Warning "Site phase is '$($state.currentPhase)', expected 'READY_FOR_DEPLOY'. Proceeding anyway."
}

$logFile = Join-Path $SiteDir "deploy-log.txt"
function Log($msg) {
  $ts = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"
  "$ts $msg" | Tee-Object -FilePath $logFile -Append
}

Log "=== Deploy started: $SiteDir (target=$Target) ==="

switch ($Target) {
  "vercel" {
    if ($DryRun) {
      Log "[DRYRUN] Would run: vercel build --prod && vercel deploy --prebuilt --prod"
      break
    }
    Log "Running: vercel build --prod"
    Push-Location $SiteDir
    try {
      & vercel build --prod 2>&1 | ForEach-Object { Log $_ }
      if ($LASTEXITCODE -ne 0) { throw "vercel build failed (exit $LASTEXITCODE)" }
      Log "Running: vercel deploy --prebuilt --prod"
      & vercel deploy --prebuilt --prod 2>&1 | ForEach-Object { Log $_ }
      if ($LASTEXITCODE -ne 0) { throw "vercel deploy failed (exit $LASTEXITCODE)" }
      if ($Domain) {
        Log "Assigning domain: $Domain"
        & vercel alias set $Domain 2>&1 | ForEach-Object { Log $_ }
      }
    }
    finally { Pop-Location }
  }
  "static" {
    if ($DryRun) {
      Log "[DRYRUN] Would run: npm run build && npm run export"
      break
    }
    Push-Location $SiteDir
    try {
      & npm run build 2>&1 | ForEach-Object { Log $_ }
      & npm run export 2>&1 | ForEach-Object { Log $_ }
    }
    finally { Pop-Location }
    Log "Static export ready in out/ — upload to S3/Cloudflare manually or via CI"
  }
  "pm2" {
    if ($DryRun) {
      Log "[DRYRUN] Would run: npm run build && pm2 start ecosystem.config.js"
      break
    }
    Push-Location $SiteDir
    try {
      & npm run build 2>&1 | ForEach-Object { Log $_ }
      & pm2 start ecosystem.config.js --update-env 2>&1 | ForEach-Object { Log $_ }
    }
    finally { Pop-Location }
  }
  default {
    Write-Error "Unknown target: $Target (use vercel|static|pm2)"
    exit 1
  }
}

# Update state
$state.phases.READY_FOR_DEPLOY.status = "completed"
$state.phases.READY_FOR_DEPLOY.completedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
$state.currentPhase = "DONE"
$state.lastHeartbeat = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
$state | ConvertTo-Json -Depth 10 | Set-Content $buildStatePath

# Write deploy history for rollback support
$deployHistoryPath = Join-Path $SiteDir "deploy-history.json"
$history = @()
if (Test-Path $deployHistoryPath) {
  $history = Get-Content $deployHistoryPath | ConvertFrom-Json
  if ($history -isnot [array]) { $history = @($history) }
}
$entry = @{
  deployedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
  target = $Target
  domain = $Domain
  version = $state.phases.BUILDING.completedAt
}
$history += $entry
$history | ConvertTo-Json -Depth 5 | Set-Content $deployHistoryPath

Log "=== Deploy complete ==="
Write-Host "Deploy finished. Site phase -> DONE"
