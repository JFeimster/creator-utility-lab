param([Parameter(Mandatory=$true)][string]$Title,[string[]]$Paths=@(),[switch]$RunLocalTests)
$ErrorActionPreference='Stop'
function Invoke-Checked([string]$Tool,[string[]]$Arguments){& $Tool @Arguments;if($LASTEXITCODE -ne 0){throw "$Tool failed ($LASTEXITCODE): $($Arguments -join ' ')"}}
function Git-Lines([string[]]$Arguments){$r=@(& git @Arguments);if($LASTEXITCODE -ne 0){throw "Git inspection failed: $($Arguments -join ' ')"};return @($r|Where-Object{$_ -and $_.Trim()})}
$identity=Get-Content -Raw factory.project.json|ConvertFrom-Json
if($identity.repositoryAuthorized -ne $true){throw 'Repository is not authorized. Complete and review the separately documented bootstrap first.'}
$repo=$identity.project.githubRepository
$remote=@(Git-Lines @('remote','get-url','origin'))[0]
if($remote -notmatch "(^|[:/])$([regex]::Escape($repo))(?:\.git)?$"){throw "Wrong Git remote; expected $repo."}
if(-not (Get-Command node -ErrorAction SilentlyContinue)){throw 'Node.js is required.'}
foreach($p in $Paths){$x=$p.Replace('\','/');if([IO.Path]::IsPathRooted($p)-or $x.StartsWith('-')-or $x-match '(^|/)\.\.(/|$)'-or $x-match '[*?\[\]]'-or (Test-Path -LiteralPath $p -PathType Container)){throw "Unsafe task path: $p"};if($x-match '(^|/)\.env($|\.)'-or $x-match '^data/source/'){throw "Protected path cannot be routinely shipped: $p"}}
if(@(Git-Lines @('diff','--cached','--name-only')).Count){throw 'Review and unstage existing staged changes first.'}
$branch=@(Git-Lines @('branch','--show-current'))[0];if(-not $branch){throw 'Detached HEAD.'}
Invoke-Checked git @('fetch','origin','main');$base=@(Git-Lines @('rev-parse','origin/main'))[0];$head=@(Git-Lines @('rev-parse','HEAD'))[0]
if($branch -eq 'main' -and $head -ne $base){throw 'Local main is stale or divergent; reconcile without force push.'}
if($branch -ne 'main'){& git merge-base --is-ancestor origin/main HEAD;if($LASTEXITCODE){throw 'Feature branch is missing current origin/main.'}}
if(@(Git-Lines @('status','--porcelain')).Count -and $Paths.Count){Invoke-Checked git (@('add','-A','--')+$Paths)}
$staged=@(Git-Lines @('diff','--cached','--name-only'));foreach($f in $staged){if($f -notin @($Paths|%{$_.Replace('\','/')})){throw "Unexpected staged file: $f"}}
$existing=@();if($head -ne $base){$existing=@(Git-Lines @('diff','--name-only','--no-renames','origin/main...HEAD'))};$changed=@($existing+$staged|Sort-Object -Unique);if(-not $changed.Count){throw 'No task changes.'};$result=& node scripts/release-risk.mjs --files @($changed);if($LASTEXITCODE){throw 'Risk classification failed or protected source was selected.'};$risk=($result -join "`n")|ConvertFrom-Json;$critical=$risk.level -eq 'critical';if($RunLocalTests){Invoke-Checked node @('scripts/codex-check.mjs','--base','origin/main')}
if($critical -and $branch -eq 'main'){$slug=($Title.ToLower()-replace '[^a-z0-9]+','-').Trim('-');Invoke-Checked git @('switch','-c',"batch-release-$slug-$(Get-Date -Format yyyyMMddHHmmss)" );$branch=@(Git-Lines @('branch','--show-current'))[0]}
if($staged.Count){Invoke-Checked git @('commit','-m',$Title)};$commit=@(Git-Lines @('rev-parse','HEAD'))[0]
if($critical){if(-not(Get-Command gh -ErrorAction SilentlyContinue)){throw 'Install and authorize GitHub CLI before critical PR submission.'};Invoke-Checked git @('push','-u','origin',$branch);$url=& gh pr view $branch --json url --jq '.url' 2>$null;if($LASTEXITCODE -or -not $url){$url=& gh pr create --base main --head $branch --title $Title --body "Critical release for owner review. CI pending. Do not auto-merge. Head SHA: $commit.";if($LASTEXITCODE){throw 'PR submission failed; reconcile remote state read-only.'}};Write-Host "HANDOFF | PR $url | SHA $commit | CI pending | no merge"}
else{Invoke-Checked git @('push','origin','HEAD:main');Write-Host "HANDOFF | main $commit | CI pending | deployment pending"}
Write-Host 'END SESSION. Do not poll GitHub or deployments.'
