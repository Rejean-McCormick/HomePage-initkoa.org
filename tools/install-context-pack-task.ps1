# Register (or update) the weekly Context Pack task for the signed-in Windows user.
# Run from the initkoa repository with an already configured Git/Python environment.
[CmdletBinding()]
param(
    [ValidatePattern('^(?:[01][0-9]|2[0-3]):[0-5][0-9]$')]
    [string]$At = '05:00',

    [ValidateSet('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')]
    [string]$Day = 'Monday',

    [ValidateNotNullOrEmpty()]
    [string]$Remote = 'origin',

    [ValidateNotNullOrEmpty()]
    [string]$Branch = 'main',

    [string]$PythonExecutable,

    [switch]$RunNow
)

$ErrorActionPreference = 'Stop'
$taskName = 'kOA Context Pack Daily'
$siteRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$builder = Join-Path $PSScriptRoot 'context_pack_builder.pyw'

if (-not (Test-Path -LiteralPath $builder -PathType Leaf)) {
    throw "Builder not found: $builder"
}

# Resolve an actual interpreter, not a launcher or Windows Store alias, so
# Task Scheduler does not depend on PATH to find Python at execution time.
function Resolve-Python3 {
    param([string]$Requested)

    $candidates = @()
    if ($Requested) {
        if (Test-Path -LiteralPath $Requested -PathType Leaf) {
            $candidates += [pscustomobject]@{
                Executable = (Resolve-Path -LiteralPath $Requested).Path
                Prefix = @()
            }
        } else {
            $command = Get-Command -Name $Requested -CommandType Application -ErrorAction Stop
            $candidates += [pscustomobject]@{ Executable = $command.Source; Prefix = @() }
        }
    } else {
        $launcher = Get-Command py.exe -CommandType Application -ErrorAction SilentlyContinue
        if ($launcher) {
            $candidates += [pscustomobject]@{ Executable = $launcher.Source; Prefix = @('-3') }
        }
        $python = Get-Command python.exe -CommandType Application -ErrorAction SilentlyContinue
        if ($python) {
            $candidates += [pscustomobject]@{ Executable = $python.Source; Prefix = @() }
        }
    }

    foreach ($candidate in $candidates) {
        try {
            $prefix = @($candidate.Prefix)
            $probe = & $candidate.Executable @prefix -c 'import sys; assert sys.version_info >= (3, 10); print(sys.executable)' 2>$null
            if ($LASTEXITCODE -eq 0 -and $probe) {
                $resolved = ($probe | Select-Object -Last 1).ToString().Trim()
                if (Test-Path -LiteralPath $resolved -PathType Leaf) {
                    return (Resolve-Path -LiteralPath $resolved).Path
                }
            }
        } catch {
            # Try the next interpreter, if any.
        }
    }

    throw 'Python 3.10 or newer was not found. Supply -PythonExecutable with the full path to python.exe.'
}

# Windows passes the action Argument field as one command-line string.
# Quote each argument using the Windows argv convention, including embedded
# quotes and trailing backslashes. This covers spaces in installation paths.
function ConvertTo-WindowsArgument {
    param([AllowEmptyString()][string]$Value)
    $escaped = [regex]::Replace($Value, '(\\*)"', '$1$1\"')
    $escaped = [regex]::Replace($escaped, '(\\+)$', '$1$1')
    return '"' + $escaped + '"'
}

$pythonPath = Resolve-Python3 -Requested $PythonExecutable
# Prefer the companion windowless interpreter for a scheduled action.
$pythonwPath = Join-Path (Split-Path -Parent $pythonPath) 'pythonw.exe'
if (Test-Path -LiteralPath $pythonwPath -PathType Leaf) {
    $pythonPath = $pythonwPath
}
$arguments = @(
    $builder,
    '--daily',
    '--site-repo', $siteRoot,
    '--remote', $Remote,
    '--branch', $Branch
)
$argumentString = ($arguments | ForEach-Object { ConvertTo-WindowsArgument $_ }) -join ' '

$startTime = [datetime]::ParseExact($At, 'HH:mm', [Globalization.CultureInfo]::InvariantCulture)
$currentUser = [Security.Principal.WindowsIdentity]::GetCurrent().Name

$action = New-ScheduledTaskAction -Execute $pythonPath -Argument $argumentString -WorkingDirectory $siteRoot
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek $Day -WeeksInterval 1 -At $startTime
$principal = New-ScheduledTaskPrincipal -UserId $currentUser -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -RestartCount 2 -RestartInterval (New-TimeSpan -Minutes 30) -ExecutionTimeLimit (New-TimeSpan -Hours 2)

# Re-running this installer updates the same named task. Interactive logon
# uses the signed-in user's Git environment; no password is saved.
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings `
    -Description 'Weekly automatic Context Pack build and guarded publication for initkoa.org.' -Force | Out-Null

Write-Host "Scheduled task installed/updated: $taskName"
Write-Host "Weekly local time: $Day at $At"
Write-Host "Run as: $currentUser (only when signed in)"
Write-Host "Python: $pythonPath"
Write-Host "Site: $siteRoot"
Write-Host "Target: $Remote/$Branch"
Write-Host 'No wake timer; missed execution starts when Windows permits it.'
Write-Host "Log: $env:LOCALAPPDATA\kOA\ContextPackBuilder\logs\context-pack-daily.log"
if ($RunNow) {
    Start-ScheduledTask -TaskName $taskName
    Write-Host 'A run was requested. Check Task Scheduler and the builder log for its result.'
}
