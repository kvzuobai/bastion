import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Shield,
  ShieldAlert,
  Terminal,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DEFAULT_HUB_PATH,
  DEFAULT_PKG_PATH,
  DEFAULT_RPC,
  DEFAULT_VAULT_PATH,
  HubState,
  fetchChainStatus,
  fetchHubState,
  fetchRenderMarkdown,
  fetchVaultBalance,
} from './lib/gnoRpc';
import { AdenaAccount, callRealmViaAdena, connectAdena, isAdenaInstalled } from './lib/adena';
import { IsometricSchematic } from './components/IsometricSchematic';

type TabKey = 'overview' | 'roles' | 'timelock' | 'registry';

function shortAddr(addr: string): string {
  if (!addr || addr.length < 16) return addr || '-';
  return `${addr.slice(0, 10)}…${addr.slice(-6)}`;
}

export default function App() {
  const [rpcUrl, setRpcUrl] = useState(DEFAULT_RPC);
  const [hubPath, setHubPath] = useState(DEFAULT_HUB_PATH);
  const [tab, setTab] = useState<TabKey>('overview');

  const [chainInfo, setChainInfo] = useState<{ network: string; height: string } | null>(null);
  const [state, setState] = useState<HubState | null>(null);
  const [vaultBalance, setVaultBalance] = useState<number>(0);
  const [renderPreview, setRenderPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [account, setAccount] = useState<AdenaAccount | null>(null);
  const [txPending, setTxPending] = useState(false);

  // Forms
  const [grantRole, setGrantRole] = useState('GUARDIAN');
  const [grantAddr, setGrantAddr] = useState('');
  const [grantExpiry, setGrantExpiry] = useState('0');
  const [policyRole, setPolicyRole] = useState('ADMIN');
  const [policyVal, setPolicyVal] = useState('USER_ONLY');

  const [pauseReason, setPauseReason] = useState('incident response drill');
  const [propTarget, setPropTarget] = useState('bastion_vault');
  const [propAction, setPropAction] = useState('raise_hourly_cap');
  const [propPayload, setPropPayload] = useState('2000000ugnot');
  const [propDelay, setPropDelay] = useState('60');

  const [regPath, setRegPath] = useState(DEFAULT_VAULT_PATH);
  const [regLabel, setRegLabel] = useState('Bastion Vault');
  const [regDesc, setRegDesc] = useState('Protected treasury vault with rate-limit & timelock');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [status, hub, vBal, md] = await Promise.all([
        fetchChainStatus(rpcUrl),
        fetchHubState(rpcUrl, hubPath),
        fetchVaultBalance(rpcUrl, DEFAULT_VAULT_PATH),
        fetchRenderMarkdown(rpcUrl, hubPath, ''),
      ]);
      setChainInfo(status);
      setState(hub);
      setVaultBalance(vBal);
      setRenderPreview(md);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [rpcUrl, hubPath]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleConnect = async () => {
    setError(null);
    try {
      const acc = await connectAdena();
      setAccount(acc);
      setNotice(`Connected Adena Wallet: ${shortAddr(acc.address)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const execTx = async (func: string, args: string[], pkgPath = hubPath) => {
    if (!account) {
      setError('Connect Adena Wallet first to sign transactions.');
      return;
    }
    setTxPending(true);
    setError(null);
    setNotice(null);
    try {
      const hash = await callRealmViaAdena({
        caller: account.address,
        pkgPath,
        func,
        args,
      });
      setNotice(`Transaction submitted (${func}): ${hash}`);
      setTimeout(() => {
        loadAll();
      }, 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setTxPending(false);
    }
  };

  const isPaused = Boolean(state?.globalPause?.paused);
  const totalRoles = state?.roles?.length ?? 4;
  const totalOps = state?.operations?.length ?? 0;
  const pendingOps = state?.operations?.filter((o) => o.status === 'PENDING').length ?? 0;
  const vaultGnot = (vaultBalance / 1_000_000).toFixed(2);
  const gnowebHubUrl = `https://onyx.testnets.gno.land/${hubPath.replace(/^gno\.land\//, '')}`;

  return (
    <div className="app-shell">
      {/* === TOP NAVIGATION BAR === */}
      <header className="topbar">
        <div className="brand">
          <img src="/bastion-logo.svg" alt="Bastion Logo" />
          <div>
            <div className="brand-name">BASTION // GNO.LAND</div>
            <div className="brand-sub">COMPOSABLE REALM SECURITY PRIMITIVE v0.9</div>
          </div>
        </div>
        <div className="topbar-right">
          <span className={`pill ${chainInfo ? 'ok' : ''}`}>
            <Activity size={12} />
            {chainInfo ? `${chainInfo.network} #${chainInfo.height}` : 'SYNCING RPC…'}
          </span>
          <a className="btn sm" href={gnowebHubUrl} target="_blank" rel="noreferrer">
            GNOWEB <ArrowUpRight size={13} />
          </a>
          {account ? (
            <span className="pill ok">
              <Wallet size={12} />
              {shortAddr(account.address)}
            </span>
          ) : (
            <button className="btn primary sm" onClick={handleConnect}>
              <Wallet size={13} />
              {isAdenaInstalled() ? 'CONNECT ADENA' : 'INSTALL ADENA'}
            </button>
          )}
        </div>
      </header>

      {/* === HERO BLUEPRINT SECTION === */}
      <section className="hero-grid">
        <div>
          <div className="hero-badge">
            <span className="hero-badge-tag">ONYX-1</span>
            <span>LIVE ON-CHAIN SECURITY INFRASTRUCTURE</span>
            <span>◆</span>
          </div>

          <h1 className="hero-title">
            Realm Security
            <br />
            Infrastructure
          </h1>

          <div className="hero-divider">
            <span className="orange-dot" />
            <p className="hero-lead">
              Drop-in composable protection for any Gno.land realm. Built natively on{' '}
              <code>rlm.IsCurrent()</code> and <code>crossing()</code> boundaries.
            </p>
          </div>

          <div className="feature-chips">
            <div className="feature-chip">
              <span className="feature-chip-icon">↗</span>
              <span>Enforce USER_ONLY &amp; REALM_ONLY crossing policies</span>
            </div>
            <div className="feature-chip">
              <span className="feature-chip-icon">↗</span>
              <span>Auto-trip circuit breakers on velocity breaches</span>
            </div>
            <div className="feature-chip">
              <span className="feature-chip-icon">↗</span>
              <span>Timelocked M-of-N multisig with guardian cancel</span>
            </div>
          </div>

          <div className="hero-actions">
            <button className="btn primary" onClick={() => setTab('timelock')}>
              INSPECT TIMELOCK QUEUE
            </button>
            <a
              className="btn"
              href={`https://onyx.testnets.gno.land/${DEFAULT_VAULT_PATH.replace(/^gno\.land\//, '')}`}
              target="_blank"
              rel="noreferrer"
            >
              OPEN VAULT REALM <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <IsometricSchematic
          network={chainInfo?.network ?? 'onyx-1'}
          blockHeight={chainInfo?.height ?? '--'}
          isPaused={isPaused}
          roleCount={totalRoles}
          pendingOps={pendingOps}
          minDelaySec={state?.timelock?.minDelaySec ?? 60}
          vaultGnot={vaultGnot}
        />
      </section>

      {/* === LIVE RPC TARGET BAR === */}
      <div className="target-bar">
        <input
          className="input"
          value={rpcUrl}
          onChange={(e) => setRpcUrl(e.target.value)}
          placeholder="RPC Endpoint (e.g. https://rpc.onyx.testnets.gno.land)"
        />
        <input
          className="input"
          value={hubPath}
          onChange={(e) => setHubPath(e.target.value)}
          placeholder="Bastion Hub Realm Path"
        />
        <button className="btn" onClick={loadAll} disabled={loading}>
          <RefreshCw size={13} />
          {loading ? 'SYNCING…' : 'SYNC LIVE'}
        </button>
      </div>

      {error && (
        <div className="banner error">
          <strong>[ERROR]</strong> {error}
        </div>
      )}
      {notice && (
        <div className="banner success">
          <strong>[OK]</strong> {notice}
        </div>
      )}

      {/* === 4-CELL TELEMETRY STRIP === */}
      <section className="stats-grid">
        <div className="stat-cell">
          <div className="stat-label">
            <Shield size={12} /> CIRCUIT BREAKER
          </div>
          <div className="stat-value" style={{ color: isPaused ? 'var(--red)' : 'var(--green)' }}>
            {state ? (isPaused ? 'PAUSED' : 'ACTIVE') : '--'}
          </div>
          <div className="stat-sub">
            {isPaused
              ? state?.globalPause?.reason || 'Global pause active'
              : `${state?.pausedScopes?.length ?? 0} scoped breakers tripped`}
          </div>
        </div>

        <div className="stat-cell">
          <div className="stat-label">
            <Users size={12} /> RBAC &amp; POLICIES
          </div>
          <div className="stat-value">{totalRoles} ROLES</div>
          <div className="stat-sub">ADMIN enforced USER_ONLY</div>
        </div>

        <div className="stat-cell">
          <div className="stat-label">
            <Clock size={12} /> TIMELOCK QUEUE
          </div>
          <div className="stat-value">
            {pendingOps} / {totalOps}
          </div>
          <div className="stat-sub">
            {state?.timelock?.minDelaySec ?? 60}s delay · {state?.timelock?.threshold ?? 1}-of-N
          </div>
        </div>

        <div className="stat-cell">
          <div className="stat-label">
            <Lock size={12} /> VAULT CUSTODY
          </div>
          <div className="stat-value">{vaultGnot} GNOT</div>
          <div className="stat-sub">{vaultBalance.toLocaleString()} ugnot live on onyx-1</div>
        </div>
      </section>

      {/* === CONSOLE TABS === */}
      <nav className="tabs">
        <button className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          <ShieldAlert size={13} /> 01 // OVERVIEW &amp; BREAKER
        </button>
        <button className={`tab ${tab === 'roles' ? 'active' : ''}`} onClick={() => setTab('roles')}>
          <Users size={13} /> 02 // ROLES &amp; POLICIES
        </button>
        <button className={`tab ${tab === 'timelock' ? 'active' : ''}`} onClick={() => setTab('timelock')}>
          <Clock size={13} /> 03 // TIMELOCK QUEUE
        </button>
        <button className={`tab ${tab === 'registry' ? 'active' : ''}`} onClick={() => setTab('registry')}>
          <Layers size={13} /> 04 // REGISTRY &amp; GNOWEB
        </button>
      </nav>

      {tab === 'overview' && (
        <div className="two-col">
          <div className="card">
            <h2 className="section-title">
              <Activity size={14} /> VELOCITY RATE LIMITERS
            </h2>
            {state?.rateLimits && state.rateLimits.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {state.rateLimits.map((rl) => {
                  const used = rl.maxAmount - rl.remaining;
                  const pct = Math.min(100, Math.round((used / rl.maxAmount) * 100));
                  return (
                    <div key={rl.scope} style={{ padding: 12, background: 'var(--bg)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono">
                          SCOPE // <strong>{rl.scope}</strong>
                        </span>
                        <span className={`pill ${rl.autoPause ? 'warn' : ''}`}>
                          {rl.autoPause ? 'AUTO-PAUSE ON TRIP' : 'HARD CAP'}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div
                        className="mono"
                        style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, color: 'var(--muted)' }}
                      >
                        <span>
                          USED: {used.toLocaleString()} / {rl.maxAmount.toLocaleString()}
                        </span>
                        <span>WINDOW: {rl.windowSec}s</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="stat-sub">No rate limits loaded yet.</p>
            )}

            <h2 className="section-title" style={{ marginTop: 22 }}>
              <Terminal size={14} /> COMPOSABLE IMPORT SNIPPET
            </h2>
            <pre className="pre-box">{`import "${DEFAULT_PKG_PATH}"

// Inside your Realm:
guard := bastion.NewGuard("MyProtocol", cur.Previous().Address())
guard.SetRolePolicy(0, cur, bastion.RoleAdmin, bastion.PolicyUserOnly)
guard.SetRateLimit(0, cur, "withdraw", 1_000_000, 3600, true)

// Protect any crossing() entrypoint:
func Withdraw(cur realm, amt int64) {
    guard.AssertRole(0, cur, bastion.RoleExecutor)
    if err := guard.CheckAndConsume("withdraw", amt); err != nil {
        panic(err)
    }
}`}</pre>
          </div>

          <div className="card">
            <h2 className="section-title">
              <AlertTriangle size={14} /> EMERGENCY CIRCUIT BREAKER
            </h2>
            <p className="stat-sub" style={{ marginBottom: 16, lineHeight: 1.6 }}>
              Guardians can trip the global breaker immediately. Lifting the pause strictly requires an active{' '}
              <code>ADMIN</code> passing <code>USER_ONLY</code> crossing verification.
            </p>
            <div className="form-grid">
              <div>
                <label className="label">Incident / Pause Reason</label>
                <input
                  className="input"
                  value={pauseReason}
                  onChange={(e) => setPauseReason(e.target.value)}
                  placeholder="e.g. suspicious outflow detected"
                />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="btn danger"
                  disabled={txPending || isPaused}
                  onClick={() => execTx('Pause', [pauseReason])}
                >
                  <PauseCircle size={14} /> TRIP GLOBAL PAUSE
                </button>
                <button
                  className="btn primary"
                  disabled={txPending || !isPaused}
                  onClick={() => execTx('Unpause', [])}
                >
                  <PlayCircle size={14} /> UNPAUSE (ADMIN)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="two-col">
          <div className="card">
            <h2 className="section-title">
              <Users size={14} /> ACTIVE ROLE MATRIX
            </h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Admin</th>
                  <th>Crossing Policy</th>
                  <th>Members</th>
                </tr>
              </thead>
              <tbody>
                {(state?.roles ?? []).map((r) => (
                  <tr key={r.name}>
                    <td className="mono">
                      <strong>{r.name}</strong>
                    </td>
                    <td className="mono">{r.adminRole}</td>
                    <td>
                      <span className={`pill ${r.policy === 'USER_ONLY' ? 'ok' : r.policy === 'REALM_ONLY' ? 'warn' : ''}`}>
                        {r.policy}
                      </span>
                    </td>
                    <td className="mono">
                      {r.members.length === 0
                        ? '--'
                        : r.members.map((m) => (
                            <div key={m.account}>
                              {shortAddr(m.account)} {m.expiresAt > 0 ? `(exp ${m.expiresAt})` : ''}
                            </div>
                          ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h2 className="section-title">GRANT ROLE &amp; CROSSING POLICY</h2>
            <div className="form-grid">
              <div>
                <label className="label">Role Name</label>
                <input className="input" value={grantRole} onChange={(e) => setGrantRole(e.target.value)} />
              </div>
              <div>
                <label className="label">Account Address (g1…)</label>
                <input
                  className="input"
                  value={grantAddr}
                  onChange={(e) => setGrantAddr(e.target.value)}
                  placeholder="g1..."
                />
              </div>
              <div>
                <label className="label">Expires At Unix (0 = permanent)</label>
                <input className="input" value={grantExpiry} onChange={(e) => setGrantExpiry(e.target.value)} />
              </div>
              <button
                className="btn primary"
                disabled={txPending || !grantAddr}
                onClick={() => execTx('GrantRole', [grantRole, grantAddr, grantExpiry])}
              >
                GRANT ROLE
              </button>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />

              <div className="form-row">
                <div>
                  <label className="label">Policy Role</label>
                  <input className="input" value={policyRole} onChange={(e) => setPolicyRole(e.target.value)} />
                </div>
                <div>
                  <label className="label">Caller Policy</label>
                  <select className="select" value={policyVal} onChange={(e) => setPolicyVal(e.target.value)}>
                    <option value="USER_ONLY">USER_ONLY (EOA)</option>
                    <option value="REALM_ONLY">REALM_ONLY (Cross-Realm)</option>
                    <option value="ANY">ANY</option>
                  </select>
                </div>
              </div>
              <button
                className="btn"
                disabled={txPending}
                onClick={() => execTx('SetRolePolicy', [policyRole, policyVal])}
              >
                UPDATE CROSSING POLICY
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'timelock' && (
        <div className="two-col">
          <div className="card">
            <h2 className="section-title">
              <Clock size={14} /> QUEUED TIMELOCK OPERATIONS
            </h2>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Target / Action</th>
                  <th>Approvals</th>
                  <th>Status</th>
                  <th>Controls</th>
                </tr>
              </thead>
              <tbody>
                {(state?.operations ?? []).map((op) => (
                  <tr key={op.id}>
                    <td className="mono">#{op.id}</td>
                    <td>
                      <div className="mono">
                        <strong>
                          {op.target}.{op.action}
                        </strong>
                      </div>
                      <div className="stat-sub mono">{op.payload}</div>
                    </td>
                    <td className="mono">
                      {op.approvals} / {op.threshold}
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          op.status === 'EXECUTED' ? 'ok' : op.status === 'CANCELLED' ? 'danger' : 'warn'
                        }`}
                      >
                        {op.status}
                      </span>
                    </td>
                    <td>
                      {op.status === 'PENDING' ? (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            className="btn sm"
                            disabled={txPending}
                            onClick={() => execTx('Approve', [String(op.id)])}
                          >
                            APPROVE
                          </button>
                          <button
                            className="btn sm primary"
                            disabled={txPending || !op.isReady}
                            onClick={() => execTx('Execute', [String(op.id)])}
                          >
                            EXECUTE
                          </button>
                          <button
                            className="btn sm danger"
                            disabled={txPending}
                            onClick={() => execTx('Cancel', [String(op.id), 'guardian_cancel'])}
                          >
                            CANCEL
                          </button>
                        </div>
                      ) : (
                        <span className="stat-sub">
                          <CheckCircle2 size={12} /> DONE
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {(state?.operations ?? []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="stat-sub">
                      No operations queued yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h2 className="section-title">QUEUE TIMELOCK PROPOSAL</h2>
            <div className="form-grid">
              <div className="form-row">
                <div>
                  <label className="label">Target</label>
                  <input className="input" value={propTarget} onChange={(e) => setPropTarget(e.target.value)} />
                </div>
                <div>
                  <label className="label">Action</label>
                  <input className="input" value={propAction} onChange={(e) => setPropAction(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Payload</label>
                <input className="input" value={propPayload} onChange={(e) => setPropPayload(e.target.value)} />
              </div>
              <div>
                <label className="label">Delay (seconds)</label>
                <input className="input" value={propDelay} onChange={(e) => setPropDelay(e.target.value)} />
              </div>
              <button
                className="btn primary"
                disabled={txPending}
                onClick={() => execTx('Propose', [propTarget, propAction, propPayload, propDelay])}
              >
                PROPOSE OPERATION
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'registry' && (
        <div className="two-col">
          <div className="card">
            <h2 className="section-title">
              <Layers size={14} /> REGISTERED PROTECTED REALMS
            </h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>Package Path</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {(state?.registry ?? []).map((pr) => (
                  <tr key={pr.pkgPath}>
                    <td>
                      <strong>{pr.label}</strong>
                    </td>
                    <td className="mono">{pr.pkgPath}</td>
                    <td className="stat-sub">{pr.description}</td>
                  </tr>
                ))}
                {(state?.registry ?? []).length === 0 && (
                  <tr>
                    <td colSpan={3} className="stat-sub">
                      No realms registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <h2 className="section-title" style={{ marginTop: 22 }}>
              LIVE GNOWEB RENDER(&quot;&quot;) OUTPUT
            </h2>
            <pre className="pre-box">{renderPreview || 'Waiting for Onyx Testnet response…'}</pre>
          </div>

          <div className="card">
            <h2 className="section-title">REGISTER PROTECTED REALM</h2>
            <div className="form-grid">
              <div>
                <label className="label">Package Path</label>
                <input className="input" value={regPath} onChange={(e) => setRegPath(e.target.value)} />
              </div>
              <div>
                <label className="label">Label</label>
                <input className="input" value={regLabel} onChange={(e) => setRegLabel(e.target.value)} />
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={regDesc} onChange={(e) => setRegDesc(e.target.value)} />
              </div>
              <button
                className="btn primary"
                disabled={txPending}
                onClick={() => execTx('RegisterRealm', [regPath, regLabel, regDesc])}
              >
                REGISTER REALM ON-CHAIN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
