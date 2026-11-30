param(
  [Parameter(Mandatory = $true)][string]$Title,
  [string[]]$Paths = @(),
  [switch]$RunLocalTests,
  [switch]$NoMerge
)
$ErrorActionPreference = 'Stop'

function Invoke-Checked([string]$Tool, [string[]]$Arguments) {
  & $Tool @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Tool failed ($LASTEXITCODE): $($Arguments -join ' ')" }
}
function Git-Lines([string[]]$Arguments) {
  $result = @(& git @Arguments)
  if ($LASTEXITCODE -ne 0) { throw "Git inspection failed: $($Arguments -join ' ')" }
  return @($result | Where-Object { $_ -and $_.Trim() })
}
function Assert-TaskPaths([string[]]$Files) {
  foreach ($file in $Files) {
    $path = $file.Replace('\','/')
    if (-not $path -or $path.StartsWith('-') -or $path.StartsWith('/') -or
      $path -match '(^|/)\.\.(/|$)' -or $path -match '[*?\[\]]' -or
      [IO.Path]::IsPathRooted($file)) {
      throw "Unsafe or ambiguous task path: $file"
    }
    if (Test-Path -LiteralPath $file -PathType Container) {
      throw "List individual task files, not directories: $file"
    }
    if ($path -match '(^|/)\.env($|\.)' -or $path -match '^data/source/') {
      throw "Protected source/credential path cannot be shipped by this script: $file"
    }
  }
}
function Release-Risk([string[]]$ChangedFiles) {
  if (-not $ChangedFiles -or $ChangedFiles.Count -eq 0) {
    throw 'No changed files were identified; refusing an empty release.'
  }
  $result = & node scripts/release-risk.mjs --files @ChangedFiles
  if ($LASTEXITCODE -ne 0) { throw 'Risk classification failed; release stopped.' }
  $classification = ($result -join [Environment]::NewLine) | ConvertFrom-Json
  if ($classification.protected) { throw 'Protected original source changes require separate approval.' }
  return $classification
}

$repo = 'JFeimster/creator-utility-lab'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js is required for release classification.' }
$remote = @(Git-Lines @('remote','get-url','origin'))[0]
if ($remote -notmatch '(^|[:/])JFeimster/creator-utility-lab(?:\.git)?$') {
  throw 'Wrong Git remote; expected JFeimster/creator-utility-lab.'
}
$branch = @(Git-Lines @('branch','--show-current'))[0]
if (-not $branch) { throw 'Detached HEAD; select a branch before shipping.' }
Invoke-Checked 'git' @('fetch','origin','main')
$base = @(Git-Lines @('rev-parse','origin/main'))[0]
$head = @(Git-Lines @('rev-parse','HEAD'))[0]
if ($branch -eq 'main') {
  if ($head -ne $base) {
    throw 'Local main is not synchronized to origin/main. Do not push stale commits; resolve divergence first.'
  }
} else {
  & git merge-base --is-ancestor origin/main HEAD
  if ($LASTEXITCODE -ne 0) { throw 'Feature branch does not contain current origin/main; reconcile before release.' }
}
$preStaged = @(Git-Lines @('diff','--cached','--name-only'))
if ($preStaged.Count -gt 0) {
  throw 'Existing staged changes must be reviewed and unstaged before using the release script.'
}
$dirty = @(Git-Lines @('status','--porcelain'))
if ($dirty.Count -gt 0) {
  if (-not $Paths -or $Paths.Count -eq 0) {
    throw 'Dirty worktree: pass -Paths with exact task-owned files; no blanket staging.'
  }
  Assert-TaskPaths $Paths
  Invoke-Checked 'git' (@('add','-A','--') + $Paths)
}
$staged = @(Git-Lines @('diff','--cached','--name-only'))
foreach ($file in $staged) {
  if ($file -notin @($Paths | ForEach-Object { $_.Replace('\','/') })) {
    throw "Unexpected file staged: $file. No commit was made."
  }
}
$existing = @()
if ($head -ne $base) { $existing = @(Git-Lines @('diff','--name-only','--diff-filter=ACMRT','origin/main...HEAD')) }
$changed = @($existing + $staged | Sort-Object -Unique)
$risk = Release-Risk $changed
$highRisk = $risk.level -eq 'critical'
$mode = if ($highRisk) { 'PR / manual merge' } else { 'DIRECT MAIN' }
Write-Host "Release classification: $($risk.level) | $mode"
Write-Host "Selected files: $($changed -join ', ')"
Write-Host 'Routine local tests are deferred to GitHub Actions after push. No CI or Vercel polling.'
if ($RunLocalTests) {
  # Optional operator override; not used by default.
  Invoke-Checked 'node' @('scripts/codex-check.mjs','--base','origin/main')
}
if ($highRisk -and $branch -eq 'main') {
  $slug = ($Title.ToLower() -replace '[^a-z0-9]+','-' -replace '(^-|-$)','')
  if ($slug.Length -gt 34) { $slug = $slug.Substring(0,34).TrimEnd('-') }
  $releaseBranch = 'batch-release-' + $slug + '-' + (Get-Date -Format 'yyyyMMddHHmmss')
  Invoke-Checked 'git' @('switch','-c',$releaseBranch)
  $branch = $releaseBranch
}
if ($staged.Count -gt 0) {
  Invoke-Checked 'git' @('commit','-m',$Title)
}
$commit = @(Git-Lines @('rev-parse','HEAD'))[0]
if ($highRisk) {
  if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'GitHub CLI is needed for high-risk PR submission.' }
  Invoke-Checked 'gh' @('auth','status')
  Invoke-Checked 'git' @('push','-u','origin',$branch)
  $prUrl = & gh pr view $branch --json url --jq '.url' 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $prUrl) {
    $prUrl = & gh pr create --base main --head $branch --title $Title --body "High-risk release. CI verifies before owner or ChatGPT-assisted merge. Head SHA: $commit. Do not auto-merge."
    if ($LASTEXITCODE -ne 0 -or -not $prUrl) {
      throw 'PR submission failed; inspect remote state read-only before any further mutation.'
    }
  }
  Write-Host "HANDOFF | High risk | PR: $prUrl | SHA: $commit | CI: pending | Merge: owner/ChatGPT"
} else {
  # This is deliberately a non-force fast-forward push. Divergence rejects the push.
  Invoke-Checked 'git' @('push','origin','HEAD:main')
  Write-Host "HANDOFF | Low risk | pushed main: $commit | CI: pending | Vercel: pending"
}
Write-Host 'END SESSION. Do not watch GitHub Actions or Vercel; review their results later from ChatGPT.'
