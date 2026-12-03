# Bastion - DoraHacks Submission Kit (Gnome Tavern Hackathon)

## 1. Project Metadata (Copy-Paste to DoraHacks)

- **Project Name:** `Bastion` *(no "Gno" prefix)*
- **Tagline (Short Description):**
  > Composable RBAC, crossing-aware Caller Policies, Timelock M-of-N Multisig, and auto-tripping Circuit Breakers for Gno.land Realms.
- **Live Testnet Deployment URLs (`onyx-1`):**
  - **Primary Live Realm (`gnoweb`):** `https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion`
  - **Reference Protected Treasury Vault:** `https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion_vault`
  - **Reusable Pure Package (`p/`):** `https://onyx.testnets.gno.land/p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion`
- **Public Code Repository:** `https://github.com/kvzuobai/bastion`
- **Demo Video URL:** `<INSERT_YOUR_YOUTUBE_OR_LOOM_URL>`

---

## 2. Full Project Description (DoraHacks BUIDL Body)

### Problem
Gno.land's interrealm architecture (`crossing()`, `rlm.IsCurrent()`, `rlm.Previous()`, and `IsUserCall()`) offers explicit capability-based security that is fundamentally safer than EVM's implicit `msg.sender` / `tx.origin`. However, on `onyx-1` / `gnoland-1`, builders currently only have single-owner `p/nt/ownable/v0` and must hand-roll ad-hoc access checks, timelocks, and pause switches in every DeFi, DAO, or treasury realm.

### Solution - Bastion
**Bastion** is a composable, zero-unsafe-dependency security and governance primitive built natively for Gno `v1.8.1-rc.1`:

1. **Unforgeable Realm Auth (`_ int, rlm realm`):** Every state-mutating method verifies `rlm.IsCurrent()` and extracts the principal from `rlm.Previous()` - matching the core Gno v1.8+ unforgeable capability pattern.
2. **Gno-Native Caller Policies (`USER_ONLY` / `REALM_ONLY` / `ANY`):** Enforces `rlm.Previous().IsUserCall()` per role to block cross-realm confused-deputy escalations.
3. **Hierarchical RBAC + Role Expiration:** Built-in `ADMIN`, `GUARDIAN`, `PROPOSER`, `EXECUTOR`, arbitrary custom roles, delegated `SetRoleAdmin`, Unix-timestamp role expiry, and last-admin lockout prevention.
4. **Global & Per-Scope Circuit Breaker + Velocity Rate Limiter:** Isolate and pause individual action scopes (e.g., `withdraw`) without halting unrelated functions, with optional automatic circuit-breaker tripping (`AutoPause: true`) when anomalous outflow exceeds a time window.
5. **Timelock + M-of-N Multisig Execution Queue:** Queue privileged actions with `minDelaySec`, `gracePeriodSec`, approval threshold, and Guardian emergency `Cancel`.
6. **1-Line `gnoweb` Integration:** Any host realm can embed `guard.RenderSummary()` inside its own `Render(path)`.

### What Is Deployed Live on Onyx Testnet (`onyx-1`)
- **`gno.land/p/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion`** (Block `#1593607`) - Pure composable package with 100% passing GnoVM unit tests & `gno lint`.
- **`gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion`** (Block `#1593608`) - Live Security Hub, multi-route `gnoweb` dashboard (`mux` + `txlink`), Protected Realms registry, and `GetStateJSON()` query endpoint.
- **`gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion_vault`** (Block `#1593609`) - Reference Treasury Vault importing `p/.../bastion` and `chain/banker`, funded with `100,000 ugnot`, enforcing velocity-capped fast withdrawals, timelocked large withdrawals, and Guardian pause.
- **Web Security Console (`./web`):** React + TypeScript console querying live Onyx Testnet RPC (`vm/qeval` & `vm/qrender`) and signing governance actions via Adena Wallet.

---

## 3. 90-Second Demo Video Script

| Time | Screen | Talking Points |
| :---: | :--- | :--- |
| **0:00 – 0:15** | `https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion` | Introduce **Bastion** - a composable security & governance primitive built natively for Gno v1.8+ (`rlm.IsCurrent()`, `crossing()` policies, Timelock M-of-N, and auto-tripping Circuit Breakers). Show live `gnoweb` dashboard and `txlink` buttons. |
| **0:15 – 0:35** | `https://onyx.testnets.gno.land/r/g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l/bastion_vault` | Show the **Protected Treasury Vault** importing `p/.../bastion`, holding `100,000 ugnot` live on Onyx Testnet, with `withdraw` rate-limit (`1,000,000 ugnot/hr`, `AutoPause=true`) and 1-line `guard.RenderSummary()`. |
| **0:35 – 1:05** | Bastion Web Security Console (`http://localhost:5173` or hosted URL) | Click through all 4 tabs pulling live state from `rpc.onyx.testnets.gno.land`: (1) Overview & Rate Limiter + Import snippet, (2) Roles & `USER_ONLY` Crossing Policies, (3) Timelock Queue showing Proposal `#1`, (4) Protected Realms Registry & live `gnoweb` preview. Mention Adena Wallet signing support. |
| **1:05 – 1:30** | Terminal running `.\scripts\test-gno.ps1` | Run the full GnoVM test & lint suite (`v1.8.1-rc.1`) showing all 9 tests passing (including forged realm rejection, `PolicyUserOnly` vs `PolicyRealmOnly`, rate-limit auto-pause, and full Timelock lifecycle). Wrap up! |

---

## 4. Optional: Host Web Console Publicly (1 Command)

### Vercel
```bash
cd web
npx vercel --prod
```

### Cloudflare Pages
```bash
cd web
npm run build
npx wrangler pages deploy dist --project-name bastion-console
```
