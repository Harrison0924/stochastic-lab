[CmdletBinding()]
param([string]$Message,[switch]$Fast,[switch]$DryRun)
$ErrorActionPreference = 'Stop'
Get-Command git | Out-Null
function Invoke-LabGit {
    & git @args
    if ($LASTEXITCODE) { throw "Git failed during $($args[0])" }
}
function Test-LabFile($path) {
    if ($path -match '(^|/)(\.env($|\.)|\.aws/|\.ssh/|\.npmrc$|credentials|secrets?\.|id_(rsa|ed25519)|.*\.(key|pem|pfx|p12|sqlite3?|db|kdbx)(-|$))') {
        throw "Private file risk: $path"
    }
}
function Test-LabLine($line) {
    if ($line -cmatch '-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|https?://[^/\s]+:[^/\s]+@|(?i)^\+?\s*(export\s+)?(LAB_PROXY_TOKEN|DJANGO_SECRET_KEY|PASSWORD|AWS_SECRET_ACCESS_KEY)\s*=\s*["'']?[A-Za-z0-9_/+=.-]{16,}') {
        throw 'Possible secret in outgoing changes. Review locally.'
    }
}
function Test-LabHistory {
    foreach ($rev in (Invoke-LabGit rev-list origin/main..HEAD)) {
        foreach ($name in (Invoke-LabGit diff-tree -m -r --no-commit-id --name-only $rev)) { Test-LabFile $name }
        Invoke-LabGit show --format=%B --no-ext-diff -m $rev | ForEach-Object { if (!$_.StartsWith('-')) { Test-LabLine $_ } }
    }
}
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    if ((Invoke-LabGit branch --show-current) -ne 'main') { throw 'Expected main.' }
    $pattern = '^(https://github\.com/|git@github\.com:)Harrison0924/stochastic-lab(\.git)?$'
    $urls = @(Invoke-LabGit remote get-url --push --all origin)
    if ($urls.Count -ne 1 -or $urls[0] -notmatch $pattern -or (Invoke-LabGit remote get-url origin) -notmatch $pattern) { throw 'Unexpected origin.' }
    Invoke-LabGit status --short --branch
    if (Invoke-LabGit ls-files -u) { throw 'Resolve conflicts first.' }
    foreach ($marker in 'MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply') {
        if (Test-Path (Invoke-LabGit rev-parse --git-path $marker)) { throw 'Finish pending Git operation.' }
    }
    if (!$DryRun) { Invoke-LabGit fetch origin main }
    Invoke-LabGit merge-base --is-ancestor origin/main HEAD
    $pending = @(Invoke-LabGit ls-files --modified --others --exclude-standard)
    $pending += @(Invoke-LabGit diff --cached --name-only)
    foreach ($name in $pending) { Test-LabFile $name }
    Test-LabHistory
    if ($pending.Count -and !$DryRun) {
        if ([string]::IsNullOrWhiteSpace($Message)) { throw 'Supply -Message for new changes.' }
        Test-LabLine $Message
        Invoke-LabGit add -A
    }
    Invoke-LabGit diff --cached --stat
    Invoke-LabGit diff --cached --check
    Invoke-LabGit diff --cached | ForEach-Object { if ($_.StartsWith('+')) { Test-LabLine $_ } }
    if ($DryRun) { Write-Host 'Local preview. Unstaged contents are scanned at publish time.'; return }
    if (!$Fast) {
        & .\.venv\Scripts\python.exe backend/manage.py test lab
        if ($LASTEXITCODE) { throw 'Backend tests failed.' }
        Push-Location frontend
        try {
            & npm.cmd run build
            if ($LASTEXITCODE) { throw 'Build failed.' }
        } finally { Pop-Location }
    }
    if (Invoke-LabGit diff --cached --name-only) { Invoke-LabGit commit -m $Message }
    if (Invoke-LabGit status --porcelain) { throw 'Uncommitted files remain.' }
    Test-LabHistory
    $sha = Invoke-LabGit rev-parse HEAD
    Invoke-LabGit push origin ($sha + ':refs/heads/main')
    Write-Host "Published $sha"
} finally { Pop-Location }
