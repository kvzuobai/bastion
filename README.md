<p align="center">
  <img src="./assets/bastion-logo.svg" alt="Bastion Logo" width="128" height="128" />
</p>

<h1 align="center">Bastion</h1>

<p align="center">
  <strong>Composable Security, Access Control, Timelock &amp; Circuit-Breaker Primitive for Gno.land Realms</strong>
</p>

<p align="center">
  Built for <strong>Gnome Tavern Hackathon | Gno.land</strong> · Target Network: <strong>Onyx Testnet (<code>onyx-1</code>, Gno <code>v1.8.1-rc.1</code>)</strong>
</p>

---

## Why Bastion?

Gno.land's interrealm model (`crossing()`, `rlm.IsCurrent()`, `rlm.Previous()`, and `IsUserCall()`) is fundamentally different from EVM's implicit `msg.sender` / `tx.origin`. While `p/nt/ownable/v0` covers single-owner contracts, production DeFi, DAO, and treasury realms on Gno.land lack a reusable, composable security primitive that combines:

1. **Unforgeable Realm Authentication (`_ int, rlm realm`):** Every authority-mutating method verifies `rlm.IsCurrent()` and extracts the caller from `rlm.Previous()` - matching the Gno v1.8+ unforgeable capability pattern so foreign callers can never spoof a realm frame.
2. **Gno-Native Caller-Origin Policies (`PolicyUserOnly` / `PolicyRealmOnly` / `PolicyAny`):** Enforce whether a role may only be invoked by an EOA (`rlm.Previous().IsUserCall() == true`), only by a whitelisted crossing realm (`false`), or either - eliminating confused-deputy vulnerabilities.
3. **Hierarchical RBAC with Role Expiration:** Built-in `ADMIN`, `GUARDIAN`, `PROPOSER`, `EXECUTOR`, plus arbitrary custom roles, delegated role admins (`SetRoleAdmin`), Unix-timestamp role expiry (`GrantRoleWithExpiry`), and last-admin lockout protection.
4. **Global & Per-Scope Circuit Breaker + Velocity Rate Limiter:** Pause the entire realm or isolate a single action scope (e.g., pause `withdraw` while keeping `deposit` active). Configure fixed-window velocity caps (`CheckAndConsume`) with optional **automatic circuit-breaker tripping** (`AutoPause: true`) when anomalous outflow occurs.
5. **Timelock + M-of-N Multisig Execution Queue:** Queue sensitive actions with `minDelaySec`, `gracePeriodSec`, and `threshold` approvals. Guardians can cancel suspicious proposals before execution (`Cancel`), while execution transitions atomically via `MarkExecuted`.
6. **1-Line `gnoweb` Posture Embedding:** Any realm embedding `bastion.Guard` can call `guard.RenderSummary()` inside its own `Render(path)` to publish live security posture on `gnoweb`.

---

## Architecture & Live On-Chain Deployments (`onyx-1`)

