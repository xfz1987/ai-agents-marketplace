/**
 * 合约地址配置
 * 根据不同网络 chainId 配置相应的合约地址
 */

export type ContractAddresses = {
  PlatformToken: `0x${string}`;
  AgentRegistry: `0x${string}`;
  TaskEscrow: `0x${string}`;
  DAOGovernance: `0x${string}`;
  AaveIntegration: `0x${string}`;
};

export type SupportedChainId = 31337 | 11155111;

/**
 * 各网络合约地址配置
 */
export const CONTRACT_ADDRESSES: Record<SupportedChainId, ContractAddresses> = {
  // Localhost (Anvil/Hardhat)
  31337: {
    PlatformToken: '0x90118d110b07abb82ba8980d1c5cc96eea810d2c',
    AgentRegistry: '0xca03dc4665a8c3603cb4fd5ce71af9649dc00d44',
    TaskEscrow: '0x2de080e97b0cae9825375d31f5d0ed5751fdf16d',
    DAOGovernance: '0x73eccd6288e117caca738bdad4fec51312166c1a',
    AaveIntegration: '0x381445710b5e73d34af196c53a3d5cda58edbf7a',
  },
  // Sepolia Testnet (需要部署后更新地址)
  11155111: {
    PlatformToken: '0x0000000000000000000000000000000000000000',
    AgentRegistry: '0x0000000000000000000000000000000000000000',
    TaskEscrow: '0x0000000000000000000000000000000000000000',
    DAOGovernance: '0x0000000000000000000000000000000000000000',
    AaveIntegration: '0x0000000000000000000000000000000000000000',
  },
} as const;

/**
 * 根据 chainId 获取合约地址
 * @param chainId 链 ID
 * @returns 合约地址配置，如果不支持则返回 undefined
 */
export function getContractAddresses(
  chainId: number
): ContractAddresses | undefined {
  return CONTRACT_ADDRESSES[chainId as SupportedChainId];
}

/**
 * 获取指定合约地址
 * @param chainId 链 ID
 * @param contractName 合约名称
 * @returns 合约地址，如果不支持则返回 undefined
 */
export function getContractAddress<K extends keyof ContractAddresses>(
  chainId: number,
  contractName: K
): ContractAddresses[K] | undefined {
  const addresses = getContractAddresses(chainId);
  return addresses?.[contractName];
}

/**
 * 默认 chainId（本地开发）
 */
export const DEFAULT_CHAIN_ID: SupportedChainId = 31337;
