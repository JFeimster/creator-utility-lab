param(
  [Parameter(Mandatory = $true)][string]$Title,
  [string[]]$Paths = @(),
  [switch]$NoMerge
)
$ErrorActionPreference = 'Stop'
function Invoke-Checked([string]$Tool,[string[]]$Arguments) {
  & $Tool @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Tool failed ($LASTEXITCODE): $($Arguments -join ' ')" }
}
function Confirm-RequiredCi {
  # Native --auto can merge immediately without required checks. Refuse that unsafe state.
  $raw = & gh api 'repos/JFeimster/creator-utility-lab/branches/main/protection/required_status_checks' 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $raw) {
    throw 'Cannot verify required CI on main. Configure branch protection to require CI / verify; PR remains open. No auto-merge requested.'
  }
  $policy = $raw | ConvertFrom-Json
  $contexts = @($policy.contexts) + @($policy.checks | ForEach-Object { $_.context })
  if (-not ($contexts -contains 'verify' -or $contexts -contains 'CI / verify')) {
    throw 'Required CI / verify is not configured on main. PR remains open; no automatic merge requested.'
  }
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install and authenticate GitHub CLI first.' }
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) { throw 'pnpm is required for local checks.' }
Invoke-Checked 'gh' @('auth','status')
$remote = (& git remote get-url origin)
if ($LASTEXITCODE -ne 0 -or $remote -notmatch '(^|[:/])JFeimster/creator-utility-lab(?:\.git)?$') {
  throw 'Wrong Git remote: expected JFeimster/creator-utility-lab.'
}
$branch = (& git branch --show-current).Trim()
if (-not $branch -or $branch -eq 'main') { throw 'Release only from a feature branch.' }
Invoke-Checked 'git' @('fetch','origin','main')
$status = & git status --porcelain
if ($LASTEXITCODE -ne 0) { throw 'Cannot determine local working tree status.' }
if ($status) {
  if (-not $Paths -or $Paths.Count -eq 0) {
    throw 'Working tree is dirty. Pass -Paths with the exact task-owned files to commit; never stage everything.'
  }
  $alreadyStaged = @(& git diff --cached --name-only)
  if ($LASTEXITCODE -ne 0) { throw 'Could not inspect staged files.' }
  if ($alreadyStaged.Count -gt 0) {
    throw 'Pre-staged files exist. Inspect or unstage them before using the safe release script.'
  }
  $allow = @()
  foreach ($file in $Paths) {
    $p = $file.Replace('\','/')
    if (-not $p -or $p.StartsWith('-') -or $p.StartsWith('/') -or $p -match '(^|/)\.\.(/|$)' -or $p -match '[*?\[\]]' -or [IO.Path]::IsPathRooted($file)) {
      throw "Unsafe or non-explicit release path: $file"
    }
    if (Test-Path -LiteralPath $file -PathType Container) {
      throw "Specify exact files, not directories: $file"
    }
    if ($p -match '(^|/)\.env($|\.)' -or $p -match '^data/source/') {
      throw "Protected source or credential file requires separate approval: $file"
    }
    $allow += $p
  }
  Invoke-Checked 'node' @('scripts/codex-check.mjs','--base','origin/main')
  Invoke-Checked 'git' (@('add','-A','--') + $Paths)
  $staged = @(& git diff --cached --name-only)
  if ($LASTEXITCODE -ne 0 -or $staged.Count -eq 0) {
    throw 'No intended task files were staged; no commit created.'
  }
  foreach ($stagedFile in $staged) {
    if ($stagedFile -notin $allow) {
      throw "Staged an unexpected file: $stagedFile. No commit created."
    }
  }
  Write-Host ("Staging only task-owned files: " + ($staged -join ', '))
  Invoke-Checked 'git' @('commit','-m',$Title)
} else {
  Write-Host 'Clean working tree; validating existing branch policy before release.'
  Invoke-Checked 'node' @('--test','tests/release-risk.test.mjs')
}
$head = (& git rev-parse HEAD).Trim()
Invoke-Checked 'git' @('push','-u','origin',$branch)
$prUrl = & gh pr view $branch --json url --jq '.url' 2>$null
if ($LASTEXITCODE -ne 0 -or -not $prUrl) {
  $prUrl = & gh pr create --base main --head $branch --title $Title --body 'Creator Utility Lab: risk-classified CI; native GitHub auto-merge when required checks pass.'
  if ($LASTEXITCODE -ne 0 -or -not $prUrl) {
    throw 'PR creation failed. Inspect actual GitHub state before attempting another remote action.'
  }
}
Write-Host "PR submitted: $prUrl"
if ($NoMerge) {
  Write-Host 'Auto-merge intentionally not requested. Ending session.'
  return
}
# Read-only preflight before allowing GitHub native auto-merge.
Confirm-RequiredCi
# Never poll or watch CI. Github handles merge after the required check succeeds.
Invoke-Checked 'gh' @('pr','merge',$prUrl,'--auto','--squash','--match-head-commit',$head)
Write-Host 'Native auto-merge requested. GitHub owns CI/merge, Vercel owns deployment. End session now.'
