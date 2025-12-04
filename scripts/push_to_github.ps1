# Push helper for Windows PowerShell
# Usage: Open PowerShell in repo root and run: .\scripts\push_to_github.ps1
# This script requires Git installed locally and a GitHub Personal Access Token (PAT) if using HTTPS.

function ExitOnError($code, $msg) {
    if ($code -ne 0) {
        Write-Host "ERROR: $msg" -ForegroundColor Red
        exit $code
    }
}

# Ensure running from repo root
$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $repoRoot

Write-Host "Working directory: $(Get-Location)"

# Check git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Git is not installed or not in PATH. Please install Git for Windows: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Initialize repo if needed
if (-not (Test-Path ".git")) {
    Write-Host "Initializing git repository..."
    git init
    ExitOnError $LASTEXITCODE "git init failed"
} else {
    Write-Host ".git exists — repository already initialized." -ForegroundColor Cyan
}

# Configure user if not set
$curName = git config user.name
$curEmail = git config user.email
if (-not $curName) {
    git config user.name "Your Name"
    Write-Host "Set git user.name to 'Your Name' (edit locally as needed)" -ForegroundColor Yellow
}
if (-not $curEmail) {
    git config user.email "you@example.com"
    Write-Host "Set git user.email to 'you@example.com' (edit locally as needed)" -ForegroundColor Yellow
}

# Add or update remote
$remoteName = 'origin'
$remoteUrl = 'https://github.com/jayeshphale/ai-ref-system.git'
$existingRemote = git remote get-url $remoteName 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "Remote '$remoteName' exists: $existingRemote" -ForegroundColor Cyan
    if ($existingRemote -ne $remoteUrl) {
        Write-Host "Updating remote '$remoteName' to $remoteUrl"
        git remote set-url $remoteName $remoteUrl
        ExitOnError $LASTEXITCODE "Failed to set remote URL"
    }
} else {
    Write-Host "Adding remote '$remoteName' -> $remoteUrl"
    git remote add $remoteName $remoteUrl
    ExitOnError $LASTEXITCODE "Failed to add remote"
}

# Add all and commit
Write-Host "Staging all files..."
git add --all
ExitOnError $LASTEXITCODE "git add failed"

# If there is no commit yet, create one
$hasCommit = git rev-parse --verify HEAD 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Creating initial commit..."
    git commit -m "Initial commit: AI RFP system"
    ExitOnError $LASTEXITCODE "git commit failed"
} else {
    Write-Host "Repository already has commits. Creating an incremental commit if there are staged changes..."
    git commit -m "chore: update project files" 2>$null
    # ignore error if there's nothing to commit
}

# Ensure branch is main
git branch -M main
ExitOnError $LASTEXITCODE "Failed to set branch to main"

Write-Host "About to push to remote '$remoteName' ($remoteUrl).\nIf prompted, use your GitHub username and a Personal Access Token (PAT) as the password for HTTPS authentication.\nAlternatively, configure SSH keys and an SSH remote URL before running this script." -ForegroundColor Yellow

# Push to origin main
git push -u $remoteName main
if ($LASTEXITCODE -ne 0) {
    Write-Host "git push failed. Common reasons: authentication required (use PAT), network issues, or remote branch protection." -ForegroundColor Red
    Write-Host "If you use a GitHub PAT, when prompted for password enter the token. See: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token" -ForegroundColor Yellow
    exit 1
}

Write-Host "Push to GitHub completed successfully." -ForegroundColor Green
Write-Host "Open https://github.com/jayeshphale/ai-ref-system to confirm." -ForegroundColor Cyan
