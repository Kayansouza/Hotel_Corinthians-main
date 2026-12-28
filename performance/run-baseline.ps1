param(
    [Parameter(Mandatory = $true)][string]$K6Path,
    [Parameter(Mandatory = $true)][int]$JavaProcessId,
    [string]$Duration = '20s',
    [int[]]$VirtualUsers = @(1, 5, 10, 20)
)
$ErrorActionPreference = 'Stop'
$runId = Get-Date -Format 'yyyyMMdd-HHmmss'
$output = Join-Path $PSScriptRoot "results/$runId"
New-Item -ItemType Directory -Force -Path $output | Out-Null
foreach ($users in $VirtualUsers) {
    $job = Start-Job -ScriptBlock {
        param($targetId)
        $previous = $null
        while ($true) {
            $process = Get-Process -Id $targetId -ErrorAction Stop
            $now = [DateTimeOffset]::UtcNow
            if ($null -ne $previous) {
                $seconds = ($now - $previous.Time).TotalSeconds
                $cpu = 100 * ($process.CPU - $previous.CPU) / $seconds
                [PSCustomObject]@{
                    Timestamp = $now.ToString('o')
                    CpuPercentOneCore = [math]::Round($cpu, 2)
                    WorkingSetMiB = [math]::Round($process.WorkingSet64 / 1MB, 2)
                }
            }
            $previous = @{ Time = $now; CPU = $process.CPU }
            Start-Sleep -Seconds 1
        }
    } -ArgumentList $JavaProcessId
    try {
        $summary = Join-Path $output "vus-$users.json"
        & $K6Path run --quiet --summary-export $summary -e "VUS=$users" -e "DURATION=$Duration" (Join-Path $PSScriptRoot 'baseline.js')
        if ($LASTEXITCODE -ne 0) { throw "k6 terminou com código $LASTEXITCODE." }
    } finally {
        Stop-Job $job
        $samples = @(Receive-Job $job)
        Remove-Job $job
        $samples | Select-Object Timestamp,CpuPercentOneCore,WorkingSetMiB | Export-Csv -NoTypeInformation -Encoding utf8 -Path (Join-Path $output "vus-$users-resources.csv")
    }
}
Write-Output "Resultados em $output"
