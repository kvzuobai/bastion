export interface AdenaAccount {
  address: string;
  coins: string;
  chainId: string;
}

interface AdenaAPI {
  AddEstablish: (siteName: string) => Promise<{ code: number; status: string; message?: string }>;
  GetAccount: () => Promise<{ code: number; status: string; data?: AdenaAccount; message?: string }>;
  DoContract: (params: {
    messages: Array<{
      type: '/vm.m_call';
      value: {
        caller: string;
        send: string;
        pkg_path: string;
        func: string;
        args: string[];
      };
    }>;
    gasFee?: number;
    gasWanted?: number;
    memo?: string;
  }) => Promise<{ code: number; status: string; data?: { hash?: string }; message?: string }>;
}

declare global {
  interface Window {
    adena?: AdenaAPI;
  }
}

export function isAdenaInstalled(): boolean {
  return typeof window !== 'undefined' && Boolean(window.adena);
}

export async function connectAdena(): Promise<AdenaAccount> {
  if (!window.adena) {
    throw new Error('Adena Wallet extension not detected. Install from adena.app');
  }
  await window.adena.AddEstablish('Bastion Security Console');
  const res = await window.adena.GetAccount();
  if (!res.data?.address) {
    throw new Error(res.message || 'Failed to read account from Adena Wallet');
  }
  return res.data;
}

export async function callRealmViaAdena(params: {
  caller: string;
  pkgPath: string;
  func: string;
  args: string[];
  send?: string;
  memo?: string;
}): Promise<string> {
  if (!window.adena) {
    throw new Error('Adena Wallet not connected');
  }
  const res = await window.adena.DoContract({
    messages: [
      {
        type: '/vm.m_call',
        value: {
          caller: params.caller,
          send: params.send ?? '',
          pkg_path: params.pkgPath,
          func: params.func,
          args: params.args,
        },
      },
    ],
    gasFee: 1000000,
    gasWanted: 5000000,
    memo: params.memo ?? `Bastion: ${params.func}`,
  });

  if (res.status === 'failure' || (res.code !== 0 && res.code !== 200)) {
    throw new Error(res.message || `Transaction failed (code ${res.code})`);
  }
  return res.data?.hash ?? 'broadcasted';
}
