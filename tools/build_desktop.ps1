param(
  [ValidateSet('electron', 'nwjs', 'all')]
  [string]$Target = 'all',
  [string]$OutDir = ''
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$ArgsList = @((Join-Path $Root 'tools\build_desktop.js'), "--target=$Target")
if ($OutDir) {
  $ArgsList += "--out=$OutDir"
}

& node @ArgsList
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

Write-Host "Desktop staging complete. See build_manifest.json for packaging commands."
