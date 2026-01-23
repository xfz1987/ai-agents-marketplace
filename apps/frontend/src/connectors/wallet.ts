import { BrowserProvider, JsonRpcSigner } from 'ethers';

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}

export const SUPPORTED_CHAINS = {
  1: { name: 'Ethereum Mainnet', currency: 'ETH', explorer: 'https://etherscan.io' },
  137: { name: 'Polygon', currency: 'MATIC', explorer: 'https://polygonscan.com' },
  11155111: { name: 'Sepolia Testnet', currency: 'ETH', explorer: 'https://sepolia.etherscan.io' },
  80001: { name: 'Mumbai Testnet', currency: 'MATIC', explorer: 'https://mumbai.polygonscan.com' },
};

export function isMetaMaskInstalled(): boolean {
  return typeof window !== 'undefined' && !!window.ethereum?.isMetaMask;
}

export async function connectWallet(): Promise<{ address: string; chainId: number }> {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed');
  }

  const accounts = (await window.ethereum!.request({
    method: 'eth_requestAccounts',
  })) as string[];

  if (!accounts || accounts.length === 0) {
    throw new Error('No accounts found');
  }

  const chainId = (await window.ethereum!.request({
    method: 'eth_chainId',
  })) as string;

  return {
    address: accounts[0],
    chainId: parseInt(chainId, 16),
  };
}

export async function getProvider(): Promise<BrowserProvider> {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed');
  }
  return new BrowserProvider(window.ethereum!);
}

export async function getSigner(): Promise<JsonRpcSigner> {
  const provider = await getProvider();
  return provider.getSigner();
}

export async function signMessage(message: string): Promise<string> {
  const signer = await getSigner();
  return signer.signMessage(message);
}

export async function getBalance(address: string): Promise<string> {
  const provider = await getProvider();
  const balance = await provider.getBalance(address);
  return balance.toString();
}

export async function switchNetwork(chainId: number): Promise<void> {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed');
  }

  const hexChainId = `0x${chainId.toString(16)}`;

  try {
    await window.ethereum!.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: hexChainId }],
    });
  } catch (error: unknown) {
    // Chain not added, try to add it
    if ((error as { code: number }).code === 4902) {
      const chainInfo = SUPPORTED_CHAINS[chainId as keyof typeof SUPPORTED_CHAINS];
      if (chainInfo) {
        await window.ethereum!.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: hexChainId,
              chainName: chainInfo.name,
              nativeCurrency: {
                name: chainInfo.currency,
                symbol: chainInfo.currency,
                decimals: 18,
              },
              blockExplorerUrls: [chainInfo.explorer],
            },
          ],
        });
      }
    }
    throw error;
  }
}

export function onAccountsChanged(callback: (accounts: string[]) => void): () => void {
  if (!isMetaMaskInstalled()) return () => {};

  const handler = (accounts: unknown) => callback(accounts as string[]);
  window.ethereum!.on('accountsChanged', handler);
  return () => window.ethereum!.removeListener('accountsChanged', handler);
}

export function onChainChanged(callback: (chainId: number) => void): () => void {
  if (!isMetaMaskInstalled()) return () => {};

  const handler = (chainId: unknown) => callback(parseInt(chainId as string, 16));
  window.ethereum!.on('chainChanged', handler);
  return () => window.ethereum!.removeListener('chainChanged', handler);
}

export function onDisconnect(callback: () => void): () => void {
  if (!isMetaMaskInstalled()) return () => {};

  window.ethereum!.on('disconnect', callback);
  return () => window.ethereum!.removeListener('disconnect', callback);
}
