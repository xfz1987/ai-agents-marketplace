/**
 * 认证 Hook
 * 处理 Web3 钱包登录流程
 */
import { useState, useCallback } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import {
  getNonce,
  login,
  logout,
  isAuthenticated,
  type AuthUser,
} from '../services/authService';
import { useUserStore } from '../stores';
import { toast } from '../utils/toast';

interface UseAuthResult {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: () => Promise<void>;
  signOut: () => void;
}

/**
 * 认证 Hook
 */
export function useAuth(): UseAuthResult {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { setAddress, setRole, reset } = useUserStore();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const signIn = useCallback(async () => {
    if (!isConnected || !address) {
      toast.error({ message: '请先连接钱包' });
      return;
    }

    if (!walletClient) {
      toast.error({ message: '钱包客户端未就绪，请稍后再试' });
      return;
    }

    setIsLoading(true);
    try {
      // 1. 获取 nonce
      const { nonce } = await getNonce(address);

      // 2. 使用 walletClient 直接签名
      const signature = await walletClient.signMessage({
        message: nonce,
      });

      // 3. 登录
      const authUser = await login(address, signature);

      setUser(authUser);
      setAddress(address);
      setRole(authUser.role === 'ADMIN' ? 'employer' : 'agent');

      toast.success({ message: '登录成功' });
    } catch (error) {
      console.error('Sign in error:', error);
      toast.error({
        message: error instanceof Error ? error.message : '登录失败',
      });
    } finally {
      setIsLoading(false);
    }
  }, [address, isConnected, walletClient, setAddress, setRole]);

  const signOut = useCallback(() => {
    logout();
    setUser(null);
    reset();
    toast.info({ message: '已登出' });
  }, [reset]);

  return {
    user,
    isLoading,
    isAuthenticated: isAuthenticated(),
    signIn,
    signOut,
  };
}
