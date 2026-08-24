param(
  [Parameter(Mandatory=$true)][string]$SiteId,
  [Parameter(Mandatory=$true)][string]$Slug,
  [Parameter(Mandatory=$true)][int]$Port,
  [string]$Fqdn = '',
  [string]$Server = 'ec2-a',
  [string]$Database = '',
  [string]$RuntimeMode = 'static_export'
)

$root = 'D:\site-factory'
$registryPath = Join-Path $root 'factory\registry.yaml'
if (!(Test-Path $registryPath)) { throw 'registry.yaml not found' }

$content = Get-Content $registryPath -Raw
if ($content -match [regex]::Escape("  ${SiteId}:")) {
  Write-Warning "Site $SiteId already exists in registry."
  exit 1
}

$siteBlock = @"
  ${SiteId}:
    slug: ${Slug}
    port: ${Port}
    fqdn: ${Fqdn}
    db: ${Database}
    server: ${Server}
    runtime_mode: ${RuntimeMode}
    state: PLANNING
"@

$content = $content -replace "sites: \{\}", "sites:`n$siteBlock"
Set-Content -Path $registryPath -Value $content -Encoding UTF8
Write-Output "Registered $SiteId ($Slug) on port $Port."
