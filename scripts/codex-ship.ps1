param(
  [Parameter(Mandatory = $true)][string]$Title,
  [switch]$NoMerge
)
$ErrorActionPreference = 'Stop'
function Invoke-Checked([string]$Tool,[string[]]$Arguments) {
  & $Tool @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Tool failed ($LASTEXITCODE): $($Arguments -join ' ')" }
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install and authenticate GitHub CLI first.' }
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) { throw 'pnpm is required for local checks.' }
Invoke-Checked 'gh' @('auth','status')
$remote = (& git remote get-url origin)
if ($LASTEXITCODE -ne 0 -or $remote -notmatch 'creator-utility-lab(?:\.git)?$') { throw 'Wrong Git remote: expected Creator Utility Lab.' }
$branch = (& git branch --show-current).Trim()
if (-not $branch -or $branch -eq 'main') { throw 'Release only from a feature branch.' }
Invoke-Checked 'git' @('fetch','origin','main')
$status = & git status --porcelain
if ($LASTEXITCODE -ne 0) { throw 'Cannot determine local working tree status.' }
if ($status) {
  Invoke-Checked 'node' @('scripts/codex-check.mjs','--base','origin/main')
  Invoke-Checked 'git' @('add','-A')
  Invoke-Checked 'git' @('commit','-m',$Title)
} else {
  Write-Host 'Clean working tree. Checking committed branch before shipping.'
  Invoke-Checked 'node' @('--test','tests/release-risk.test.mjs')
}
$head = (& git rev-parse HEAD).Trim()
Invoke-Checked 'git' @('push','-u','origin',$branch)
$prUrl = & gh pr view $branch --json url --jq '.url' 2>$null
if ($LASTEXITCODE -ne 0 -or -not $prUrl) {
  $prUrl = & gh pr create --base main --head $branch --title $Title --body 'Creator Utility Lab: risk-classified release with GitHub CI verification.'
  if ($LASTEXITCODE -ne 0 -or -not $prUrl) { throw 'PR creation failed; inspect actual GitHub state before another mutation.' }
}
Write-Host "Pull request: $prUrl"
if ($NoMerge) { Write-Host 'Merge skipped by explicit option.'; return }
Invoke-Checked 'gh' @('pr','checks',$prUrl,'--watch')
Invoke-Checked 'gh' @('pr','merge',$prUrl,'--squash','--match-head-commit',$head)
Write-Host 'Merged. Existing Vercel main integrations will deploy; verify affected deployments separately.'
