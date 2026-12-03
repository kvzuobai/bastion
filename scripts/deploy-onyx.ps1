$ErrorActionPreference = "Stop"
$env:PATH = "C:\Program Files\Go\bin;$env:USERPROFILE\go\bin;$env:PATH"

$repoRoot = Split-Path -Parent $PSScriptRoot
$addr = "g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l"
$remote = "https://rpc.onyx.testnets.gno.land:443"
$chainId = "onyx-1"
$keyName = "bastion"
$pass = "bastionpass"

function Run-Gnokey($argsStr) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = (Get-Command gnokey).Source
    $psi.Arguments = $argsStr
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $p = [System.Diagnostics.Process]::Start($psi)
    $p.StandardInput.Write("$pass`n")
    $p.StandardInput.Close()
    $out = $p.StandardOutput.ReadToEnd()
    $err = $p.StandardError.ReadToEnd()
    $p.WaitForExit()
    Write-Output $out
    if ($err) { Write-Output $err }
    if ($p.ExitCode -ne 0) {
        throw "gnokey failed (exit $($p.ExitCode))"
    }
}

Write-Host "Checking Onyx balance for $addr..." -ForegroundColor Cyan
& gnokey query "bank/balances/$addr" -remote $remote

function Deploy-Pkg($pkgPath, $pkgDir) {
    Write-Host "`nDeploying $pkgPath ..." -ForegroundColor Yellow
    $argsStr = "maketx addpkg -pkgpath $pkgPath -pkgdir `"$pkgDir`" -gas-fee 5000000ugnot -gas-wanted 100000000 -max-deposit 50000000ugnot -broadcast -chainid $chainId -remote $remote -insecure-password-stdin $keyName"
    Run-Gnokey $argsStr
}

function Call-Realm($pkgPath, $func, $argsList, $send = "") {
    Write-Host "`nCalling $pkgPath.$func ..." -ForegroundColor Yellow
    $parts = @(
        "maketx call",
        "-pkgpath $pkgPath",
        "-func $func",
        "-gas-fee 2000000ugnot",
        "-gas-wanted 25000000",
        "-broadcast",
        "-chainid $chainId",
        "-remote $remote",
        "-insecure-password-stdin"
    )
    if ($send -ne "") { $parts += "-send $send" }
    foreach ($a in $argsList) {
        $escaped = $a -replace '"', '\"'
        $parts += "-args `"$escaped`""
    }
    $parts += $keyName
    Run-Gnokey ($parts -join " ")
}

# 1. Deploy pure package p/.../bastion
Deploy-Pkg "gno.land/p/$addr/bastion" "$repoRoot\gno\p\$addr\bastion"

# 2. Deploy hub realm r/.../bastion
Deploy-Pkg "gno.land/r/$addr/bastion" "$repoRoot\gno\r\$addr\bastion"

# 3. Deploy reference treasury vault realm r/.../bastion_vault
Deploy-Pkg "gno.land/r/$addr/bastion_vault" "$repoRoot\gno\r\$addr\bastion_vault"

# 4. Bootstrap Hub & Vault + Register Vault in Hub + Seed 1 demo timelock proposal + Deposit
Call-Realm "gno.land/r/$addr/bastion" "Bootstrap" @("Bastion Security Hub")
Call-Realm "gno.land/r/$addr/bastion_vault" "Bootstrap" @()
Call-Realm "gno.land/r/$addr/bastion" "RegisterRealm" @(
    "gno.land/r/$addr/bastion_vault",
    "Bastion Protected Vault",
    "Reference treasury vault with velocity rate-limiting, M-of-N timelock, and guardian pause"
)
Call-Realm "gno.land/r/$addr/bastion" "Propose" @(
    "bastion_vault",
    "raise_hourly_cap",
    "2000000ugnot",
    "60"
)
Call-Realm "gno.land/r/$addr/bastion_vault" "Deposit" @() "100000ugnot"

Write-Host "`nALL BASTION PACKAGES & REALMS DEPLOYED AND BOOTSTRAPPED ON ONYX TESTNET!" -ForegroundColor Green
