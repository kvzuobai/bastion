$ErrorActionPreference = "Stop"
$env:PATH = "C:\Program Files\Go\bin;$env:USERPROFILE\go\bin;$env:PATH"

$gnoRoot = "$env:USERPROFILE\go\pkg\mod\github.com\gnolang\gno@v1.8.1-rc.1"
if (-not (Test-Path $gnoRoot)) {
    throw "Gno module cache not found at $gnoRoot. Run: go install github.com/gnolang/gno/gnovm/cmd/gno@v1.8.1-rc.1"
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$addr = "g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l"
$stage = "$env:TEMP\bastion-gno-workspace"

Set-Location $env:TEMP
if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
New-Item -ItemType Directory -Force -Path "$stage\gno.land\p" | Out-Null
New-Item -ItemType Directory -Force -Path "$stage\gno.land\r" | Out-Null
New-Item -ItemType File -Force -Path "$stage\gnowork.toml" | Out-Null

# Copy standard library example packages
foreach ($ns in @("nt", "moul", "onbloc")) {
    Copy-Item -Recurse -Force "$gnoRoot\examples\gno.land\p\$ns" "$stage\gno.land\p\$ns"
}

# Copy Bastion packages & realms
Copy-Item -Recurse -Force "$repoRoot\gno\p\$addr" "$stage\gno.land\p\$addr"
Copy-Item -Recurse -Force "$repoRoot\gno\r\$addr" "$stage\gno.land\r\$addr"

$targets = @(
    "$stage\gno.land\p\$addr\bastion",
    "$stage\gno.land\r\$addr\bastion",
    "$stage\gno.land\r\$addr\bastion_vault"
)

foreach ($t in $targets) {
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TESTING & LINTING: $t" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Set-Location $t
    & gno test -v -root-dir $gnoRoot .
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & gno lint -root-dir $gnoRoot .
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "`nALL BASTION GNO PACKAGES & REALMS PASSED TESTS AND LINT!" -ForegroundColor Green
