import React, { useEffect } from 'react';
import { useAtom } from 'jotai';
import { walletAddressAtom, chainIdAtom } from '../../stores/wallet';
import { onAccountsChanged, onChainChanged, isMetaMaskInstalled } from '../../connectors/wallet';

interface WalletProviderProps {
  children: React.ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [, setAddress] = useAtom(walletAddressAtom);
  const [, setChainId] = useAtom(chainIdAtom);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    // Listen for account changes
    const unsubAccounts = onAccountsChanged((accounts) => {
      if (accounts.length === 0) {
        setAddress(null);
      } else {
        setAddress(accounts[0]);
      }
    });

    // Listen for chain changes
    const unsubChain = onChainChanged((chainId) => {
      setChainId(chainId);
    });

    return () => {
      unsubAccounts();
      unsubChain();
    };
  }, [setAddress, setChainId]);

  return <>{children}</>;
};
