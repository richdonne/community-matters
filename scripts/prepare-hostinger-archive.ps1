# Hostinger deployment archive
# Excludes node_modules and build output; Hostinger runs npm install + build on server.

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$archivePath = Join-Path $projectRoot 'community-matters-deploy.zip'

if (Test-Path $archivePath) {
  Remove-Item $archivePath -Force
}

Push-Location $projectRoot
try {
  $items = Get-ChildItem -Force | Where-Object {
    $_.Name -notin @('node_modules', 'community-matters-deploy.zip', '.git', 'client', 'server')
  }

  $clientItems = Get-ChildItem -Path (Join-Path $projectRoot 'client') -Force | Where-Object {
    $_.Name -ne 'dist'
  }

  $serverItems = Get-ChildItem -Path (Join-Path $projectRoot 'server') -Force | Where-Object {
    $_.Name -ne 'dist'
  }

  function Copy-ServerTree {
    param([string]$Source, [string]$Destination)

    New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    Get-ChildItem -Path $Source -Force | ForEach-Object {
      if ($_.Name -eq 'generated' -and $Source -like '*\src') {
        return
      }

      Copy-Item -Path $_.FullName -Destination (Join-Path $Destination $_.Name) -Recurse -Force
    }
  }

  $staging = Join-Path $env:TEMP ("cm-deploy-" + [guid]::NewGuid().ToString())
  New-Item -ItemType Directory -Path $staging | Out-Null

  foreach ($item in $items) {
    Copy-Item -Path $item.FullName -Destination (Join-Path $staging $item.Name) -Recurse -Force
  }

  $clientDest = Join-Path $staging 'client'
  New-Item -ItemType Directory -Path $clientDest | Out-Null
  foreach ($item in $clientItems) {
    Copy-Item -Path $item.FullName -Destination (Join-Path $clientDest $item.Name) -Recurse -Force
  }

  $serverDest = Join-Path $staging 'server'
  New-Item -ItemType Directory -Path $serverDest | Out-Null
  foreach ($item in $serverItems) {
    if ($item.Name -eq 'src') {
      Copy-ServerTree -Source $item.FullName -Destination (Join-Path $serverDest 'src')
      continue
    }

    Copy-Item -Path $item.FullName -Destination (Join-Path $serverDest $item.Name) -Recurse -Force
  }

  Compress-Archive -Path (Join-Path $staging '*') -DestinationPath $archivePath -CompressionLevel Optimal
  Remove-Item -Path $staging -Recurse -Force
  Write-Host "Created archive: $archivePath"
}
finally {
  Pop-Location
}
