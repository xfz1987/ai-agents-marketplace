/**
 * 认证服务
 * 处理 Web3 钱包登录和 JWT Token 管理
 */
import {
  graphqlRequest,
  setAuthToken,
  clearAuthToken,
  getAuthToken,
} from '../config/graphql';

// GraphQL Queries & Mutations
const GET_NONCE = `
  query GetNonce($walletAddress: String!) {
    getNonce(walletAddress: $walletAddress) {
      nonce
      isNewUser
    }
  }
`;

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      user {
        id
        walletAddress
        role
        username
        avatar
      }
    }
  }
`;

export interface NonceResponse {
  getNonce: {
    nonce: string;
    isNewUser: boolean;
  };
}

export interface LoginResponse {
  login: {
    accessToken: string;
    user: {
      id: string;
      walletAddress: string;
      role: string;
      username?: string;
      avatar?: string;
    };
  };
}

export interface AuthUser {
  id: string;
  walletAddress: string;
  role: string;
  username?: string;
  avatar?: string;
}

/**
 * 获取登录 Nonce
 */
export async function getNonce(
  walletAddress: string
): Promise<{ nonce: string; isNewUser: boolean }> {
  const data = await graphqlRequest<NonceResponse>(GET_NONCE, {
    walletAddress,
  });
  return data.getNonce;
}

/**
 * 使用签名登录
 */
export async function login(
  walletAddress: string,
  signature: string
): Promise<AuthUser> {
  const data = await graphqlRequest<LoginResponse>(LOGIN, {
    input: { walletAddress, signature },
  });

  // 保存 token
  setAuthToken(data.login.accessToken);

  return data.login.user;
}

/**
 * 登出
 */
export function logout(): void {
  clearAuthToken();
}

/**
 * 检查是否已登录
 */
export function isAuthenticated(): boolean {
  return !!getAuthToken();
}

/**
 * 获取当前 Token
 */
export { getAuthToken };
