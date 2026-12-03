export const DEFAULT_RPC = 'https://rpc.onyx.testnets.gno.land';
export const DEFAULT_CHAIN_ID = 'onyx-1';
export const DEFAULT_NAMESPACE = 'g16xt45hz2m7dwzx2w6dz90q7asn9c7lf00eq82l';
export const DEFAULT_HUB_PATH = `gno.land/r/${DEFAULT_NAMESPACE}/bastion`;
export const DEFAULT_VAULT_PATH = `gno.land/r/${DEFAULT_NAMESPACE}/bastion_vault`;
export const DEFAULT_PKG_PATH = `gno.land/p/${DEFAULT_NAMESPACE}/bastion`;

export interface RoleMember {
  account: string;
  grantedBy: string;
  grantedAt: number;
  expiresAt: number;
}

export interface RoleEntry {
  name: string;
  adminRole: string;
  policy: string;
  members: RoleMember[];
}

export interface RateLimitEntry {
  scope: string;
  maxAmount: number;
  remaining: number;
  windowSec: number;
  autoPause: boolean;
}

export interface PauseScopeEntry {
  scope: string;
  reason: string;
  by: string;
  pausedAt: number;
}

export interface OperationEntry {
  id: number;
  target: string;
  action: string;
  payload: string;
  proposer: string;
  createdAt: number;
  readyAt: number;
  expiresAt: number;
  approvals: number;
  threshold: number;
  status: string;
  isReady: boolean;
  cancelReason: string;
}

export interface RegistryEntry {
  pkgPath: string;
  label: string;
  description: string;
  registeredBy: string;
  registeredAt: number;
}

export interface HubState {
  bootstrapped: boolean;
  name?: string;
  now?: number;
  globalPause?: {
    paused: boolean;
    reason: string;
    by: string;
    pausedAt: number;
  };
  pausedScopes?: PauseScopeEntry[];
  timelock?: {
    minDelaySec: number;
    gracePeriodSec: number;
    threshold: number;
  };
  roles?: RoleEntry[];
  rateLimits?: RateLimitEntry[];
  operations?: OperationEntry[];
  registry?: RegistryEntry[];
}

function toHex(str: string): string {
  const bytes = new TextEncoder().encode(str);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromBase64(b64: string): string {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export async function abciQuery(rpcUrl: string, path: string, data: string): Promise<string> {
  const cleanRpc = rpcUrl.replace(/\/+$/, '');
  const url = `${cleanRpc}/abci_query?path=${encodeURIComponent(`"${path}"`)}&data=0x${toHex(data)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`RPC HTTP ${res.status}`);
  }
  const json = await res.json();
  const resp = json?.result?.response?.ResponseBase;
  if (resp?.Error) {
    throw new Error(typeof resp.Error === 'string' ? resp.Error : JSON.stringify(resp.Error));
  }
  if (!resp?.Data) {
    return '';
  }
  return fromBase64(resp.Data);
}

/**
 * Parses a GnoVM `vm/qeval` string return value like:
 *   ("{\"bootstrapped\":true,...}" string)
 */
export function parseQevalString(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^\(("[\s\S]*")\s+string\)$/);
  if (!match) {
    throw new Error(`Unexpected qeval output: ${trimmed.slice(0, 120)}`);
  }
  return JSON.parse(match[1]);
}

export function parseQevalInt64(raw: string): number {
  const trimmed = raw.trim();
  const match = trimmed.match(/^\((-?\d+)\s+int64\)$/);
  if (!match) return 0;
  return Number(match[1]);
}

export async function fetchHubState(rpcUrl: string, hubPath: string): Promise<HubState> {
  const raw = await abciQuery(rpcUrl, 'vm/qeval', `${hubPath}.GetStateJSON()`);
  const jsonStr = parseQevalString(raw);
  return JSON.parse(jsonStr) as HubState;
}

export async function fetchVaultBalance(rpcUrl: string, vaultPath: string): Promise<number> {
  try {
    const raw = await abciQuery(rpcUrl, 'vm/qeval', `${vaultPath}.Balance()`);
    return parseQevalInt64(raw);
  } catch {
    return 0;
  }
}

export async function fetchRenderMarkdown(rpcUrl: string, pkgPath: string, renderPath = ''): Promise<string> {
  const query = renderPath ? `${pkgPath}:${renderPath}` : `${pkgPath}:`;
  return abciQuery(rpcUrl, 'vm/qrender', query);
}

export async function fetchChainStatus(rpcUrl: string): Promise<{ network: string; height: string }> {
  const cleanRpc = rpcUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanRpc}/status`);
  if (!res.ok) throw new Error(`RPC status HTTP ${res.status}`);
  const json = await res.json();
  return {
    network: json?.result?.node_info?.network ?? 'unknown',
    height: json?.result?.sync_info?.latest_block_height ?? '0',
  };
}
