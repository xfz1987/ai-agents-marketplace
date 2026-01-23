import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnecting: boolean;
  isConnected: boolean;
  balance: string | null;
}

export const walletAddressAtom = atomWithStorage<string | null>('wallet-address', null);
export const chainIdAtom = atom<number | null>(null);
export const isConnectingAtom = atom(false);
export const balanceAtom = atom<string | null>(null);

export const isConnectedAtom = atom((get) => {
  const address = get(walletAddressAtom);
  return !!address;
});

export const shortAddressAtom = atom((get) => {
  const address = get(walletAddressAtom);
  if (!address) return null;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
});

export const walletStateAtom = atom((get) => ({
  address: get(walletAddressAtom),
  chainId: get(chainIdAtom),
  isConnecting: get(isConnectingAtom),
  isConnected: get(isConnectedAtom),
  balance: get(balanceAtom),
}));
