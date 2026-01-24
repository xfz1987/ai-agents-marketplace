/**
 * GraphQL 客户端配置
 * 用于连接后端 GraphQL API
 */

// GraphQL API 端点
export const GRAPHQL_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:3111/graphql';

/**
 * GraphQL 请求函数
 */
export async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const result = await response.json();

  if (result.errors) {
    const message = result.errors[0]?.message || 'GraphQL request failed';
    throw new Error(message);
  }

  return result.data;
}

/**
 * 从 localStorage 获取 token
 */
export function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}

/**
 * 保存 token 到 localStorage
 */
export function setAuthToken(token: string): void {
  localStorage.setItem('auth_token', token);
}

/**
 * 清除 token
 */
export function clearAuthToken(): void {
  localStorage.removeItem('auth_token');
}

/**
 * 带认证的 GraphQL 请求
 */
export async function authGraphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const token = getAuthToken();
  return graphqlRequest<T>(query, variables, token ?? undefined);
}
