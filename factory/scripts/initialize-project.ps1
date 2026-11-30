param(
  [Parameter(Mandatory=$true)][string]$Config,
  [string]$TargetBase='C:\Users\jason\OneDrive\Desktop\Sites',
  [string]$ProjectName,
  [switch]$InstallDependencies,
  [switch]$DryRun,
  [string]$SourceRoot
)
$ErrorActionPreference='Stop'
$generator=Join-Path $PSScriptRoot 'generate-project.mjs'
$configPath=(Resolve-Path $Config).Path
$argsList=@($generator,'--config',$configPath,'--target-base',$TargetBase)
if($ProjectName){$argsList+=@('--name',$ProjectName)}
if($SourceRoot){$argsList+=@('--source-root',(Resolve-Path $SourceRoot).Path)}
if($DryRun){$argsList+='--dry-run'}
& node @argsList
if($LASTEXITCODE -ne 0){throw 'Project validation or generation failed; destination was not created.'}
if($DryRun){exit 0}
$configData=Get-Content -Raw $configPath|ConvertFrom-Json
$name=if($ProjectName){$ProjectName}else{$configData.project.name}
$slug=($name.ToLower()-replace '[^a-z0-9]+','-').Trim('-')
$destination=Join-Path ([IO.Path]::GetFullPath($TargetBase)) $slug
if($InstallDependencies){Push-Location $destination;try{pnpm install;if($LASTEXITCODE -ne 0){throw 'pnpm install failed.'}}finally{Pop-Location}}
Write-Output "Generated local workspace: $destination"
Write-Output 'No GitHub repository, Vercel project, publication, or deployment was created.'
