#Requires -Version 5.1
<#
.SYNOPSIS
  Register Factory Watchdog as a Windows scheduled task or PM2 process.

.DESCRIPTION
  Option A: PM2 (preferred if Node.js ecosystem is primary)
    - Starts watchdog.mjs via PM2 with auto-restart
    - Saves process list for recovery after reboot

  Option B: Windows Task Scheduler
    - Creates a scheduled task that runs at logon
    - Task auto-restarts on failure (3 retries, 60s interval)

.PARAMETER Mode
  pm2 | task-scheduler

.PARAMETER WatchdogMode
  dryrun | fix (passed to watchdog.mjs)

.EXAMPLE
  .\register-watchdog.ps1 -Mode pm2 -WatchdogMode fix
  .\register-watchdog.ps1 -Mode task-scheduler -WatchdogMode dryrun
#>

param(
  [Parameter(Mandatory=$true)]
  [ValidateSet('pm2','task-scheduler')]
  [string]$Mode,

  [Parameter(Mandatory=$false)]
  [ValidateSet('dryrun','fix')]
  [string]$WatchdogMode = 'dryrun'
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = 'D:\site-factory'
$WatchdogScript = Join-Path $ProjectRoot 'factory\watchdog\watchdog.mjs'
$TaskName = 'SiteFactory-Watchdog'

Write-Host "`n=== Factory Watchdog Registration ===" -ForegroundColor Cyan
Write-Host "Mode: $Mode | WatchdogMode: $WatchdogMode`n"

# Verify watchdog.mjs exists
if (-not (Test-Path $WatchdogScript)) {
  Write-Host "ERROR: watchdog.mjs not found at $WatchdogScript" -ForegroundColor Red
  exit 1
}

switch ($Mode) {

  'pm2' {
    # Check if PM2 is installed
    $pm2Cmd = Get-Command pm2 -ErrorAction SilentlyContinue
    if (-not $pm2Cmd) {
      Write-Host "PM2 not found. Installing globally..." -ForegroundColor Yellow
      npm install -g pm2
      if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to install PM2" -ForegroundColor Red
        exit 1
      }
    }

    # Check if watchdog is already running
    $existing = pm2 list 2>$null | Select-String 'factory-watchdog'
    if ($existing) {
      Write-Host "Watchdog already registered in PM2. Stopping and restarting..." -ForegroundColor Yellow
      pm2 delete factory-watchdog
    }

    # Start watchdog with PM2
    $watchdogArgs = if ($WatchdogMode -eq 'fix') { '--fix --daemon' } else { '--daemon' }
    Write-Host "Starting watchdog via PM2..." -ForegroundColor Green
    pm2 start $WatchdogScript --name factory-watchdog --cwd $ProjectRoot -- $watchdogArgs

    if ($LASTEXITCODE -eq 0) {
      Write-Host "`n✓ Watchdog started via PM2" -ForegroundColor Green
      Write-Host "  Process name: factory-watchdog"
      Write-Host "  Mode: $WatchdogMode"
      Write-Host ""
      Write-Host "  PM2 commands:" -ForegroundColor Cyan
      Write-Host "    pm2 logs factory-watchdog     # View logs"
      Write-Host "    pm2 restart factory-watchdog   # Restart"
      Write-Host "    pm2 stop factory-watchdog      # Stop"
      Write-Host "    pm2 delete factory-watchdog    # Remove"
      Write-Host ""
      Write-Host "  Auto-restart on crash: enabled (PM2 default)"
      Write-Host "  Auto-start on boot: run 'pm2 save' + 'pm2 startup'"
    } else {
      Write-Host "ERROR: PM2 start failed" -ForegroundColor Red
      exit 1
    }

    # Save PM2 process list
    pm2 save
    Write-Host "`n  PM2 process list saved. Run 'pm2 startup' to enable boot persistence."
  }

  'task-scheduler' {
    # Build the command
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if (-not $nodeCmd) {
      Write-Host "ERROR: node not found in PATH" -ForegroundColor Red
      exit 1
    }

    $nodePath = $nodeCmd.Source
    $watchdogArgs = if ($WatchdogMode -eq 'fix') { '--fix --daemon' } else { '--daemon' }
    $fullCommand = "`"$nodePath`" `"$WatchdogScript`" $watchdogArgs"

    # Check if task already exists
    $existingTask = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    if ($existingTask) {
      Write-Host "Task '$TaskName' already exists. Removing..." -ForegroundColor Yellow
      Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    }

    # Create the action
    $action = New-ScheduledTaskAction `
      -Execute $nodePath `
      -Argument "`"$WatchdogScript`" $watchdogArgs" `
      -WorkingDirectory $ProjectRoot

    # Create the trigger (at logon)
    $trigger = New-ScheduledTaskTrigger -AtLogOn

    # Create settings: restart on failure, run as long as system is up
    $settings = New-ScheduledTaskSettingsSet `
      -AllowStartIfOnBatteries `
      -DontStopIfGoingOnBatteries `
      -StartWhenAvailable `
      -RestartCount 3 `
      -RestartInterval (New-TimeSpan -Minutes 1) `
      -ExecutionTimeLimit ([TimeSpan]::Zero)

    # Create principal (current user)
    $principal = New-ScheduledTaskPrincipal `
      -UserId $env:USERNAME `
      -LogonType Interactive `
      -RunLevel Limited

    # Register the task
    Register-ScheduledTask `
      -TaskName $TaskName `
      -Action $action `
      -Trigger $trigger `
      -Settings $settings `
      -Principal $principal `
      -Description "Site Factory Watchdog — monitors factory state files for drift and auto-repairs inconsistencies ($WatchdogMode mode)"

    if ($?) {
      Write-Host "`n✓ Watchdog registered as scheduled task '$TaskName'" -ForegroundColor Green
      Write-Host "  Trigger: at logon"
      Write-Host "  Mode: $WatchdogMode"
      Write-Host "  Auto-restart: 3 retries, 1min interval"
      Write-Host ""
      Write-Host "  Task Scheduler commands:" -ForegroundColor Cyan
      Write-Host "    Start-ScheduledTask -TaskName $TaskName     # Start now"
      Write-Host "    Stop-ScheduledTask -TaskName $TaskName      # Stop"
      Write-Host "    Unregister-ScheduledTask -TaskName $TaskName # Remove"
      Write-Host "    Get-ScheduledTask -TaskName $TaskName        # Check status"
    } else {
      Write-Host "ERROR: Failed to register scheduled task" -ForegroundColor Red
      exit 1
    }
  }
}

Write-Host "`n=== Registration Complete ===`n" -ForegroundColor Cyan
