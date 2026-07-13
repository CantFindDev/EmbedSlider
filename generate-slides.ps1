$basePath = Split-Path -Parent $MyInvocation.MyCommand.Path
$resourcePath = Join-Path $basePath "source\resources"
$corePath = Join-Path $resourcePath "Core"
$extensions = @('.avif', '.gif', '.jpeg', '.jpg', '.png', '.txt', '.webp')
$slides = Get-ChildItem -LiteralPath $resourcePath -File |
    Where-Object { $_.Extension.ToLowerInvariant() -in $extensions -and $_.Name -match '^\d+_' } |
    Sort-Object @{ Expression = { [int]($_.Name -replace '^([0-9]+)_.*$', '$1') } }, Name |
    ForEach-Object { $_.Name }

@{ slides = @($slides) } | ConvertTo-Json -Depth 2 | Set-Content -LiteralPath (Join-Path $corePath 'slides.json') -Encoding utf8
Write-Host "slides.json updated with $($slides.Count) slide(s)."
