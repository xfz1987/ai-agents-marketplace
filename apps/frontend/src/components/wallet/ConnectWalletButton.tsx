import React, { useCallback, useState } from 'react';
import { useAtom } from 'jotai';
import { Wallet, LogOut, ChevronDown } from 'lucide-react';
import { useMutation } from '@apollo/client';
import {
  walletAddressAtom,
  chainIdAtom,
  isConnectingAtom,
  shortAddressAtom,
} from '../../stores/wallet';
import { accessTokenAtom, currentUserAtom } from '../../stores/auth';
import { connectWallet, signMessage, isMetaMaskInstalled } from '../../connectors/wallet';
import { GET_NONCE, VERIFY_SIGNATURE } from '../../graphql/mutations/auth';
import { Button } from '../common/Button';

export const ConnectWalletButton: React.FC = () => {
  const [address, setAddress] = useAtom(walletAddressAtom);
  const [, setChainId] = useAtom(chainIdAtom);
  const [isConnecting, setIsConnecting] = useAtom(isConnectingAtom);
  const [shortAddress] = useAtom(shortAddressAtom);
  const [, setAccessToken] = useAtom(accessTokenAtom);
  const [, setCurrentUser] = useAtom(currentUserAtom);
  const [showMenu, setShowMenu] = useState(false);

  const [getNonce] = useMutation(GET_NONCE);
  const [verifySignature] = useMutation(VERIFY_SIGNATURE);

  const handleConnect = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setIsConnecting(true);

    try {
      const { address: walletAddress, chainId } = await connectWallet();
      setAddress(walletAddress);
      setChainId(chainId);

      // Get nonce and sign
      const { data: nonceData } = await getNonce({
        variables: { input: { walletAddress } },
      });

      const { message } = nonceData.getNonce;
      const signature = await signMessage(message);

      // Verify signature and get JWT
      const { data: authData } = await verifySignature({
        variables: { input: { walletAddress, signature } },
      });

      const { accessToken, user } = authData.verifySignature;
      setAccessToken(accessToken);
      setCurrentUser(user);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  }, [getNonce, verifySignature, setAddress, setChainId, setAccessToken, setCurrentUser, setIsConnecting]);

  const handleDisconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
    setAccessToken(null);
    setCurrentUser(null);
    setShowMenu(false);
  }, [setAddress, setChainId, setAccessToken, setCurrentUser]);

  if (address) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/30 transition-colors"
        >
          <div className="w-2 h-2 bg-green-400 rounded-full" />
          <span className="text-sm font-medium">{shortAddress}</span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-[#1a0a2e] border border-purple-500/30 rounded-lg shadow-xl z-50">
            <button
              onClick={handleDisconnect}
              className="w-full flex items-center space-x-2 px-4 py-3 text-sm text-gray-300 hover:bg-purple-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <Button onClick={handleConnect} loading={isConnecting} variant="primary">
      <Wallet className="w-4 h-4 mr-2" />
      {isMetaMaskInstalled() ? 'Connect Wallet' : 'Install MetaMask'}
    </Button>
  );
};
