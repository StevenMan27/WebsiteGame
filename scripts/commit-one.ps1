param(
  [Parameter(Mandatory=$true)][string]$Message,
  [Parameter(Mandatory=$true)][string[]]$Files,
  [switch]$SkipCi,
  [switch]$Final
)

$ErrorActionPreference = 'Stop'
$repo = 'A:\WebsiteGame\WebsiteGame'
Set-Location $repo

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
$head = (git rev-parse HEAD).Trim()
$origin = (git rev-parse "origin/$branch").Trim()
if ($head -ne $origin) {
  Write-Error "HEAD ($head) != origin ($origin). Push tertunda?"
  exit 1
}

npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { Write-Error 'tsc gagal'; exit 1 }

foreach ($file in $Files) {
  if (-not (Test-Path $file)) { Write-Error "File tidak ada: $file"; exit 1 }
  git add -- $file
  if ($LASTEXITCODE -ne 0) { Write-Error "git add gagal: $file"; exit 1 }
}

$finalMessage = if ($SkipCi -and -not $Final) { "$Message [skip ci]" } else { $Message }
git -c user.name='StevenMan27' -c user.email='stevenman27@users.noreply.github.com' commit -m $finalMessage
if ($LASTEXITCODE -ne 0) { Write-Error 'commit gagal'; exit 1 }

git push origin HEAD
if ($LASTEXITCODE -ne 0) { Write-Error 'push gagal'; exit 1 }

$head2 = (git rev-parse HEAD).Trim()
$origin2 = (git rev-parse "origin/$branch").Trim()
if ($head2 -ne $origin2) { Write-Error 'push tidak sinkron'; exit 1 }

Write-Output "pushed=True $head2"
