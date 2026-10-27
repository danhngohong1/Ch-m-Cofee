# Script cai dat / dong bo toan bo Plugins va Skills vao Google Antigravity (~/.gemini/config/)
param (
    [string]$TargetPluginsDir = "$env:USERPROFILE\.gemini\config\plugins",
    [string]$TargetSkillsDir  = "$env:USERPROFILE\.gemini\config\skills"
)

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " [Google Antigravity] Dong bo 3,079 Skills & 13 Plugins" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

if (-not (Test-Path $TargetPluginsDir)) {
    New-Item -ItemType Directory -Path $TargetPluginsDir -Force | Out-Null
}
if (-not (Test-Path $TargetSkillsDir)) {
    New-Item -ItemType Directory -Path $TargetSkillsDir -Force | Out-Null
}

$CurrentDir = Split-Path -Parent $PSScriptRoot
$PluginsSource = Join-Path $CurrentDir "plugins"
$SkillsSource  = Join-Path $CurrentDir "skills"
$RulesSource   = Join-Path $CurrentDir "rules"

Write-Host ">> Dong bo Plugins sang: $TargetPluginsDir"
if (Test-Path $PluginsSource) {
    $plugins = Get-ChildItem -Path $PluginsSource -Directory
    $count = 0
    foreach ($p in $plugins) {
        $dest = Join-Path $TargetPluginsDir $p.Name
        Copy-Item -Path $p.FullName -Destination $dest -Recurse -Force
        $count++
    }
    Write-Host ">> Da dong bo thanh cong $count plugins!" -ForegroundColor Green
}

Write-Host ">> Dong bo Standalone Skills sang: $TargetSkillsDir"
if (Test-Path $SkillsSource) {
    $skills = Get-ChildItem -Path $SkillsSource -Directory
    $scount = 0
    foreach ($s in $skills) {
        $dest = Join-Path $TargetSkillsDir $s.Name
        Copy-Item -Path $s.FullName -Destination $dest -Recurse -Force
        $scount++
    }
    Write-Host ">> Da dong bo thanh cong $scount standalone skills!" -ForegroundColor Green
}

$agKitRules = "$TargetPluginsDir\antigravity-kit-plugin\rules"
if (Test-Path $agKitRules) {
    Copy-Item -Path "$RulesSource\AGENTS.md" -Destination "$agKitRules\AGENTS.md" -Force
    Copy-Item -Path "$RulesSource\SOUL.md" -Destination "$agKitRules\SOUL.md" -Force
    Write-Host ">> Da cap nhat rules AGENTS.md va SOUL.md vao Antigravity Kit!" -ForegroundColor Yellow
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Hoan tat cai dat! Hay khoi dong lai Antigravity de su dung." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