| Component | Package / Realm Path | Live `gnoweb` Link & Proof |
| :--- | :--- | :--- |
| **Core Pure Package** | `gno.land/p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion` | [View on Onyx `gnoweb`](https://onyx.testnets.gno.land/p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion) (Block `#1593607`) |
| **Security Hub & Registry Realm** | `gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion` | [Open Live Hub Dashboard](https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion) (Block `#1593608`) |
| **Protected Treasury Vault (Reference)** | `gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion_vault` | [Open Live Protected Vault](https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion_vault) (Block `#1593609`, funded with `100,000 ugnot`) |
| **Web Security Console** | `./web` (React + TypeScript + Vite) | Connects live to `https://rpc.onyx.testnets.gno.land` + Adena Wallet |

### Verified Onyx Testnet Transactions
- **Deploy `p/.../bastion`:** Block `#1593607` (`Eg/PQs8fH8gg5u2lNfts56ESG3Rx6s7xMXBkgBYDbAg=`)
- **Deploy `r/.../bastion`:** Block `#1593608` (`aoVULRsR5LDUDTjOmZ7U1DXnO/eS1nVbYFBpKlvPcS8=`)
- **Deploy `r/.../bastion_vault`:** Block `#1593609` (`ckTJhn4XxPhiqm37FBHCn1M3q9Pl1B8vmwPtu2XCGLE=`)
- **Bootstrap Hub (`ADMIN` = `USER_ONLY`, `registry` rate-limit):** Block `#1593637` (`rCF7zCWqQJt0hTNzyhF6Um9b7iu/9IZzfqMCKCT3T0Q=`)
- **Bootstrap Vault (`withdraw` auto-pause cap `1,000,000 ugnot/hr`):** Block `#1593639` (`OpdriOGtcyFqmvEDjeGXa1QK47k211QDw3ZX/PXqxj4=`)
- **Register Vault in Hub Registry:** Block `#1593641` (`BjbwWmWljzB2Du+G1DWFyGQMMpJVpQbx3xcOUD+Y+/Y=`)
- **Queue Timelock Proposal `#1`:** Block `#1593643` (`tRoq3bXSKW2t5Gl0hLe8nX64+u+4D/WGhiQOCIVzyxg=`)
- **Deposit `100,000 ugnot` into Vault:** Block `#1593645` (`UqVcwHtg5hJoFIO+4kShxLh+hdJq3kxwQvSBu8KJ/O8=`)

---

## Quick Integration for Gno Developers

Import Bastion into any realm in under 15 lines:

```go
package myvault

import (
    "gno.land/p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion"
)

var guard *bastion.Guard

func Bootstrap(cur realm) {
    guard = bastion.NewGuard("MyVault", cur.Previous().Address())
    // Block cross-realm confused-deputy calls on ADMIN
    guard.SetRolePolicy(0, cur, bastion.RoleAdmin, bastion.PolicyUserOnly)
    // Cap withdrawals to 1,000,000 ugnot/hour and auto-pause scope if breached
    guard.SetRateLimit(0, cur, "withdraw", 1_000_000, 3600, true)
}

func Withdraw(cur realm, amount int64) {
    guard.AssertRole(0, cur, bastion.RoleExecutor)
    if err := guard.CheckAndConsume("withdraw", amount); err != nil {
        panic(err)
    }
    // ... perform transfer via chain/banker ...
}

func Render(path string) string {
    return guard.RenderSummary()
}
```

---

## Repository Structure

```text
.
├── assets/
│   └── bastion-logo.svg                 # Vector brand mark
├── gno/
│   ├── p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion/
│   │   ├── gnomod.toml
│   │   ├── bastion.gno                  # Guard constructor, event constants, RenderSummary()
│   │   ├── errors.gno                   # Sentinel errors
│   │   ├── policy.gno                   # CallerPolicy (UserOnly / RealmOnly / Any) & verifyCaller
│   │   ├── roles.gno                    # Hierarchical RBAC, expiration, last-admin protection
│   │   ├── breaker.gno                  # Global & scoped pause + auto-tripping rate limiter
│   │   ├── timelock.gno                 # Timelock + M-of-N multisig operation queue
│   │   └── bastion_test.gno             # Comprehensive GnoVM unit tests
│   └── r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/
│       ├── bastion/                     # Hub & Registry Realm (hub.gno, render.gno, json.gno, hub_test.gno)
│       └── bastion_vault/               # Reference Protected Treasury Vault (vault.gno, vault_test.gno)
├── scripts/
│   ├── test-gno.ps1                     # Runs `gno test -v` + `gno lint` across all 3 packages
│   └── deploy-onyx.ps1                  # Deploys & bootstraps all 3 packages on Onyx Testnet (onyx-1)
└── web/                                 # Web Security Console (Vite + React + TS + Adena Wallet)
```

---

## Running Locally

### 1. Run All Gno Unit Tests & Linter (`v1.8.1-rc.1`)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test-gno.ps1
```
Verified test coverage includes:
- Role hierarchy, delegated admin roles, last-admin removal protection
- Role expiration enforcement
- `PolicyUserOnly` vs `PolicyRealmOnly` across EOA and `testing.NewCodeRealm(...)` frames
- Forged/stale realm frame rejection (`!rlm.IsCurrent()`)
- Global & scoped circuit breaker + velocity rate-limiter auto-pause
- Full Timelock + M-of-N lifecycle (propose, threshold enforcement, early-execution rejection, `SkipHeights` readiness, execute, double-execute prevention, Guardian emergency cancel)
- End-to-end Hub Realm (`Render` routes + `GetStateJSON`) and Protected Treasury Vault (`chain/banker` deposit/fast-withdraw/timelocked-withdraw)

### 2. Run the Web Security Console
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173` - it connects directly to `https://rpc.onyx.testnets.gno.land` in read-only mode, and supports live transaction signing via **Adena Wallet**.

### 3. Deploy to Gno.land Onyx Testnet (`onyx-1`)
Fund the deployer key (`g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l`) via [https://faucet.gno.land/](https://faucet.gno.land/) and run:
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-onyx.ps1
```

---

## Security & Threat Model

- **Spoofed Realm Context:** Every state-mutating method requires `(_ int, rlm realm)` and checks `rlm.IsCurrent()`, preventing attackers from passing stale or foreign `realm` handles.
- **Confused Deputy Across `crossing()`:** `CallerPolicy` lets critical roles (`ADMIN`, `EXECUTOR`) enforce `PolicyUserOnly` so a compromised intermediate realm cannot silently exercise privileged authority.
- **Governance Lockout:** `RevokeRole` and `RenounceRole` explicitly forbid removing the last active `RoleAdmin`.
- **Anomalous Outflow Containment:** Velocity rate limits with `AutoPause: true` immediately trip the affected scope's circuit breaker without halting unrelated realm operations.
- **Malicious Proposal Mitigation:** Timelock `minDelaySec` + M-of-N approvals give Guardians a guaranteed window to `Cancel` malicious operations before `MarkExecuted` can succeed.

---

## License

MIT
