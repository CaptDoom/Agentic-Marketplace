param(
    [switch]$SeedDemo
)

$ErrorActionPreference = "Stop"

function Get-EnvMap {
    param(
        [string]$EnvFile
    )

    $values = @{}
    if (-not (Test-Path $EnvFile)) {
        return $values
    }

    foreach ($line in Get-Content $EnvFile) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#")) {
            continue
        }

        $parts = $trimmed -split "=", 2
        if ($parts.Length -eq 2) {
            $values[$parts[0]] = $parts[1]
        }
    }

    return $values
}

function Parse-DatabaseUrl {
    param(
        [string]$DatabaseUrl
    )

    $pattern = '^postgresql:\/\/(?<user>[^:\/]+):(?<password>[^@]+)@(?<host>[^:\/]+):(?<port>\d+)\/(?<database>[A-Za-z0-9_\-]+)$'
    $match = [regex]::Match($DatabaseUrl, $pattern)
    if (-not $match.Success) {
        throw "DATABASE_URL must look like postgresql://user:password@host:port/database"
    }

    return @{
        User = $match.Groups["user"].Value
        Password = $match.Groups["password"].Value
        Host = $match.Groups["host"].Value
        Port = [int]$match.Groups["port"].Value
        Database = $match.Groups["database"].Value
    }
}

function Test-Command {
    param(
        [string]$Path
    )

    return [bool](Get-Command $Path -ErrorAction SilentlyContinue)
}

function Test-PortListening {
    param(
        [int]$Port
    )

    try {
        return Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop | Select-Object -First 1
    }
    catch {
        return $null
    }
}

function Resolve-PythonCommand {
    param(
        [string]$BackendDir
    )

    $candidates = @(
        @{ Exe = (Join-Path $BackendDir "venv\Scripts\python.exe"); PrefixArgs = @() },
        @{ Exe = "python"; PrefixArgs = @() },
        @{ Exe = "py"; PrefixArgs = @("-3") }
    )

    foreach ($candidate in $candidates) {
        if ($candidate.Exe -ne "python" -and $candidate.Exe -ne "py" -and -not (Test-Path $candidate.Exe)) {
            continue
        }

        try {
            & $candidate.Exe @($candidate.PrefixArgs + @("-c", "import uvicorn")) *> $null
            if ($LASTEXITCODE -eq 0) {
                return $candidate
            }
        }
        catch {
        }
    }

    throw "Could not find a Python interpreter with uvicorn installed."
}

function Ensure-Cluster {
    param(
        [string]$InitDb,
        [string]$DataDir,
        [string]$User,
        [string]$Password
    )

    if (Test-Path (Join-Path $DataDir "PG_VERSION")) {
        return
    }

    Write-Host "Initializing local PostgreSQL cluster in $DataDir"
    $pwFile = Join-Path $env:TEMP "marketplace-pgpass-$PID.txt"
    try {
        Set-Content -Path $pwFile -Value $Password -NoNewline
        & $InitDb -D $DataDir -U $User -A scram-sha-256 "--pwfile=$pwFile" | Out-Host
        if ($LASTEXITCODE -ne 0) {
            throw "initdb failed"
        }
    }
    finally {
        if (Test-Path $pwFile) {
            Remove-Item $pwFile -Force
        }
    }
}

function Ensure-PostgresRunning {
    param(
        [string]$PgCtl,
        [string]$PgIsReady,
        [string]$DataDir,
        [string]$LogFile,
        [string]$DbHost,
        [int]$Port,
        [string]$User
    )

    $listener = Test-PortListening -Port $Port
    if (-not $listener) {
        Write-Host "Starting local PostgreSQL on $DbHost`:$Port"
        & $PgCtl -D $DataDir -l $LogFile -o "`"-p $Port`"" start | Out-Host
        if ($LASTEXITCODE -ne 0) {
            throw "pg_ctl start failed"
        }
    }

    for ($i = 0; $i -lt 20; $i++) {
        & $PgIsReady -h $DbHost -p $Port -U $User *> $null
        if ($LASTEXITCODE -eq 0) {
            return
        }
        Start-Sleep -Milliseconds 500
    }

    throw "PostgreSQL did not become ready on $DbHost`:$Port"
}

function Ensure-Database {
    param(
        [string]$Psql,
        [string]$CreateDb,
        [string]$DbHost,
        [int]$Port,
        [string]$User,
        [string]$Database
    )

    $exists = & $Psql -h $DbHost -p $Port -U $User -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$Database'"
    if ($LASTEXITCODE -ne 0) {
        throw "Could not query PostgreSQL for database existence"
    }

    if ($exists.Trim() -ne "1") {
        Write-Host "Creating database '$Database'"
        & $CreateDb -h $DbHost -p $Port -U $User $Database | Out-Host
        if ($LASTEXITCODE -ne 0) {
            throw "createdb failed"
        }
    }
}

function Ensure-ApiPortAvailable {
    param(
        [int]$Port
    )

    $listener = Test-PortListening -Port $Port
    if (-not $listener) {
        return
    }

    $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" |
        Select-Object -First 1 ProcessId, Name, CommandLine

    if ($process.CommandLine -match "uvicorn" -and $process.CommandLine -match "main:app") {
        throw "API is already running on port $Port with PID $($process.ProcessId). Stop it before using this script."
    }

    throw "Port $Port is already in use by PID $($process.ProcessId) ($($process.Name))."
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$envFile = Join-Path $root ".env"
$envMap = Get-EnvMap -EnvFile $envFile
$databaseUrl = $envMap["DATABASE_URL"]

if (-not $databaseUrl) {
    $databaseUrl = "postgresql://postgres:password@localhost:5433/agora"
}

$db = Parse-DatabaseUrl -DatabaseUrl $databaseUrl

$pgBin = "C:\Program Files\PostgreSQL\16\bin"
$pgCtl = Join-Path $pgBin "pg_ctl.exe"
$pgIsReady = Join-Path $pgBin "pg_isready.exe"
$initDb = Join-Path $pgBin "initdb.exe"
$psql = Join-Path $pgBin "psql.exe"
$createDb = Join-Path $pgBin "createdb.exe"
$dataDir = Join-Path $root "postgres-local"
$logFile = Join-Path $dataDir "postgres.log"

foreach ($tool in @($pgCtl, $pgIsReady, $initDb, $psql, $createDb)) {
    if (-not (Test-Path $tool)) {
        throw "Missing PostgreSQL tool: $tool"
    }
}

$env:PGPASSWORD = $db.Password

Ensure-Cluster -InitDb $initDb -DataDir $dataDir -User $db.User -Password $db.Password
Ensure-PostgresRunning -PgCtl $pgCtl -PgIsReady $pgIsReady -DataDir $dataDir -LogFile $logFile -DbHost $db.Host -Port $db.Port -User $db.User
Ensure-Database -Psql $psql -CreateDb $createDb -DbHost $db.Host -Port $db.Port -User $db.User -Database $db.Database
Ensure-ApiPortAvailable -Port 8000

$python = Resolve-PythonCommand -BackendDir $backendDir
$env:DATABASE_URL = $databaseUrl

Write-Host "PostgreSQL ready on $($db.Host):$($db.Port), database '$($db.Database)'"
Write-Host "Starting API on http://127.0.0.1:8000"
if ($SeedDemo) {
    Write-Host "Seed the API after startup with: python ..\\demo.py"
}

Push-Location $backendDir
try {
    & $python.Exe @($python.PrefixArgs + @("-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"))
}
finally {
    Pop-Location
}
