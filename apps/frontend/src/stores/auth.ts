import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

export interface User {
  id: string;
  walletAddress: string;
  email?: string;
  name?: string;
  avatar?: string;
  daoTokens: number;
}

export const accessTokenAtom = atomWithStorage<string | null>('access-token', null);
export const currentUserAtom = atom<User | null>(null);
export const isAuthenticatedAtom = atom((get) => !!get(accessTokenAtom));

export const isLoadingAuthAtom = atom(false);
export const authErrorAtom = atom<string | null>(null);
